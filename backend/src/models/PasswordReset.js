const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/sequelize");

class PasswordReset extends Model {}

PasswordReset.init(
  {
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    code: {
      type: DataTypes.STRING(8), // 4 dígitos, mas pode ser string
      allowNull: false,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: "PasswordReset",
    tableName: "password_resets",
    timestamps: true,
  }
);

module.exports = PasswordReset;
