const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class ProductMaterial extends Model {
  static associate(models) {
    ProductMaterial.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
    
    ProductMaterial.belongsTo(models.Material, {
      foreignKey: "material_id",
      as: "material",
    });
  }
}

ProductMaterial.init(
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
    material_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "materials",
        key: "id",
      },
    },
    percentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      comment: 'Porcentagem deste material no produto',
    },
    is_primary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Material principal',
    },
  },
  {
    sequelize,
    modelName: "ProductMaterial",
    tableName: "product_materials",
    indexes: [
      { 
        fields: ['product_id', 'material_id'], 
        unique: true,
        name: 'unique_product_material'
      },
    ],
  }
);

module.exports = ProductMaterial; 