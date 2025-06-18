const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Address extends Model {
  static associate(models) {
    Address.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  }
}

Address.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    address_type: {
      type: DataTypes.ENUM("HOME", "WORK", "BILLING", "SHIPPING", "OTHER"),
      defaultValue: "HOME",
      allowNull: false,
    },
    label: {
      type: DataTypes.STRING(100),
      comment: "Casa, Trabalho, etc.",
    },
    street_address: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    address_line_2: {
      type: DataTypes.STRING(200),
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    postal_code: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    country: {
      type: DataTypes.STRING(100),
      defaultValue: "Brasil",
      allowNull: false,
    },
    is_default: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    // Geolocalização para otimização de entrega
    latitude: {
      type: DataTypes.DECIMAL(9, 6),
    },
    longitude: {
      type: DataTypes.DECIMAL(9, 6),
    },
  },
  {
    sequelize,
    modelName: "Address",
    tableName: "addresses",
    indexes: [
      { fields: ["user_id", "is_default"] },
      { fields: ["user_id", "address_type"] },
    ],
  }
);

module.exports = Address;
