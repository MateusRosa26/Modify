const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  User,
  DesignerProfile,
  Address,
  BodyMeasurements,
  SocialProfile,
  PasswordReset,
} = require("../models");
const { Op } = require("sequelize");
const sgMail = require("@sendgrid/mail");
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const userService = {
  async registerUser(data) {
    const {
      username,
      email,
      password,
      first_name,
      last_name,
      user_type = "CLIENT",
      phone,
      cpf,
      birth_date,
    } = data;

    const existingUser = await User.findOne({
      where: {
        [Op.or]: [{ email }, { username }, { cpf }],
      },
    });
    if (existingUser) {
      throw new Error("User with this email or username already exists");
    }

    const user = await User.create({
      username,
      email,
      password,
      first_name,
      last_name,
      user_type,
      phone,
      cpf,
      birth_date,
    });

    if (user_type === "DESIGNER") {
      await DesignerProfile.create({
        user_id: user.id,
        experience_level: "BEGINNER",
      });
    }

    user.password = undefined;
    return user;
  },

  async loginUser(data) {
    const { email, password } = data;
    const user = await User.findOne({
      where: { email },
      include: [
        {
          model: DesignerProfile,
          as: "designer_profile",
          required: false,
        },
      ],
    });
    if (!user) {
      throw new Error("User not found");
    }
    if (!user.is_active) {
      throw new Error("Account is deactivated");
    }
    if (!(await user.checkPassword(password))) {
      throw new Error("Invalid password");
    }
    await user.update({ last_active: new Date() });
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        user_type: user.user_type,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
    user.password = undefined;
    return { user, token };
  },

  async getProfile(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password"] },
      include: [
        {
          model: Address,
          as: "addresses",
          where: { is_active: true },
          required: false,
        },
        {
          model: BodyMeasurements,
          as: "body_measurements",
          where: { is_active: true },
          required: false,
        },
        {
          model: DesignerProfile,
          as: "designer_profile",
          required: false,
        },
        {
          model: SocialProfile,
          as: "social_profiles",
          required: false,
        },
      ],
    });

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  },

  async updateProfile(userId, updateData) {
    const {
      first_name,
      last_name,
      phone,
      birth_date,
      preferred_language,
      preferred_currency,
      timezone,
      email_notifications,
      sms_notifications,
      marketing_emails,
    } = updateData;

    const user = await User.findByPk(userId);

    if (!user) {
      throw new Error("User not found");
    }

    await user.update({
      first_name: first_name || user.first_name,
      last_name: last_name || user.last_name,
      phone: phone || user.phone,
      birth_date: birth_date || user.birth_date,
      preferred_language: preferred_language || user.preferred_language,
      preferred_currency: preferred_currency || user.preferred_currency,
      timezone: timezone || user.timezone,
      email_notifications:
        email_notifications !== undefined
          ? email_notifications
          : user.email_notifications,
      sms_notifications:
        sms_notifications !== undefined
          ? sms_notifications
          : user.sms_notifications,
      marketing_emails:
        marketing_emails !== undefined
          ? marketing_emails
          : user.marketing_emails,
    });

    user.password = undefined;
    return user;
  },

  async addAddress(userId, addressData) {
    const {
      address_type,
      label,
      street_address,
      address_line_2,
      city,
      state,
      postal_code,
      country = "Brasil",
      is_default = false,
    } = addressData;

    if (is_default) {
      await Address.update(
        { is_default: false },
        { where: { user_id: userId, address_type } }
      );
    }

    const address = await Address.create({
      user_id: userId,
      address_type,
      label,
      street_address,
      address_line_2,
      city,
      state,
      postal_code,
      country,
      is_default,
    });

    return address;
  },

  async addBodyMeasurements(userId, measurements) {
    await BodyMeasurements.update(
      { is_active: false },
      { where: { user_id: userId } }
    );

    const bodyMeasurements = await BodyMeasurements.create({
      user_id: userId,
      ...measurements,
      is_active: true,
    });

    return bodyMeasurements;
  },

  async listUsers(query) {
    const { page = 1, limit = 20, user_type, search } = query;
    const offset = (page - 1) * limit;

    const whereClause = {};
    if (user_type) whereClause.user_type = user_type;
    if (search) {
      whereClause[Op.or] = [
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { username: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      attributes: { exclude: ["password"] },
      include: [
        {
          model: DesignerProfile,
          as: "designer_profile",
          required: false,
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["created_at", "DESC"]],
    });

    return {
      users,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    };
  },

  async getUser(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password"] },
      include: [
        {
          model: DesignerProfile,
          as: "designer_profile",
          required: false,
        },
      ],
    });

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  },

  async changePassword(userId, passwordData) {
    const { current_password, new_password } = passwordData;

    const user = await User.findByPk(userId);

    if (!(await user.checkPassword(current_password))) {
      throw new Error("Current password is incorrect");
    }

    await user.update({ password: new_password });

    return { message: "Password changed successfully" };
  },

  async deactivateAccount(userId) {
    await User.update({ is_active: false }, { where: { id: userId } });
    return { message: "Account deactivated successfully" };
  },

  async requestPasswordReset(email) {
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error("User not found");
    // Gera código de 4 dígitos
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos
    await PasswordReset.create({
      email,
      code,
      expires_at: expiresAt,
      used: false,
    });
    // Envio real de email com SendGrid
    await sgMail.send({
      to: email,
      from: process.env.EMAIL_FROM,
      subject: "Código de recuperação de senha",
      text: `Seu código de recuperação é: ${code}`,
      html: `<p>Seu código de recuperação é: <b>${code}</b></p>`,
    });
    return { message: "Password reset code sent" };
  },

  async verifyPasswordResetCode(email, code) {
    const reset = await PasswordReset.findOne({
      where: {
        email,
        code,
        used: false,
        expires_at: { [Op.gt]: new Date() },
      },
      order: [["createdAt", "DESC"]],
    });
    if (!reset) throw new Error("Invalid or expired code");
    return { message: "Code is valid" };
  },

  async resetPassword(email, code, newPassword) {
    const reset = await PasswordReset.findOne({
      where: {
        email,
        code,
        used: false,
        expires_at: { [Op.gt]: new Date() },
      },
      order: [["createdAt", "DESC"]],
    });
    if (!reset) throw new Error("Invalid or expired code");
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error("User not found");
    await user.update({ password: newPassword });
    await reset.update({ used: true });
    return { message: "Password has been reset" };
  },

  async deleteAccount(userId) {
    const { User, Address, BodyMeasurements, DesignerProfile, Order, ProductReview, WishList, Cart, SocialProfile, Product } = require('../models');
    const { Op } = require('sequelize');

    try {
      // Verificar se o usuário existe
      const user = await User.findByPk(userId);
      if (!user) {
        throw new Error("User not found");
      }

      // Iniciar transação para garantir consistência
      const transaction = await User.sequelize.transaction();

      try {
        // 1. Deletar pedidos relacionados (como cliente e vendedor)
        await Order.destroy({
          where: {
            [Op.or]: [
              { customer_id: userId },
              { designer_id: userId }
            ]
          },
          transaction
        });

        // 2. Deletar produtos criados pelo vendedor (se for vendedor)
        if (user.user_type === 'DESIGNER' || user.user_type === 'SELLER') {
          await Product.destroy({
            where: { designer_id: userId },
            transaction
          });
        }

        // 3. Deletar avaliações de produtos
        await ProductReview.destroy({
          where: { user_id: userId },
          transaction
        });

        // 4. Deletar lista de desejos
        await WishList.destroy({
          where: { user_id: userId },
          transaction
        });

        // 5. Deletar carrinho
        await Cart.destroy({
          where: { user_id: userId },
          transaction
        });

        // 6. Deletar endereços
        await Address.destroy({
          where: { user_id: userId },
          transaction
        });

        // 7. Deletar medidas corporais
        await BodyMeasurements.destroy({
          where: { user_id: userId },
          transaction
        });

        // 8. Deletar perfis sociais
        await SocialProfile.destroy({
          where: { user_id: userId },
          transaction
        });

        // 9. Deletar perfil de designer (se existir)
        await DesignerProfile.destroy({
          where: { user_id: userId },
          transaction
        });

        // 10. Finalmente, deletar o usuário
        await User.destroy({
          where: { id: userId },
          transaction
        });

        // Confirmar transação
        await transaction.commit();

        return {
          message: "Account deleted successfully",
          deletedAt: new Date().toISOString()
        };

      } catch (error) {
        // Reverter transação em caso de erro
        await transaction.rollback();
        throw error;
      }

    } catch (error) {
      console.error('Error deleting account:', error);
      throw new Error(`Failed to delete account: ${error.message}`);
    }
  },
};

module.exports = userService;
