const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class ProductTagRelation extends Model {
  static associate(models) {
    ProductTagRelation.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
    
    ProductTagRelation.belongsTo(models.ProductTag, {
      foreignKey: "tag_id",
      as: "tag",
    });
  }
}

ProductTagRelation.init(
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
    tag_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "product_tags",
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "ProductTagRelation",
    tableName: "product_tag_relations",
    indexes: [
      { 
        fields: ['product_id', 'tag_id'], 
        unique: true,
        name: 'unique_product_tag'
      },
    ],
  }
);

module.exports = ProductTagRelation; 