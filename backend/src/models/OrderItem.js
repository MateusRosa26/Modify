const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class OrderItem extends Model {
  static associate(models) {
    OrderItem.belongsTo(models.Order, {
      foreignKey: "order_id",
      as: "order",
    });
    
    OrderItem.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
    
    OrderItem.belongsTo(models.BodyMeasurements, {
      foreignKey: "custom_measurements_id",
      as: "custom_measurements",
    });
    
    OrderItem.hasMany(models.ProductionStage, {
      foreignKey: "order_item_id",
      as: "production_stages",
    });
  }
}

OrderItem.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    order_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "orders",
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
    // Customização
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
    // Status específico do item
    item_status: {
      type: DataTypes.ENUM(
        'PENDING',
        'IN_PRODUCTION',
        'COMPLETED',
        'SHIPPED',
        'DELIVERED',
        'CANCELLED'
      ),
      defaultValue: 'PENDING',
      allowNull: false,
    },
    // Notas específicas do item
    customer_notes: {
      type: DataTypes.TEXT,
    },
    designer_notes: {
      type: DataTypes.TEXT,
    },
  },
  {
    sequelize,
    modelName: "OrderItem",
    tableName: "order_items",
    indexes: [
      { fields: ['order_id'] },
      { fields: ['product_id'] },
      { fields: ['item_status'] },
    ],
  }
);

module.exports = OrderItem; 