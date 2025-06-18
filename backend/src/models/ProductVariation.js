const { Model, DataTypes } = require("sequelize");
const sequelize = require('../config/sequelize');

class ProductVariation extends Model {
  static associate(models) {
    ProductVariation.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product",
    });
  }
  
  // Método para obter preço final
  getFinalPrice() {
    return parseFloat(this.product.price) + parseFloat(this.price_adjustment || 0);
  }
  
  // Método para obter SKU completo
  getFullSku() {
    if (this.product && this.product.sku && this.sku_suffix) {
      return `${this.product.sku}-${this.sku_suffix}`;
    }
    return this.product?.sku || '';
  }
}

ProductVariation.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    product_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: "products",
        key: "id",
      },
    },
    variation_type: {
      type: DataTypes.ENUM('COLOR', 'SIZE', 'MATERIAL', 'STYLE', 'CUSTOM'),
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'Red, Medium, Cotton',
    },
    value: {
      type: DataTypes.STRING(100),
      comment: 'Código da cor, tabela de tamanhos, etc.',
    },
    // Preços e inventário
    price_adjustment: {
      type: DataTypes.DECIMAL(8, 2),
      defaultValue: 0.00,
    },
    stock_quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    sku_suffix: {
      type: DataTypes.STRING(20),
    },
    // Metadados
    is_default: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    is_available: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: "ProductVariation",
    tableName: "product_variations",
    indexes: [
      { 
        fields: ['product_id', 'variation_type', 'name'], 
        unique: true,
        name: 'unique_product_variation'
      },
      { fields: ['product_id', 'is_default'] },
      { fields: ['variation_type', 'sort_order'] },
    ],
  }
);

module.exports = ProductVariation; 