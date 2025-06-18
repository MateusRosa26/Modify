const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

module.exports = (sequelize) => {
  class Service extends Model {
    static associate(models) {
      Service.belongsTo(models.Company, {
        foreignKey: "company_id",
        as: "company",
      });

      Service.hasMany(models.BudgetItem, {
        foreignKey: "item_id",
        constraints: false,
        scope: {
          item_type: "service",
        },
      });

      Service.hasMany(models.SaleItem, {
        foreignKey: "item_id",
        constraints: false,
        scope: {
          item_type: "service",
        },
      });
    }
  }

  Service.init(
    {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      company_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "Service",
      tableName: "services",
    }
  );

  return Service;
};
