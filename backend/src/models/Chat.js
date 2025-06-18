const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Chat extends Model {
  static associate(models) {
    Chat.belongsTo(models.User, {
      foreignKey: "customer_id",
      as: "customer",
    });
    
    Chat.belongsTo(models.DesignerProfile, {
      foreignKey: "designer_id",
      as: "designer",
    });
    
    Chat.belongsTo(models.Order, {
      foreignKey: "order_id",
      as: "order",
    });
    
    Chat.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
    
    Chat.hasMany(models.Message, {
      foreignKey: "chat_id",
      as: "messages",
    });
  }
}

Chat.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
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
    chat_type: {
      type: DataTypes.ENUM(
        'PRODUCT_INQUIRY',
        'ORDER_DISCUSSION',
        'CUSTOM_REQUEST',
        'SUPPORT',
        'GENERAL'
      ),
      defaultValue: 'GENERAL',
      allowNull: false,
    },
    subject: {
      type: DataTypes.STRING(200),
    },
    // Contexto
    order_id: {
      type: DataTypes.UUID,
      references: {
        model: "orders",
        key: "id",
      },
    },
    product_id: {
      type: DataTypes.UUID,
      references: {
        model: "products",
        key: "id",
      },
    },
    // Status
    status: {
      type: DataTypes.ENUM('ACTIVE', 'ARCHIVED', 'CLOSED'),
      defaultValue: 'ACTIVE',
      allowNull: false,
    },
    is_priority: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    // Última atividade
    last_message_at: {
      type: DataTypes.DATE,
    },
    last_message_by: {
      type: DataTypes.UUID,
      references: {
        model: "users",
        key: "id",
      },
    },
    // Contadores
    total_messages: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    unread_count_customer: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    unread_count_designer: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: "Chat",
    tableName: "chats",
    indexes: [
      { 
        fields: ['customer_id', 'designer_id'], 
        name: 'idx_customer_designer'
      },
      { fields: ['order_id'] },
      { fields: ['product_id'] },
      { fields: ['status'] },
      { fields: ['chat_type'] },
      { fields: ['last_message_at'] },
    ],
  }
);

module.exports = Chat; 