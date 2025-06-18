const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class ProductReview extends Model {
  static associate(models) {
    ProductReview.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
    
    ProductReview.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
    
    ProductReview.belongsTo(models.Order, {
      foreignKey: "order_id",
      as: "order",
    });
    
    ProductReview.belongsTo(models.User, {
      foreignKey: "moderated_by",
      as: "moderator",
    });
  }
}

ProductReview.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    product_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "products",
        key: "id",
      },
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    order_id: {
      type: DataTypes.UUID,
      references: {
        model: "orders",
        key: "id",
      },
    },
    // Conteúdo da avaliação
    title: {
      type: DataTypes.STRING(200),
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5,
      },
    },
    // Avaliações detalhadas
    quality_rating: {
      type: DataTypes.INTEGER,
      validate: {
        min: 1,
        max: 5,
      },
    },
    fit_rating: {
      type: DataTypes.INTEGER,
      validate: {
        min: 1,
        max: 5,
      },
    },
    value_rating: {
      type: DataTypes.INTEGER,
      validate: {
        min: 1,
        max: 5,
      },
    },
    // Metadados da avaliação
    is_verified_purchase: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    helpful_votes: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    // Moderação
    is_approved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    moderated_at: {
      type: DataTypes.DATE,
    },
    moderated_by: {
      type: DataTypes.UUID,
      references: {
        model: "users",
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "ProductReview",
    tableName: "product_reviews",
    indexes: [
      { 
        fields: ['product_id', 'user_id', 'order_id'], 
        unique: true,
        name: 'unique_product_user_order_review'
      },
      { fields: ['product_id', 'is_approved'] },
      { fields: ['user_id'] },
      { fields: ['rating'] },
      { fields: ['is_featured'] },
    ],
  }
);

module.exports = ProductReview; 