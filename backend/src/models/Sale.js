const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

module.exports = (sequelize) => {
  class Sale extends Model {
    static associate(models) {
      Sale.belongsTo(models.Company, {
        foreignKey: "company_id",
        as: "company",
      });

      Sale.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
      });

      Sale.hasMany(models.SaleItem, {
        foreignKey: "sale_id",
        as: "items",
      });
    }
  }

  Sale.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      date: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      client_name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      client_email: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      client_phone: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      total_value: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.ENUM("pending", "completed", "cancelled"),
        allowNull: false,
        defaultValue: "pending",
      },
      company_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "Sale",
      tableName: "sales",
    }
  );

  return Sale;
};
