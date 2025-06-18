const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Material extends Model {
  static associate(models) {
    Material.belongsToMany(models.Product, {
      through: models.ProductMaterial,
      foreignKey: "material_id",
      as: "products",
    });
  }
}

Material.init(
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
    description: {
      type: DataTypes.TEXT,
    },
    // Métricas de sustentabilidade
    is_sustainable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_recycled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_organic: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    sustainability_rating: {
      type: DataTypes.ENUM('EXCELLENT', 'GOOD', 'FAIR', 'POOR'),
    },
    carbon_footprint: {
      type: DataTypes.DECIMAL(8, 2),
      comment: 'kg CO2',
    },
    // Instruções de cuidado
    care_instructions: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: 'Lista de instruções como "Machine wash cold", "Do not bleach"',
    },
  },
  {
    sequelize,
    modelName: "Material",
    tableName: "materials",
    indexes: [
      { fields: ['name'], unique: true },
      { fields: ['is_sustainable'] },
      { fields: ['sustainability_rating'] },
    ],
  }
);

module.exports = Material; 