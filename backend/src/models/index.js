const fs = require("fs");
const path = require("path");
const { Sequelize } = require("sequelize");
const sequelize = require("../config/sequelize");

const models = {};

// Adiciona sequelize e Sequelize ao objeto models
models.sequelize = sequelize;
models.Sequelize = Sequelize;
models.Op = Sequelize.Op;

// Lista de todos os modelos
const modelFiles = [
  "User.js",
  "Address.js",
  "BodyMeasurements.js",
  "DesignerProfile.js",
  "SocialProfile.js",
  "Category.js",
  "Material.js",
  "Brand.js",
  "Product.js",
  "ProductImage.js",
  "ProductMaterial.js",
  "ProductVariation.js",
  "ProductTag.js",
  "ProductTagRelation.js",
  "ProductReview.js",
  "WishList.js",
  "Order.js",
  "OrderItem.js",
  "Cart.js",
  "CartItem.js",
  "Message.js",
  "Chat.js",
  "Notification.js",
  "Company.js",
  "CompanyUser.js",
  "Service.js",
  "Budget.js",
  "BudgetItem.js",
  "Sale.js",
  "SaleItem.js",
  "PasswordReset.js",
];

// Carrega todos os modelos
modelFiles.forEach((file) => {
  const modelPath = path.join(__dirname, file);
  if (fs.existsSync(modelPath)) {
    try {
      const model = require(modelPath);
      if (model && model.name) {
        models[model.name] = model;
      }
    } catch (error) {
      console.warn(`Erro ao carregar modelo ${file}:`, error.message);
    }
  }
});

// Configura as associações
Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    try {
      models[modelName].associate(models);
    } catch (error) {
      console.warn(`Erro ao associar modelo ${modelName}:`, error.message);
    }
  }
});

module.exports = models;
