const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Order extends Model {
  static associate(models) {
    Order.belongsTo(models.User, {
      foreignKey: "customer_id",
      as: "customer",
    });
    
    Order.belongsTo(models.DesignerProfile, {
      foreignKey: "designer_id",
      as: "designer",
    });
    
    Order.belongsTo(models.Address, {
      foreignKey: "shipping_address_id",
      as: "shipping_address",
    });
    
    Order.belongsTo(models.Address, {
      foreignKey: "billing_address_id",
      as: "billing_address",
    });
    
    Order.hasMany(models.OrderItem, {
      foreignKey: "order_id",
      as: "items",
    });
    
    Order.hasMany(models.OrderStatusHistory, {
      foreignKey: "order_id",
      as: "status_history",
    });
    
    Order.hasMany(models.ProductionStage, {
      foreignKey: "order_id",
      as: "production_stages",
    });
    
    Order.hasOne(models.EscrowPayment, {
      foreignKey: "order_id",
      as: "escrow_payment",
    });
    
    Order.hasOne(models.Shipment, {
      foreignKey: "order_id",
      as: "shipment",
    });
    
    Order.hasOne(models.DesignerReview, {
      foreignKey: "order_id",
      as: "designer_review",
    });
    
    Order.hasMany(models.Dispute, {
      foreignKey: "order_id",
      as: "disputes",
    });
  }
}

Order.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    order_number: {
      type: DataTypes.STRING(50),
      unique: true,
    },
    customer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    designer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "designer_profiles",
        key: "id",
      },
    },
    // Status do pedido
    status: {
      type: DataTypes.ENUM(
        'PENDING_PAYMENT',
        'PAYMENT_CONFIRMED',
        'IN_PRODUCTION',
        'READY_TO_SHIP',
        'SHIPPED',
        'DELIVERED',
        'COMPLETED',
        'CANCELLED',
        'REFUNDED',
        'DISPUTED'
      ),
      defaultValue: 'PENDING_PAYMENT',
      allowNull: false,
    },
    // Tipo de pedido
    order_type: {
      type: DataTypes.ENUM(
        'READY_TO_WEAR',
        'MADE_TO_ORDER',
        'CUSTOM_DESIGN',
        'UPCYCLING'
      ),
      allowNull: false,
    },
    // Valores
    subtotal: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    shipping_cost: {
      type: DataTypes.DECIMAL(8, 2),
      defaultValue: 0.00,
    },
    tax_amount: {
      type: DataTypes.DECIMAL(8, 2),
      defaultValue: 0.00,
    },
    discount_amount: {
      type: DataTypes.DECIMAL(8, 2),
      defaultValue: 0.00,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    // Endereços
    shipping_address_id: {
      type: DataTypes.UUID,
      references: {
        model: "addresses",
        key: "id",
      },
    },
    billing_address_id: {
      type: DataTypes.UUID,
      references: {
        model: "addresses",
        key: "id",
      },
    },
    // Informações de entrega
    estimated_delivery_date: {
      type: DataTypes.DATE,
    },
    actual_delivery_date: {
      type: DataTypes.DATE,
    },
    delivery_instructions: {
      type: DataTypes.TEXT,
    },
    // Informações de pagamento
    payment_method: {
      type: DataTypes.ENUM('CREDIT_CARD', 'DEBIT_CARD', 'PIX', 'BANK_TRANSFER', 'ESCROW'),
      allowNull: false,
    },
    payment_status: {
      type: DataTypes.ENUM('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'),
      defaultValue: 'PENDING',
      allowNull: false,
    },
    payment_date: {
      type: DataTypes.DATE,
    },
    // Customização
    custom_requirements: {
      type: DataTypes.TEXT,
    },
    custom_measurements_id: {
      type: DataTypes.UUID,
      references: {
        model: "body_measurements",
        key: "id",
      },
    },
    // Comunicação
    customer_notes: {
      type: DataTypes.TEXT,
    },
    designer_notes: {
      type: DataTypes.TEXT,
    },
    internal_notes: {
      type: DataTypes.TEXT,
    },
    // Datas importantes
    order_date: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    production_start_date: {
      type: DataTypes.DATE,
    },
    production_end_date: {
      type: DataTypes.DATE,
    },
    shipped_date: {
      type: DataTypes.DATE,
    },
    // Cancelamento
    cancelled_at: {
      type: DataTypes.DATE,
    },
    cancellation_reason: {
      type: DataTypes.TEXT,
    },
    cancelled_by: {
      type: DataTypes.ENUM('CUSTOMER', 'DESIGNER', 'ADMIN'),
    },
  },
  {
    sequelize,
    modelName: "Order",
    tableName: "orders",
    indexes: [
      { fields: ['order_number'], unique: true },
      { fields: ['customer_id'] },
      { fields: ['designer_id'] },
      { fields: ['status'] },
      { fields: ['order_type'] },
      { fields: ['payment_status'] },
      { fields: ['order_date'] },
    ],
    hooks: {
      beforeCreate: (order) => {
        if (!order.order_number) {
          const timestamp = Date.now();
          const random = Math.random().toString(36).substr(2, 5).toUpperCase();
          order.order_number = `ORD-${timestamp}-${random}`;
        }
      },
    },
  }
);

module.exports = Order; 