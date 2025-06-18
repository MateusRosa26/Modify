const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Message extends Model {
  static associate(models) {
    Message.belongsTo(models.Chat, {
      foreignKey: "chat_id",
      as: "chat",
    });
    
    Message.belongsTo(models.User, {
      foreignKey: "sender_id",
      as: "sender",
    });
    
    Message.belongsTo(models.Order, {
      foreignKey: "order_id",
      as: "order",
    });
    
    Message.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
  }
}

Message.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    chat_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "chats",
        key: "id",
      },
    },
    sender_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    message_type: {
      type: DataTypes.ENUM(
        'TEXT',
        'IMAGE',
        'FILE',
        'VOICE',
        'SYSTEM',
        'ORDER_UPDATE',
        'PAYMENT_NOTIFICATION'
      ),
      defaultValue: 'TEXT',
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    // Anexos
    attachments: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: 'Lista de URLs de arquivos anexados',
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
    is_read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    read_at: {
      type: DataTypes.DATE,
    },
    is_edited: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    edited_at: {
      type: DataTypes.DATE,
    },
    is_deleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    deleted_at: {
      type: DataTypes.DATE,
    },
    // Metadados
    metadata: {
      type: DataTypes.JSON,
      defaultValue: {},
      comment: 'Dados adicionais como localização, etc.',
    },
  },
  {
    sequelize,
    modelName: "Message",
    tableName: "messages",
    indexes: [
      { fields: ['chat_id', 'created_at'] },
      { fields: ['sender_id'] },
      { fields: ['order_id'] },
      { fields: ['product_id'] },
      { fields: ['is_read'] },
      { fields: ['message_type'] },
    ],
  }
);

module.exports = Message; 