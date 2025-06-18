const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class Company extends Model {
  static associate(models) {
    Company.belongsToMany(models.User, {
      through: "company_users",
      foreignKey: "company_id",
      as: "users",
    });

    Company.hasMany(models.Product, {
      foreignKey: "company_id",
      as: "products",
    });

    Company.hasMany(models.Service, {
      foreignKey: "company_id",
      as: "services",
    });

    Company.hasMany(models.Budget, {
      foreignKey: "company_id",
      as: "budgets",
    });

    Company.hasMany(models.Sale, {
      foreignKey: "company_id",
      as: "sales",
    });
  }
}

Company.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cnpj: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    address: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Company",
    tableName: "companies",
  }
);

module.exports = Company;
