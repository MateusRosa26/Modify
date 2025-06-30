const cartService = require("../services/cart-service");

const cartController = {
  // Obter carrinho do usuário
  async getCart(req, res) {
    try {
      const cart = await cartService.getCart(req.user.id);
      return res.json(cart);
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to get cart" });
    }
  },

  // Adicionar item ao carrinho
  async addToCart(req, res) {
    try {
      const updatedCart = await cartService.addToCart(req.user.id, req.body);
      return res.status(201).json({
        message: "Item added to cart successfully",
        cart: updatedCart,
      });
    } catch (err) {
      return res
        .status(err.message === "Product not found" ? 404 : 400)
        .json({ error: err.message || "Failed to add item to cart" });
    }
  },

  // Atualizar item do carrinho
  async updateCartItem(req, res) {
    try {
      const cartItem = await cartService.updateCartItem(
        req.user.id,
        req.params.item_id,
        req.body
      );
      return res.json({
        message: "Cart item updated successfully",
        item: cartItem,
      });
    } catch (err) {
      return res
        .status(err.message === "Cart item not found" ? 404 : 400)
        .json({ error: err.message || "Failed to update cart item" });
    }
  },

  // Remover item do carrinho
  async removeFromCart(req, res) {
    try {
      await cartService.removeFromCart(req.user.id, req.params.item_id);
      return res.json({ message: "Item removed from cart successfully" });
    } catch (err) {
      return res
        .status(err.message === "Cart item not found" ? 404 : 400)
        .json({ error: err.message || "Failed to remove item from cart" });
    }
  },

  // Limpar carrinho
  async clearCart(req, res) {
    try {
      await cartService.clearCart(req.user.id);
      return res.json({ message: "Cart cleared successfully" });
    } catch (err) {
      return res
        .status(err.message === "Cart not found" ? 404 : 400)
        .json({ error: err.message || "Failed to clear cart" });
    }
  },
};

module.exports = cartController;
