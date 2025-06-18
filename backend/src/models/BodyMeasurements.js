const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class BodyMeasurements extends Model {
  static associate(models) {
    BodyMeasurements.belongsTo(models.User, {
      foreignKey: "user_id",
      as: "user",
    });
  }
}

BodyMeasurements.init(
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
    source: {
      type: DataTypes.ENUM('MANUAL', 'AIMIRR', 'PHOTO_SCAN', 'PROFESSIONAL'),
      defaultValue: 'MANUAL',
      allowNull: false,
    },
    measurement_set_name: {
      type: DataTypes.STRING(100),
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    confidence_score: {
      type: DataTypes.DECIMAL(5, 2),
      comment: 'Pontuação de confiança 0-100%',
    },
    // Medidas principais (em cm)
    height: {
      type: DataTypes.DECIMAL(5, 2),
    },
    weight: {
      type: DataTypes.DECIMAL(5, 2),
    },
    // Medidas do torso
    chest: {
      type: DataTypes.DECIMAL(5, 2),
    },
    waist: {
      type: DataTypes.DECIMAL(5, 2),
    },
    hips: {
      type: DataTypes.DECIMAL(5, 2),
    },
    bust: {
      type: DataTypes.DECIMAL(5, 2),
      comment: 'Para mulheres',
    },
    underbust: {
      type: DataTypes.DECIMAL(5, 2),
    },
    // Medidas dos braços
    shoulder_width: {
      type: DataTypes.DECIMAL(5, 2),
    },
    arm_length: {
      type: DataTypes.DECIMAL(5, 2),
    },
    bicep: {
      type: DataTypes.DECIMAL(5, 2),
    },
    forearm: {
      type: DataTypes.DECIMAL(5, 2),
    },
    wrist: {
      type: DataTypes.DECIMAL(5, 2),
    },
    // Medidas das pernas
    inseam: {
      type: DataTypes.DECIMAL(5, 2),
    },
    outseam: {
      type: DataTypes.DECIMAL(5, 2),
    },
    thigh: {
      type: DataTypes.DECIMAL(5, 2),
    },
    knee: {
      type: DataTypes.DECIMAL(5, 2),
    },
    calf: {
      type: DataTypes.DECIMAL(5, 2),
    },
    ankle: {
      type: DataTypes.DECIMAL(5, 2),
    },
    // Medidas adicionais
    neck: {
      type: DataTypes.DECIMAL(5, 2),
    },
    back_width: {
      type: DataTypes.DECIMAL(5, 2),
    },
    front_chest_width: {
      type: DataTypes.DECIMAL(5, 2),
    },
    sleeve_length: {
      type: DataTypes.DECIMAL(5, 2),
    },
    torso_length: {
      type: DataTypes.DECIMAL(5, 2),
    },
    // Integração com APIs
    external_id: {
      type: DataTypes.STRING(100),
      comment: 'Para ID da pessoa no Aimirr',
    },
    raw_api_response: {
      type: DataTypes.JSON,
      comment: 'Resposta completa da API',
    },
  },
  {
    sequelize,
    modelName: "BodyMeasurements",
    tableName: "body_measurements",
    indexes: [
      { fields: ['user_id', 'is_active'] },
      { fields: ['source'] },
    ],
  }
);

module.exports = BodyMeasurements; 