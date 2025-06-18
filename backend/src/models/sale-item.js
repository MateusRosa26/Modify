const { Model, DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  class SaleItem extends Model {
    static associate(models) {
      SaleItem.belongsTo(models.Sale, { foreignKey: "sale_id", as: "sale" });
      SaleItem.belongsTo(models.Product, {
        foreignKey: "item_id",
        constraints: false,
        scope: {
          item_type: "product",
        },
      });
      SaleItem.belongsTo(models.Service, {
        foreignKey: "item_id",
        constraints: false,
        scope: {
          item_type: "service",
        },
      });
    }
  }

  SaleItem.init(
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
      sale_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "SaleItem",
      tableName: "sale_items",
    }
  );

  return SaleItem;
};
