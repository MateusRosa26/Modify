const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class ProductImage extends Model {
  static associate(models) {
    ProductImage.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
  }
}

ProductImage.init(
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
    image: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'URL da imagem',
    },
    image_type: {
      type: DataTypes.ENUM(
        'MAIN',
        'GALLERY', 
        'DETAIL',
        'MODEL',
        'FLAT_LAY',
        'BEFORE',
        'PROCESS',
        'SIZE_CHART'
      ),
      defaultValue: 'GALLERY',
      allowNull: false,
    },
    alt_text: {
      type: DataTypes.STRING(200),
    },
    caption: {
      type: DataTypes.STRING(300),
    },
    order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    is_primary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    // Metadados
    width: {
      type: DataTypes.INTEGER,
    },
    height: {
      type: DataTypes.INTEGER,
    },
    file_size: {
      type: DataTypes.INTEGER,
      comment: 'em bytes',
    },
  },
  {
    sequelize,
    modelName: "ProductImage",
    tableName: "product_images",
    indexes: [
      { fields: ['product_id', 'order'] },
      { fields: ['product_id', 'is_primary'] },
      { fields: ['image_type'] },
    ],
  }
);

module.exports = ProductImage; 