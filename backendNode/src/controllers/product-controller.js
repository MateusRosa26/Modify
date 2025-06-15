const { Product, Company } = require("../models");

const productController = {
  async listProducts(req, res) {
    try {
      const products = await Product.findAll({
        include: [{ association: "company" }],
      });
      return res.json(products);
    } catch (err) {
      return res.status(400).json({ error: "Failed to list products" });
    }
  },

  async getProduct(req, res) {
    try {
      const product = await Product.findByPk(req.params.id, {
        include: [{ association: "company" }],
      });
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      return res.json(product);
    } catch (err) {
      return res.status(400).json({ error: "Failed to get product" });
    }
  },

  async createProduct(req, res) {
    try {
      const { name, description, price, stock, company_id } = req.body;

      const company = await Company.findByPk(company_id);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      const product = await Product.create({
        name,
        description,
        price,
        stock,
        company_id,
      });

      return res.status(201).json(product);
    } catch (err) {
      return res.status(400).json({ error: "Failed to create product" });
    }
  },

  async updateProduct(req, res) {
    try {
      const { name, description, price, stock, company_id } = req.body;
      const product = await Product.findByPk(req.params.id);

      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      if (company_id) {
        const company = await Company.findByPk(company_id);
        if (!company) {
          return res.status(404).json({ error: "Company not found" });
        }
      }

      await product.update({
        name: name || product.name,
        description: description || product.description,
        price: price || product.price,
        stock: stock !== undefined ? stock : product.stock,
        company_id: company_id || product.company_id,
      });

      return res.json(product);
    } catch (err) {
      return res.status(400).json({ error: "Failed to update product" });
    }
  },

  async deleteProduct(req, res) {
    try {
      const product = await Product.findByPk(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      await product.destroy();
      return res.status(204).send();
    } catch (err) {
      return res.status(400).json({ error: "Failed to delete product" });
    }
  },
};

module.exports = productController;
