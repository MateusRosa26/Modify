const { Model, DataTypes } = require("sequelize");
const sequelize = require("../config/sequelize");

class Product extends Model {
  static associate(models) {
    Product.belongsTo(models.DesignerProfile, {
      foreignKey: "designer_id",
      as: "designer",
    });

    Product.belongsTo(models.Category, {
      foreignKey: "category_id",
      as: "category",
    });

    Product.belongsTo(models.Brand, {
      foreignKey: "brand_id",
      as: "brand",
    });

    Product.belongsToMany(models.Material, {
      through: models.ProductMaterial,
      foreignKey: "product_id",
      as: "materials",
    });

    Product.hasMany(models.ProductImage, {
      foreignKey: "product_id",
      as: "images",
    });

    Product.hasMany(models.ProductVariation, {
      foreignKey: "product_id",
      as: "variations",
    });

    Product.belongsToMany(models.ProductTag, {
      through: models.ProductTagRelation,
      foreignKey: "product_id",
      as: "tags",
    });

    Product.hasMany(models.ProductReview, {
      foreignKey: "product_id",
      as: "reviews",
    });

    Product.hasMany(models.WishList, {
      foreignKey: "product_id",
      as: "wishlisted_by",
    });

    Product.hasMany(models.OrderItem, {
      foreignKey: "product_id",
      as: "order_items",
    });

    Product.hasMany(models.CartItem, {
      foreignKey: "product_id",
      as: "cart_items",
    });
  }

  // Métodos de instância
  getCurrentPrice() {
    return this.sale_price || this.price;
  }

  getDiscountPercentage() {
    if (this.sale_price && this.price > this.sale_price) {
      return Math.round(((this.price - this.sale_price) / this.price) * 100);
    }
    return 0;
  }

  isAvailable() {
    return (
      this.status === "ACTIVE" &&
      (!this.track_inventory || this.stock_quantity > 0)
    );
  }

  getTotalProductionTime() {
    return this.production_time + this.shipping_time;
  }
}

Product.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    sku: {
      type: DataTypes.STRING(50),
      unique: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    slug: {
      type: DataTypes.STRING(200),
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    short_description: {
      type: DataTypes.STRING(300),
    },
    // Relacionamentos
    designer_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "designer_profiles",
        key: "id",
      },
    },
    category_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "categories",
        key: "id",
      },
    },
    brand_id: {
      type: DataTypes.UUID,
      references: {
        model: "brands",
        key: "id",
      },
    },
    // Tipo e condição do produto
    product_type: {
      type: DataTypes.ENUM(
        "READY_TO_WEAR",
        "MADE_TO_ORDER",
        "CUSTOM_DESIGN",
        "UPCYCLING",
        "VINTAGE",
        "PATTERN"
      ),
      defaultValue: "READY_TO_WEAR",
      allowNull: false,
    },
    condition: {
      type: DataTypes.ENUM("NEW", "LIKE_NEW", "GOOD", "FAIR", "VINTAGE"),
      defaultValue: "NEW",
      allowNull: false,
    },
    // Preços
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    sale_price: {
      type: DataTypes.DECIMAL(10, 2),
    },
    cost_price: {
      type: DataTypes.DECIMAL(10, 2),
      comment: "Para designers",
    },
    // Opções de customização
    allows_customization: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    customization_options: {
      type: DataTypes.JSON,
      defaultValue: {},
      comment: "Opções como cores, tamanhos disponíveis",
    },
    customization_lead_time: {
      type: DataTypes.INTEGER,
      defaultValue: 14,
      comment: "Dias",
    },
    customization_fee: {
      type: DataTypes.DECIMAL(8, 2),
      defaultValue: 0.0,
    },
    // Específico para upcycling
    is_upcycled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    original_item_description: {
      type: DataTypes.TEXT,
    },
    upcycling_story: {
      type: DataTypes.TEXT,
    },
    before_images: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: "Lista de URLs de imagens",
    },
    // Medidas e tamanhos
    is_made_to_measure: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    standard_sizes_available: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: 'Lista de tamanhos como ["XS", "S", "M"]',
    },
    size_chart: {
      type: DataTypes.JSON,
      defaultValue: {},
      comment: "Medidas dos tamanhos",
    },
    fit_notes: {
      type: DataTypes.TEXT,
    },
    // Inventário e logística
    stock_quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    track_inventory: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    weight: {
      type: DataTypes.DECIMAL(8, 2),
      comment: "em kg",
    },
    // Produção e envio
    production_time: {
      type: DataTypes.INTEGER,
      defaultValue: 7,
      comment: "Dias para produzir",
    },
    shipping_time: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
      comment: "Dias para enviar",
    },
    shipping_cost: {
      type: DataTypes.DECIMAL(8, 2),
      defaultValue: 0.0,
    },
    free_shipping_threshold: {
      type: DataTypes.DECIMAL(8, 2),
    },
    // SEO e marketing
    meta_title: {
      type: DataTypes.STRING(200),
    },
    meta_description: {
      type: DataTypes.STRING(300),
    },
    keywords: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: "Palavras-chave SEO",
    },
    // Status e visibilidade
    status: {
      type: DataTypes.ENUM(
        "DRAFT",
        "ACTIVE",
        "SOLD_OUT",
        "DISCONTINUED",
        "ARCHIVED"
      ),
      defaultValue: "DRAFT",
      allowNull: false,
    },
    is_featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_digital: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: "Para padrões",
    },
    // Analytics
    views_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    sales_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    favorites_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    published_at: {
      type: DataTypes.DATE,
    },
  },
  {
    sequelize,
    modelName: "Product",
    tableName: "products",
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ["designer_id"] },
      { fields: ["category_id"] },
      { fields: ["brand_id"] },
      { fields: ["status", "is_featured"] },
      { fields: ["product_type"] },
      { fields: ["is_upcycled"] },
      { fields: ["slug"], unique: true },
      { fields: ["sku"], unique: true },
    ],
    hooks: {
      beforeSave: (product) => {
        if (!product.slug && product.name) {
          product.slug = product.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
        }
        if (!product.sku) {
          product.sku = `PRD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
        }
      },
    },
  }
);

module.exports = Product;
