const {
  Order,
  OrderItem,
  Product,
  User,
  DesignerProfile,
  Address,
  Cart,
  CartItem,
  BodyMeasurements,
} = require("../models");
const { Op } = require("sequelize");

const orderService = {
  async createOrderFromCart(userId, data) {
    const {
      shipping_address_id,
      billing_address_id,
      payment_method,
      delivery_instructions,
      customer_notes,
    } = data;
    const cart = await Cart.findOne({
      where: { user_id: userId },
      include: [
        {
          model: CartItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
              include: [
                {
                  model: DesignerProfile,
                  as: "designer",
                },
              ],
            },
          ],
        },
      ],
    });
    if (!cart || cart.items.length === 0) throw new Error("Cart is empty");
    const shippingAddress = await Address.findOne({
      where: { id: shipping_address_id, user_id: userId },
    });
    if (!shippingAddress) throw new Error("Invalid shipping address");
    const billingAddress = billing_address_id
      ? await Address.findOne({
          where: { id: billing_address_id, user_id: userId },
        })
      : shippingAddress;
    const itemsByDesigner = {};
    cart.items.forEach((item) => {
      const designerId = item.product.designer_id;
      if (!itemsByDesigner[designerId]) itemsByDesigner[designerId] = [];
      itemsByDesigner[designerId].push(item);
    });
    const orders = [];
    for (const [designerId, items] of Object.entries(itemsByDesigner)) {
      let subtotal = 0;
      let shipping_cost = 0;
      items.forEach((item) => {
        subtotal += parseFloat(item.total_price);
        shipping_cost += parseFloat(item.product.shipping_cost || 0);
      });
      const total_amount = subtotal + shipping_cost;
      const hasCustom = items.some(
        (item) =>
          item.product.product_type === "CUSTOM_DESIGN" ||
          item.product.product_type === "MADE_TO_ORDER"
      );
      const hasUpcycling = items.some((item) => item.product.is_upcycled);
      let order_type = "READY_TO_WEAR";
      if (hasUpcycling) order_type = "UPCYCLING";
      else if (hasCustom) order_type = "CUSTOM_DESIGN";
      const order = await Order.create({
        customer_id: userId,
        designer_id: designerId,
        order_type,
        subtotal,
        shipping_cost,
        total_amount,
        shipping_address_id,
        billing_address_id,
        payment_method,
        delivery_instructions,
        customer_notes,
      });
      for (const cartItem of items) {
        await OrderItem.create({
          order_id: order.id,
          product_id: cartItem.product_id,
          quantity: cartItem.quantity,
          unit_price: cartItem.unit_price,
          total_price: cartItem.total_price,
          selected_size: cartItem.selected_size,
          selected_color: cartItem.selected_color,
          selected_material: cartItem.selected_material,
          customization_details: cartItem.customization_details,
          custom_measurements_id: cartItem.custom_measurements_id,
          customer_notes: cartItem.customer_notes,
        });
        if (cartItem.product.track_inventory) {
          await cartItem.product.decrement("stock_quantity", {
            by: cartItem.quantity,
          });
        }
      }
      orders.push(order);
    }
    await CartItem.destroy({ where: { cart_id: cart.id } });
    await cart.update({ total_items: 0, total_amount: 0 });
    return orders;
  },

  async getUserOrders(userId, query) {
    const { page = 1, limit = 20, status } = query;
    const offset = (page - 1) * limit;
    const whereClause = { customer_id: userId };
    if (status) whereClause.status = status;
    const { count, rows: orders } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: DesignerProfile,
          as: "designer",
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "first_name", "last_name", "username"],
            },
          ],
        },
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ["id", "name", "slug"],
            },
          ],
        },
        { model: Address, as: "shipping_address" },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["created_at", "DESC"]],
    });
    return { count, orders };
  },

  async getDesignerOrders(userId, query) {
    const { page = 1, limit = 20, status } = query;
    const offset = (page - 1) * limit;

    // Verificar se usuário é designer
    const designerProfile = await DesignerProfile.findOne({
      where: { user_id: userId },
    });

    if (!designerProfile) {
      throw new Error("Only designers can access this endpoint");
    }

    const whereClause = { designer_id: designerProfile.id };
    if (status) whereClause.status = status;

    const { count, rows: orders } = await Order.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: "customer",
          attributes: ["id", "first_name", "last_name", "username", "email"],
        },
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
              attributes: ["id", "name", "slug"],
            },
          ],
        },
        {
          model: Address,
          as: "shipping_address",
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["created_at", "DESC"]],
    });

    return {
      orders,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    };
  },

  async getOrder(orderId, userId, userType) {
    const order = await Order.findByPk(orderId, {
      include: [
        {
          model: User,
          as: "customer",
          attributes: ["id", "first_name", "last_name", "username", "email"],
        },
        {
          model: DesignerProfile,
          as: "designer",
          include: [
            {
              model: User,
              as: "user",
              attributes: ["id", "first_name", "last_name", "username"],
            },
          ],
        },
        {
          model: OrderItem,
          as: "items",
          include: [
            {
              model: Product,
              as: "product",
            },
            {
              model: BodyMeasurements,
              as: "custom_measurements",
              required: false,
            },
          ],
        },
        {
          model: Address,
          as: "shipping_address",
        },
        {
          model: Address,
          as: "billing_address",
        },
      ],
    });

    if (!order) {
      throw new Error("Order not found");
    }

    // Verificar se usuário tem acesso ao pedido
    const designerProfile = await DesignerProfile.findOne({
      where: { user_id: userId },
    });

    const hasAccess =
      order.customer_id === userId ||
      (designerProfile && order.designer_id === designerProfile.id) ||
      userType === "ADMIN";

    if (!hasAccess) {
      throw new Error("Not authorized to view this order");
    }

    return order;
  },

  async updateOrderStatus(orderId, userId, userType, updateData) {
    const { status, designer_notes } = updateData;

    const order = await Order.findByPk(orderId, {
      include: [
        {
          model: DesignerProfile,
          as: "designer",
          include: [
            {
              model: User,
              as: "user",
            },
          ],
        },
      ],
    });

    if (!order) {
      throw new Error("Order not found");
    }

    // Verificar se usuário é o designer do pedido
    if (order.designer.user.id !== userId && userType !== "ADMIN") {
      throw new Error("Not authorized to update this order");
    }

    // Validar transições de status
    const validTransitions = {
      PENDING_PAYMENT: ["PAYMENT_CONFIRMED", "CANCELLED"],
      PAYMENT_CONFIRMED: ["IN_PRODUCTION", "CANCELLED"],
      IN_PRODUCTION: ["READY_TO_SHIP", "CANCELLED"],
      READY_TO_SHIP: ["SHIPPED"],
      SHIPPED: ["DELIVERED"],
      DELIVERED: ["COMPLETED"],
    };

    if (
      validTransitions[order.status] &&
      !validTransitions[order.status].includes(status)
    ) {
      throw new Error(`Cannot change status from ${order.status} to ${status}`);
    }

    const updateOrderData = { status };
    if (designer_notes) updateOrderData.designer_notes = designer_notes;

    // Definir datas específicas baseadas no status
    if (status === "IN_PRODUCTION") {
      updateOrderData.production_start_date = new Date();
    } else if (status === "READY_TO_SHIP") {
      updateOrderData.production_end_date = new Date();
    } else if (status === "SHIPPED") {
      updateOrderData.shipped_date = new Date();
    } else if (status === "DELIVERED") {
      updateOrderData.actual_delivery_date = new Date();
    } else if (status === "CANCELLED") {
      updateOrderData.cancelled_at = new Date();
      updateOrderData.cancelled_by = "DESIGNER";
    }

    await order.update(updateOrderData);

    return order;
  },

  async cancelOrder(orderId, userId, cancellationData) {
    const { cancellation_reason } = cancellationData;

    const order = await Order.findByPk(orderId);

    if (!order) {
      throw new Error("Order not found");
    }

    // Verificar se usuário é o cliente do pedido
    if (order.customer_id !== userId) {
      throw new Error("Not authorized to cancel this order");
    }

    // Verificar se pedido pode ser cancelado
    const cancellableStatuses = ["PENDING_PAYMENT", "PAYMENT_CONFIRMED"];
    if (!cancellableStatuses.includes(order.status)) {
      throw new Error("Order cannot be cancelled at this stage");
    }

    await order.update({
      status: "CANCELLED",
      cancelled_at: new Date(),
      cancelled_by: "CUSTOMER",
      cancellation_reason,
    });

    // Restaurar estoque se necessário
    const orderItems = await OrderItem.findAll({
      where: { order_id: order.id },
      include: [
        {
          model: Product,
          as: "product",
        },
      ],
    });

    for (const item of orderItems) {
      if (item.product.track_inventory) {
        await item.product.increment("stock_quantity", {
          by: item.quantity,
        });
      }
    }

    return order;
  },
};

module.exports = orderService;
