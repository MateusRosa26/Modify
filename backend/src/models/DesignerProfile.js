const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class DesignerProfile extends Model {
  static associate(models) {
    DesignerProfile.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });

    DesignerProfile.hasMany(models.Product, {
      foreignKey: "designer_id",
      as: "products",
    });

    DesignerProfile.hasMany(models.DesignerPortfolio, {
      foreignKey: "designer_id",
      as: "portfolio_items",
    });

    DesignerProfile.hasMany(models.Order, {
      foreignKey: "designer_id",
      as: "received_orders",
    });
  }

  // Método para atualizar rating
  async updateRating() {
    const reviews = await this.sequelize.models.DesignerReview.findAll({
      where: { designer_id: this.id },
    });

    if (reviews.length > 0) {
      const totalRating = reviews.reduce(
        (sum, review) => sum + review.rating,
        0
      );
      this.average_rating = (totalRating / reviews.length).toFixed(2);
      this.total_reviews = reviews.length;
      await this.save();
    }
  }
}

DesignerProfile.init(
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
    // Informações profissionais
    brand_name: {
      type: DataTypes.STRING(100),
    },
    razao_social: {
      type: DataTypes.STRING(200),
    },
    nome_fantasia: {
      type: DataTypes.STRING(200),
    },
    store_address: {
      type: DataTypes.TEXT,
    },
    bio: {
      type: DataTypes.TEXT,
    },
    specializations: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: "Lista de especializações",
    },
    experience_level: {
      type: DataTypes.ENUM("BEGINNER", "INTERMEDIATE", "EXPERIENCED", "EXPERT"),
      allowNull: false,
    },
    years_of_experience: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    // Credenciais profissionais
    education: {
      type: DataTypes.STRING(200),
    },
    certifications: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    awards: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    // Informações comerciais
    business_registration: {
      type: DataTypes.STRING(100),
      comment: "CNPJ, etc.",
    },
    tax_id: {
      type: DataTypes.STRING(50),
    },
    // Portfolio e mídia
    profile_image: {
      type: DataTypes.STRING,
      comment: "URL da imagem de perfil",
    },
    cover_image: {
      type: DataTypes.STRING,
      comment: "URL da imagem de capa da loja",
    },
    portfolio_images: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: "Lista de URLs de imagens",
    },
    website_url: {
      type: DataTypes.STRING,
      validate: {
        isUrl: true,
      },
    },
    instagram_handle: {
      type: DataTypes.STRING(50),
    },
    // Preços e disponibilidade
    min_price_range: {
      type: DataTypes.DECIMAL(10, 2),
    },
    max_price_range: {
      type: DataTypes.DECIMAL(10, 2),
    },
    accepts_custom_orders: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    accepts_upcycling: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    lead_time_days: {
      type: DataTypes.INTEGER,
      defaultValue: 14,
      comment: "Tempo médio de conclusão",
    },
    // Métricas da plataforma
    total_orders: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    completed_orders: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    average_rating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0.0,
    },
    total_reviews: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    // Status
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    is_accepting_orders: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    verification_date: {
      type: DataTypes.DATE,
    },
  },
  {
    sequelize,
    modelName: "DesignerProfile",
    tableName: "designer_profiles",
    indexes: [
      { fields: ["user_id"] },
      { fields: ["is_verified", "is_active"] },
      { fields: ["average_rating"] },
    ],
  }
);

module.exports = DesignerProfile;
