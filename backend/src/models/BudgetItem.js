const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class BudgetItem extends Model {
  static associate(models) {
    BudgetItem.belongsTo(models.Budget, {
      foreignKey: "budget_id",
      as: "budget",
    });

    BudgetItem.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });

    BudgetItem.belongsTo(models.Service, {
      foreignKey: "service_id",
      as: "service",
    });
  }
}

BudgetItem.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    total: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    budget_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "budgets",
        key: "id",
      },
    },
    product_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "products",
        key: "id",
      },
    },
    service_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "services",
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "BudgetItem",
    hooks: {
      beforeSave: (item) => {
        if (item.quantity && item.unit_price) {
          item.total = item.quantity * item.unit_price;
        }
      },
    },
  }
);

module.exports = BudgetItem;
