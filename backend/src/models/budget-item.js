const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class BudgetItem extends Model {
    static associate(models) {
      BudgetItem.belongsTo(models.Budget, {
        foreignKey: "budget_id",
        as: "budget",
      });
      BudgetItem.belongsTo(models.Product, {
        foreignKey: "item_id",
        constraints: false,
        scope: {
          item_type: "product",
        },
      });
      BudgetItem.belongsTo(models.Service, {
        foreignKey: "item_id",
        constraints: false,
        scope: {
          item_type: "service",
        },
      });
    }
  }

  BudgetItem.init(
    {
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      unit_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      total_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
      },
      item_type: {
        type: DataTypes.ENUM("product", "service"),
        allowNull: false,
      },
      item_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      budget_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "BudgetItem",
      tableName: "budget_items",
    }
  );

  return BudgetItem;
};
