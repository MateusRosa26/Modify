const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class SaleItem extends Model {
  static associate(models) {
    SaleItem.belongsTo(models.Sale, {
      foreignKey: "sale_id",
      as: "sale",
    });

    SaleItem.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });

    SaleItem.belongsTo(models.Service, {
      foreignKey: "service_id",
      as: "service",
    });
  }
}

SaleItem.init(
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
    sale_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "sales",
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
    modelName: "SaleItem",
    hooks: {
      beforeSave: (item) => {
        if (item.quantity && item.unit_price) {
          item.total = item.quantity * item.unit_price;
        }
      },
    },
  }
);

module.exports = SaleItem;
