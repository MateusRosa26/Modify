const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Category extends Model {
  static associate(models) {
    // Auto-relacionamento para hierarquia
    Category.hasMany(models.Category, {
      foreignKey: "parent_id",
      as: "children",
    });
    
    Category.belongsTo(models.Category, {
      foreignKey: "parent_id",
      as: "parent",
    });
    
    Category.hasMany(models.Product, {
      foreignKey: "category_id",
      as: "products",
    });
  }
  
  // Método para obter caminho completo da categoria
  getFullPath() {
    const path = [this.name];
    let parent = this.parent;
    while (parent) {
      path.unshift(parent.name);
      parent = parent.parent;
    }
    return path.join(" > ");
  }
}

Category.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(100),
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
    },
    parent_id: {
      type: DataTypes.UUID,
      references: {
        model: "categories",
        key: "id",
      },
    },
    category_type: {
      type: DataTypes.ENUM(
        'CLOTHING', 
        'ACCESSORIES', 
        'FOOTWEAR', 
        'BAGS', 
        'JEWELRY', 
        'HOME'
      ),
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
      comment: 'URL da imagem da categoria',
    },
    icon: {
      type: DataTypes.STRING(50),
      comment: 'Ícone para UI',
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    is_featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    has_sizes: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    size_chart: {
      type: DataTypes.JSON,
      defaultValue: {},
      comment: 'Mapeamentos de tamanho customizados',
    },
  },
  {
    sequelize,
    modelName: "Category",
    tableName: "categories",
    indexes: [
      { fields: ['parent_id', 'is_active'] },
      { fields: ['category_type', 'is_active'] },
      { fields: ['is_featured'] },
      { fields: ['slug'], unique: true },
    ],
    hooks: {
      beforeSave: (category) => {
        if (!category.slug && category.name) {
          category.slug = category.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
        }
      },
    },
  }
);

module.exports = Category; 