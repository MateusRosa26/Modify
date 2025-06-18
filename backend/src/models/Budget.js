const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

module.exports = (sequelize) => {
  class Budget extends Model {
    static associate(models) {
      Budget.belongsTo(models.Company, {
        foreignKey: "company_id",
        as: "company",
      });

      Budget.belongsTo(models.User, {
        foreignKey: "user_id",
        as: "user",
      });

      Budget.hasMany(models.BudgetItem, {
        foreignKey: "budget_id",
        as: "items",
      });
    }
  }

  Budget.init(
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
        type: DataTypes.ENUM("pending", "approved", "rejected"),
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
      modelName: "Budget",
      tableName: "budgets",
    }
  );

  return Budget;
};
