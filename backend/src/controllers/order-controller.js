const orderService = require("../services/order-service");

const orderController = {
  // Criar pedido a partir do carrinho
  async createOrderFromCart(req, res) {
    try {
      const orders = await orderService.createOrderFromCart(
        req.user.id,
        req.body
      );
      return res.status(201).json({
        message: "Orders created successfully",
        orders,
      });
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to create order" });
    }
  },

  // Listar pedidos do usuário
  async getUserOrders(req, res) {
    try {
      const { count, orders } = await orderService.getUserOrders(
        req.user.id,
        req.query
      );
      return res.json({ count, orders });
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to get user orders" });
    }
  },

  // Listar pedidos do designer
  async getDesignerOrders(req, res) {
    try {
      const result = await orderService.getDesignerOrders(
        req.user.id,
        req.query
      );
      return res.json(result);
    } catch (err) {
      return res
        .status(
          err.message === "Only designers can access this endpoint" ? 403 : 400
        )
        .json({ error: err.message || "Failed to get orders" });
    }
  },

  // Obter pedido específico
  async getOrder(req, res) {
    try {
      const order = await orderService.getOrder(
        req.params.id,
        req.user.id,
        req.user.user_type
      );
      return res.json(order);
    } catch (err) {
      return res
        .status(
          err.message === "Order not found"
            ? 404
            : err.message === "Not authorized to view this order"
              ? 403
              : 400
        )
        .json({ error: err.message || "Failed to get order" });
    }
  },

  // Atualizar status do pedido (designer)
  async updateOrderStatus(req, res) {
    try {
      const order = await orderService.updateOrderStatus(
        req.params.id,
        req.user.id,
        req.user.user_type,
        req.body
      );
      return res.json({
        message: "Order status updated successfully",
        order,
      });
    } catch (err) {
      return res
        .status(
          err.message === "Order not found"
            ? 404
            : err.message === "Not authorized to update this order"
              ? 403
              : 400
        )
        .json({ error: err.message || "Failed to update order status" });
    }
  },

  // Cancelar pedido (cliente)
  async cancelOrder(req, res) {
    try {
      const order = await orderService.cancelOrder(
        req.params.id,
        req.user.id,
        req.body
      );
      return res.json({
        message: "Order cancelled successfully",
        order,
      });
    } catch (err) {
      return res
        .status(
          err.message === "Order not found"
            ? 404
            : err.message === "Not authorized to cancel this order"
              ? 403
              : 400
        )
        .json({ error: err.message || "Failed to cancel order" });
    }
  },
};

module.exports = orderController;
