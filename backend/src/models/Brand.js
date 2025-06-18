const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Brand extends Model {
  static associate(models) {
    Brand.hasMany(models.Product, {
      foreignKey: "brand_id",
      as: "products",
    });
  }
}

Brand.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    slug: {
      type: DataTypes.STRING(100),
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
    },
    logo: {
      type: DataTypes.STRING,
      comment: 'URL do logo da marca',
    },
    website_url: {
      type: DataTypes.STRING,
      validate: {
        isUrl: true,
      },
    },
    country_of_origin: {
      type: DataTypes.STRING(100),
    },
    // Sustentabilidade
    is_sustainable_brand: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    sustainability_certifications: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    // Status
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: "Brand",
    tableName: "brands",
    indexes: [
      { fields: ['name'], unique: true },
      { fields: ['slug'], unique: true },
      { fields: ['is_active'] },
      { fields: ['is_sustainable_brand'] },
    ],
    hooks: {
      beforeSave: (brand) => {
        if (!brand.slug && brand.name) {
          brand.slug = brand.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
        }
      },
    },
  }
);

module.exports = Brand; 