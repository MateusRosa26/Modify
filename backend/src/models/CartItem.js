const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class CartItem extends Model {
  static associate(models) {
    CartItem.belongsTo(models.Cart, {
      foreignKey: "cart_id",
      as: "cart",
    });
    
    CartItem.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
    
    CartItem.belongsTo(models.BodyMeasurements, {
      foreignKey: "custom_measurements_id",
      as: "custom_measurements",
    });
  }
}

CartItem.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    cart_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "carts",
        key: "id",
      },
    },
    product_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "products",
        key: "id",
      },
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
    total_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    // Seleções do usuário
    selected_size: {
      type: DataTypes.STRING(20),
    },
    selected_color: {
      type: DataTypes.STRING(50),
    },
    selected_material: {
      type: DataTypes.STRING(100),
    },
    customization_details: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    custom_measurements_id: {
      type: DataTypes.UUID,
      references: {
        model: "body_measurements",
        key: "id",
      },
    },
    // Notas do cliente
    customer_notes: {
      type: DataTypes.TEXT,
    },
    added_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "CartItem",
    tableName: "cart_items",
    indexes: [
      { fields: ['cart_id'] },
      { fields: ['product_id'] },
      { fields: ['added_at'] },
    ],
    hooks: {
      beforeSave: (item) => {
        if (item.quantity && item.unit_price) {
          item.total_price = item.quantity * item.unit_price;
        }
      },
    },
  }
);

module.exports = CartItem; 