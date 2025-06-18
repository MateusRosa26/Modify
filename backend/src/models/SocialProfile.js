const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class SocialProfile extends Model {
  static associate(models) {
    SocialProfile.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  }
}

SocialProfile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    platform: {
      type: DataTypes.ENUM(
        'INSTAGRAM', 
        'FACEBOOK', 
        'TIKTOK', 
        'YOUTUBE', 
        'PINTEREST', 
        'LINKEDIN', 
        'WEBSITE'
      ),
      allowNull: false,
    },
    username: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    url: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isUrl: true,
      },
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: "SocialProfile",
    tableName: "social_profiles",
    indexes: [
      { 
        fields: ['user_id', 'platform'], 
        unique: true,
        name: 'unique_user_platform'
      },
    ],
  }
);

module.exports = SocialProfile; 