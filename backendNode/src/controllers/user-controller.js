const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, Address, BodyMeasurements, DesignerProfile, SocialProfile } = require("../models");
const { Op } = require("sequelize");

const userController = {
  async register(req, res) {
    try {
      const { 
        username, 
        email, 
        password, 
        first_name, 
        last_name, 
        user_type = 'CLIENT',
        phone,
        birth_date 
      } = req.body;

      const existingUser = await User.findOne({ 
        where: { 
          [Op.or]: [{ email }, { username }] 
        } 
      });

      if (existingUser) {
        return res.status(400).json({ 
          error: "User with this email or username already exists" 
        });
      }

      const user = await User.create({
        username,
        email,
        password,
        first_name,
        last_name,
        user_type,
        phone,
        birth_date,
      });

      if (user_type === 'DESIGNER') {
        await DesignerProfile.create({
          user_id: user.id,
          experience_level: 'BEGINNER',
        });
      }

      user.password = undefined;
      
      return res.status(201).json({
        message: "User created successfully",
        user
      });
    } catch (err) {
      console.error('Registration error:', err);
      return res.status(400).json({ error: "Registration failed" });
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ 
        where: { email },
        include: [
          {
            model: DesignerProfile,
            as: 'designer_profile',
            required: false
          }
        ]
      });

      if (!user) {
        return res.status(400).json({ error: "User not found" });
      }

      if (!user.is_active) {
        return res.status(400).json({ error: "Account is deactivated" });
      }

      if (!(await user.checkPassword(password))) {
        return res.status(400).json({ error: "Invalid password" });
      }

      await user.update({ last_active: new Date() });

      const token = jwt.sign(
        { 
          id: user.id, 
          email: user.email, 
          user_type: user.user_type 
        }, 
        process.env.JWT_SECRET, 
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      user.password = undefined;

      return res.json({ 
        message: "Login successful",
        user, 
        token 
      });
    } catch (err) {
      console.error('Login error:', err);
      return res.status(400).json({ error: "Login failed" });
    }
  },

  async getProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password'] },
        include: [
          {
            model: Address,
            as: 'addresses',
            where: { is_active: true },
            required: false
          },
          {
            model: BodyMeasurements,
            as: 'body_measurements',
            where: { is_active: true },
            required: false
          },
          {
            model: DesignerProfile,
            as: 'designer_profile',
            required: false
          },
          {
            model: SocialProfile,
            as: 'social_profiles',
            required: false
          }
        ]
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json(user);
    } catch (err) {
      console.error('Get profile error:', err);
      return res.status(400).json({ error: "Failed to get profile" });
    }
  },

  async updateProfile(req, res) {
    try {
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
        marketing_emails
      } = req.body;

      const user = await User.findByPk(req.user.id);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      await user.update({
        first_name: first_name || user.first_name,
        last_name: last_name || user.last_name,
        phone: phone || user.phone,
        birth_date: birth_date || user.birth_date,
        preferred_language: preferred_language || user.preferred_language,
        preferred_currency: preferred_currency || user.preferred_currency,
        timezone: timezone || user.timezone,
        email_notifications: email_notifications !== undefined ? email_notifications : user.email_notifications,
        sms_notifications: sms_notifications !== undefined ? sms_notifications : user.sms_notifications,
        marketing_emails: marketing_emails !== undefined ? marketing_emails : user.marketing_emails,
      });

      user.password = undefined;
      return res.json({
        message: "Profile updated successfully",
        user
      });
    } catch (err) {
      console.error('Update profile error:', err);
      return res.status(400).json({ error: "Failed to update profile" });
    }
  },

  async addAddress(req, res) {
    try {
      const {
        address_type,
        label,
        street_address,
        address_line_2,
        city,
        state,
        postal_code,
        country = 'Brasil',
        is_default = false
      } = req.body;

      if (is_default) {
        await Address.update(
          { is_default: false },
          { where: { user_id: req.user.id, address_type } }
        );
      }

      const address = await Address.create({
        user_id: req.user.id,
        address_type,
        label,
        street_address,
        address_line_2,
        city,
        state,
        postal_code,
        country,
        is_default
      });

      return res.status(201).json({
        message: "Address added successfully",
        address
      });
    } catch (err) {
      console.error('Add address error:', err);
      return res.status(400).json({ error: "Failed to add address" });
    }
  },

  async addBodyMeasurements(req, res) {
    try {
      const measurements = req.body;

      await BodyMeasurements.update(
        { is_active: false },
        { where: { user_id: req.user.id } }
      );

      const bodyMeasurements = await BodyMeasurements.create({
        user_id: req.user.id,
        ...measurements,
        is_active: true
      });

      return res.status(201).json({
        message: "Body measurements added successfully",
        measurements: bodyMeasurements
      });
    } catch (err) {
      console.error('Add measurements error:', err);
      return res.status(400).json({ error: "Failed to add body measurements" });
    }
  },

  async listUsers(req, res) {
    try {
      const { page = 1, limit = 20, user_type, search } = req.query;
      const offset = (page - 1) * limit;

      const whereClause = {};
      if (user_type) whereClause.user_type = user_type;
      if (search) {
        whereClause[Op.or] = [
          { first_name: { [Op.iLike]: `%${search}%` } },
          { last_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } },
          { username: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows: users } = await User.findAndCountAll({
        where: whereClause,
        attributes: { exclude: ['password'] },
        include: [
          {
            model: DesignerProfile,
            as: 'designer_profile',
            required: false
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      return res.json({
        users,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (err) {
      console.error('List users error:', err);
      return res.status(400).json({ error: "Failed to list users" });
    }
  },

  async getUser(req, res) {
    try {
      const user = await User.findByPk(req.params.id, {
        attributes: { exclude: ['password'] },
        include: [
          {
            model: DesignerProfile,
            as: 'designer_profile',
            required: false
          }
        ]
      });

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json(user);
    } catch (err) {
      console.error('Get user error:', err);
      return res.status(400).json({ error: "Failed to get user" });
    }
  },

  async changePassword(req, res) {
    try {
      const { current_password, new_password } = req.body;

      const user = await User.findByPk(req.user.id);

      if (!(await user.checkPassword(current_password))) {
        return res.status(400).json({ error: "Current password is incorrect" });
      }

      await user.update({ password: new_password });

      return res.json({ message: "Password changed successfully" });
    } catch (err) {
      console.error('Change password error:', err);
      return res.status(400).json({ error: "Failed to change password" });
    }
  },

  async deactivateAccount(req, res) {
    try {
      await User.update(
        { is_active: false },
        { where: { id: req.user.id } }
      );

      return res.json({ message: "Account deactivated successfully" });
    } catch (err) {
      console.error('Deactivate account error:', err);
      return res.status(400).json({ error: "Failed to deactivate account" });
    }
  },
};

module.exports = userController;
