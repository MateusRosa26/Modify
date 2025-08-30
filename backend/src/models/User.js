const { Model, DataTypes } = require("sequelize");
const bcrypt = require("bcryptjs");
const sequelize = require('../config/sequelize');

class User extends Model {
  static associate(models) {
    // Relacionamentos
    User.hasMany(models.Address, {
      foreignKey: "user_id",
      as: "addresses",
    });

    User.hasMany(models.BodyMeasurements, {
      foreignKey: "user_id",
      as: "body_measurements",
    });

    User.hasOne(models.DesignerProfile, {
      foreignKey: "user_id",
      as: "designer_profile",
    });

    User.hasMany(models.SocialProfile, {
      foreignKey: "user_id",
      as: "social_profiles",
    });

    User.hasMany(models.Order, {
      foreignKey: "customer_id",
      as: "orders",
    });

    User.hasMany(models.ProductReview, {
      foreignKey: "user_id",
      as: "product_reviews",
    });

    User.hasMany(models.WishList, {
      foreignKey: "user_id",
      as: "wishlists",
    });

    User.hasOne(models.Cart, {
      foreignKey: "user_id",
      as: "cart",
    });
  }

  // Métodos de instância
  isDesigner() {
    return this.user_type === "DESIGNER";
  }

  isClient() {
    return this.user_type === "CLIENT";
  }

  getFullName() {
    return `${this.first_name} ${this.last_name}`.trim();
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    user_type: {
      type: DataTypes.ENUM("CLIENT", "DESIGNER", "ADMIN"),
      defaultValue: "CLIENT",
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      validate: {
        is: /^\+?1?\d{9,15}$/,
      },
    },
    cpf: {
      type: DataTypes.STRING(14),
      unique: true,
      validate: {
        is: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
      },
    },
    birth_date: {
      type: DataTypes.DATEONLY,
    },
    // Verificações
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_phone_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_email_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    // Status da conta
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    is_premium: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    premium_expires_at: {
      type: DataTypes.DATE,
    },
    last_active: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    // Preferências
    preferred_language: {
      type: DataTypes.STRING,
      defaultValue: "pt-br",
    },
    preferred_currency: {
      type: DataTypes.STRING,
      defaultValue: "BRL",
    },
    timezone: {
      type: DataTypes.STRING,
      defaultValue: "America/Sao_Paulo",
    },
    // Preferências de marketing
    email_notifications: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    sms_notifications: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    marketing_emails: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: "User",
    tableName: "users",
    indexes: [
      { fields: ["email"] },
      { fields: ["user_type"] },
      { fields: ["is_active", "user_type"] },
    ],
    hooks: {
      beforeSave: async (user) => {
        if (user.changed("password")) {
          user.password = await bcrypt.hash(user.password, 8);
        }
      },
    },
  }
);

User.prototype.checkPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = User;
