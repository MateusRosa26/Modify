const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class ProductTag extends Model {
  static associate(models) {
    ProductTag.belongsToMany(models.Product, {
      through: models.ProductTagRelation,
      foreignKey: "tag_id",
      as: "products",
    });
  }
}

ProductTag.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    slug: {
      type: DataTypes.STRING(50),
      unique: true,
    },
    tag_type: {
      type: DataTypes.ENUM(
        'STYLE',
        'OCCASION', 
        'SEASON',
        'TREND',
        'SUSTAINABILITY',
        'FEATURE'
      ),
      defaultValue: 'STYLE',
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(200),
    },
    color: {
      type: DataTypes.STRING(7),
      comment: 'Cor hex para UI',
    },
    is_featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    usage_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Contador de uso',
    },
  },
  {
    sequelize,
    modelName: "ProductTag",
    tableName: "product_tags",
    indexes: [
      { fields: ['name'], unique: true },
      { fields: ['slug'], unique: true },
      { fields: ['tag_type'] },
      { fields: ['is_featured'] },
      { fields: ['usage_count'] },
    ],
    hooks: {
      beforeSave: (tag) => {
        if (!tag.slug && tag.name) {
          tag.slug = tag.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
        }
      },
    },
  }
);

module.exports = ProductTag; 