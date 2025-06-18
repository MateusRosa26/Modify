const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class WishList extends Model {
  static associate(models) {
    WishList.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
    
    WishList.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
  }
}

WishList.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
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
    // Recursos adicionais da wishlist
    notes: {
      type: DataTypes.STRING(300),
    },
    priority: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      comment: 'Prioridade 1-5',
    },
    size_preference: {
      type: DataTypes.STRING(20),
    },
    color_preference: {
      type: DataTypes.STRING(50),
    },
    // Notificações
    notify_on_sale: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    notify_on_restock: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    modelName: "WishList",
    tableName: "wishlists",
    indexes: [
      { 
        fields: ['user_id', 'product_id'], 
        unique: true,
        name: 'unique_user_product_wishlist'
      },
      { fields: ['user_id', 'priority'] },
    ],
  }
);

module.exports = WishList; 