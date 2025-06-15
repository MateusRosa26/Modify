const fs = require("fs");
const path = require("path");
const sequelize = require("../config/sequelize");

const models = {};

// Lista de todos os modelos
const modelFiles = [
  'User.js',
  'Address.js',
  'BodyMeasurements.js',
  'DesignerProfile.js',
  'SocialProfile.js',
  'Category.js',
  'Material.js',
  'Brand.js',
  'Product.js',
  'ProductImage.js',
  'ProductMaterial.js',
  'ProductVariation.js',
  'ProductTag.js',
  'ProductTagRelation.js',
  'ProductReview.js',
  'WishList.js',
  'Order.js',
  'OrderItem.js',
  'Cart.js',
  'CartItem.js',
  'Message.js',
  'Chat.js',
  'Notification.js',
  // Modelos antigos que ainda existem
  'Company.js',
  'Service.js',
  'Budget.js',
  'BudgetItem.js',
  'Sale.js',
  'SaleItem.js',
];

// Carrega todos os modelos
modelFiles.forEach((file) => {
  const modelPath = path.join(__dirname, file);
  if (fs.existsSync(modelPath)) {
    try {
      const modelDefiner = require(modelPath);
      // Chama a função do modelo passando o sequelize
      const model = modelDefiner(sequelize);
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

// Adiciona sequelize e Sequelize ao objeto models
models.sequelize = sequelize;
models.Sequelize = require('sequelize');

module.exports = models;
