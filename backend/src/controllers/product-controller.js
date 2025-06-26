const productService = require("../services/product-service");

const productController = {
  // Criar produto
  async createProduct(req, res) {
    try {
      const product = await productService.createProduct(req.user.id, req.body);
      return res.status(201).json({
        message: "Product created successfully",
        product,
      });
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to create product" });
    }
  },

  // Listar produtos
  async listProducts(req, res) {
    try {
      const { count, products } = await productService.listProducts(req.query);
      return res.json({ count, products });
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to list products" });
    }
  },

  // Obter produto específico
  async getProduct(req, res) {
    try {
      const product = await productService.getProduct(req.params.id);
      return res.json(product);
    } catch (err) {
      return res
        .status(err.message === "Product not found" ? 404 : 400)
        .json({ error: err.message || "Failed to get product" });
    }
  },

  // Atualizar produto
  async updateProduct(req, res) {
    try {
      const product = await productService.updateProduct(
        req.params.id,
        req.user.id,
        req.body
      );
      return res.json({
        message: "Product updated successfully",
        product,
      });
    } catch (err) {
      return res
        .status(
          err.message === "Product not found"
            ? 404
            : err.message === "Not authorized to update this product"
              ? 403
              : 400
        )
        .json({ error: err.message || "Failed to update product" });
    }
  },

  // Deletar produto
  async deleteProduct(req, res) {
    try {
      const result = await productService.deleteProduct(
        req.params.id,
        req.user.id
      );
      return res.json(result);
    } catch (err) {
      return res
        .status(
          err.message === "Product not found"
            ? 404
            : err.message === "Not authorized to delete this product"
              ? 403
              : 400
        )
        .json({ error: err.message || "Failed to delete product" });
    }
  },

  // Adicionar produto à wishlist
  async addToWishlist(req, res) {
    try {
      const wishlistItem = await productService.addToWishlist(
        req.user.id,
        req.params.product_id,
        req.body
      );
      return res.status(201).json({
        message: "Product added to wishlist",
        wishlist_item: wishlistItem,
      });
    } catch (err) {
      return res
        .status(err.message === "Product not found" ? 404 : 400)
        .json({ error: err.message || "Failed to add to wishlist" });
    }
  },

  // Remover da wishlist
  async removeFromWishlist(req, res) {
    try {
      const result = await productService.removeFromWishlist(
        req.user.id,
        req.params.product_id
      );
      return res.json(result);
    } catch (err) {
      return res
        .status(err.message === "Product not in wishlist" ? 404 : 400)
        .json({ error: err.message || "Failed to remove from wishlist" });
    }
  },

  // Obter produtos em destaque
  async getFeaturedProducts(req, res) {
    try {
      const { limit = 10 } = req.query;
      const products = await productService.getFeaturedProducts(limit);
      return res.json(products);
    } catch (err) {
      return res.status(400).json({ error: "Failed to get featured products" });
    }
  },
};

module.exports = productController;
