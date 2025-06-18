const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Cart extends Model {
  static associate(models) {
    Cart.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
    
    Cart.hasMany(models.CartItem, {
      foreignKey: "cart_id",
      as: "items",
    });
  }
}

Cart.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: "users",
        key: "id",
      },
    },
    session_id: {
      type: DataTypes.STRING(100),
      comment: 'Para carrinho de usuários não logados',
    },
    total_items: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
    },
    last_activity: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "Cart",
    tableName: "carts",
    indexes: [
      { fields: ['user_id'], unique: true },
      { fields: ['session_id'] },
      { fields: ['last_activity'] },
    ],
  }
);

module.exports = Cart; 