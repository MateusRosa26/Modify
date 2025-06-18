const { Model, DataTypes } = require("sequelize");
const sequelize = require("../config/sequelize");

class CompanyUser extends Model {}

CompanyUser.init(
  {
    company_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: {
        model: "companies",
        key: "id",
      },
    },
    user_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: {
        model: "users",
        key: "id",
      },
    },
  },
  {
    sequelize,
    modelName: "CompanyUser",
    tableName: "company_users",
    timestamps: true,
  }
);

module.exports = CompanyUser;
