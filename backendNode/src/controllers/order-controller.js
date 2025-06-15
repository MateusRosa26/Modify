const { 
  Order, 
  OrderItem, 
  Product, 
  User, 
  DesignerProfile,
  Address,
  Cart,
  CartItem,
  BodyMeasurements
} = require("../models");
const { Op } = require("sequelize");

const orderController = {
  // Criar pedido a partir do carrinho
  async createOrderFromCart(req, res) {
    try {
      const {
        shipping_address_id,
        billing_address_id,
        payment_method,
        delivery_instructions,
        customer_notes
      } = req.body;

      // Buscar carrinho do usuário
      const cart = await Cart.findOne({
        where: { user_id: req.user.id },
        include: [
          {
            model: CartItem,
            as: 'items',
            include: [
              {
                model: Product,
                as: 'product',
                include: [
                  {
                    model: DesignerProfile,
                    as: 'designer'
                  }
                ]
              }
            ]
          }
        ]
      });

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ error: "Cart is empty" });
      }

      // Verificar endereços
      const shippingAddress = await Address.findOne({
        where: { id: shipping_address_id, user_id: req.user.id }
      });

      if (!shippingAddress) {
        return res.status(400).json({ error: "Invalid shipping address" });
      }

      const billingAddress = billing_address_id ? 
        await Address.findOne({
          where: { id: billing_address_id, user_id: req.user.id }
        }) : shippingAddress;

      // Agrupar itens por designer
      const itemsByDesigner = {};
      cart.items.forEach(item => {
        const designerId = item.product.designer_id;
        if (!itemsByDesigner[designerId]) {
          itemsByDesigner[designerId] = [];
        }
        itemsByDesigner[designerId].push(item);
      });

      const orders = [];

      // Criar um pedido para cada designer
      for (const [designerId, items] of Object.entries(itemsByDesigner)) {
        let subtotal = 0;
        let shipping_cost = 0;

        // Calcular subtotal e frete
        items.forEach(item => {
          subtotal += parseFloat(item.total_price);
          shipping_cost += parseFloat(item.product.shipping_cost || 0);
        });

        const total_amount = subtotal + shipping_cost;

        // Determinar tipo do pedido baseado nos produtos
        const hasCustom = items.some(item => 
          item.product.product_type === 'CUSTOM_DESIGN' || 
          item.product.product_type === 'MADE_TO_ORDER'
        );
        const hasUpcycling = items.some(item => item.product.is_upcycled);
        
        let order_type = 'READY_TO_WEAR';
        if (hasUpcycling) order_type = 'UPCYCLING';
        else if (hasCustom) order_type = 'CUSTOM_DESIGN';

        // Criar pedido
        const order = await Order.create({
          customer_id: req.user.id,
          designer_id: designerId,
          order_type,
          subtotal,
          shipping_cost,
          total_amount,
          shipping_address_id,
          billing_address_id,
          payment_method,
          delivery_instructions,
          customer_notes
        });

        // Criar itens do pedido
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
            customer_notes: cartItem.customer_notes
          });

          // Atualizar estoque se necessário
          if (cartItem.product.track_inventory) {
            await cartItem.product.decrement('stock_quantity', {
              by: cartItem.quantity
            });
          }
        }

        orders.push(order);
      }

      // Limpar carrinho
      await CartItem.destroy({ where: { cart_id: cart.id } });
      await cart.update({ total_items: 0, total_amount: 0 });

      return res.status(201).json({
        message: "Orders created successfully",
        orders
      });
    } catch (err) {
      console.error('Create order error:', err);
      return res.status(400).json({ error: "Failed to create order" });
    }
  },

  // Listar pedidos do usuário
  async getUserOrders(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const offset = (page - 1) * limit;

      const whereClause = { customer_id: req.user.id };
      if (status) whereClause.status = status;

      const { count, rows: orders } = await Order.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: DesignerProfile,
            as: 'designer',
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'first_name', 'last_name', 'username']
              }
            ]
          },
          {
            model: OrderItem,
            as: 'items',
            include: [
              {
                model: Product,
                as: 'product',
                attributes: ['id', 'name', 'slug']
              }
            ]
          },
          {
            model: Address,
            as: 'shipping_address'
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      return res.json({
        orders,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (err) {
      console.error('Get user orders error:', err);
      return res.status(400).json({ error: "Failed to get orders" });
    }
  },

  // Listar pedidos do designer
  async getDesignerOrders(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const offset = (page - 1) * limit;

      // Verificar se usuário é designer
      const designerProfile = await DesignerProfile.findOne({
        where: { user_id: req.user.id }
      });

      if (!designerProfile) {
        return res.status(403).json({ error: "Only designers can access this endpoint" });
      }

      const whereClause = { designer_id: designerProfile.id };
      if (status) whereClause.status = status;

      const { count, rows: orders } = await Order.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: User,
            as: 'customer',
            attributes: ['id', 'first_name', 'last_name', 'username', 'email']
          },
          {
            model: OrderItem,
            as: 'items',
            include: [
              {
                model: Product,
                as: 'product',
                attributes: ['id', 'name', 'slug']
              }
            ]
          },
          {
            model: Address,
            as: 'shipping_address'
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']]
      });

      return res.json({
        orders,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (err) {
      console.error('Get designer orders error:', err);
      return res.status(400).json({ error: "Failed to get orders" });
    }
  },

  // Obter pedido específico
  async getOrder(req, res) {
    try {
      const order = await Order.findByPk(req.params.id, {
        include: [
          {
            model: User,
            as: 'customer',
            attributes: ['id', 'first_name', 'last_name', 'username', 'email']
          },
          {
            model: DesignerProfile,
            as: 'designer',
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'first_name', 'last_name', 'username']
              }
            ]
          },
          {
            model: OrderItem,
            as: 'items',
            include: [
              {
                model: Product,
                as: 'product'
              },
              {
                model: BodyMeasurements,
                as: 'custom_measurements',
                required: false
              }
            ]
          },
          {
            model: Address,
            as: 'shipping_address'
          },
          {
            model: Address,
            as: 'billing_address'
          }
        ]
      });

      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      // Verificar se usuário tem acesso ao pedido
      const designerProfile = await DesignerProfile.findOne({
        where: { user_id: req.user.id }
      });

      const hasAccess = 
        order.customer_id === req.user.id || 
        (designerProfile && order.designer_id === designerProfile.id) ||
        req.user.user_type === 'ADMIN';

      if (!hasAccess) {
        return res.status(403).json({ error: "Not authorized to view this order" });
      }

      return res.json(order);
    } catch (err) {
      console.error('Get order error:', err);
      return res.status(400).json({ error: "Failed to get order" });
    }
  },

  // Atualizar status do pedido (designer)
  async updateOrderStatus(req, res) {
    try {
      const { status, designer_notes } = req.body;

      const order = await Order.findByPk(req.params.id, {
        include: [
          {
            model: DesignerProfile,
            as: 'designer',
            include: [
              {
                model: User,
                as: 'user'
              }
            ]
          }
        ]
      });

      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      // Verificar se usuário é o designer do pedido
      if (order.designer.user.id !== req.user.id && req.user.user_type !== 'ADMIN') {
        return res.status(403).json({ error: "Not authorized to update this order" });
      }

      // Validar transições de status
      const validTransitions = {
        'PENDING_PAYMENT': ['PAYMENT_CONFIRMED', 'CANCELLED'],
        'PAYMENT_CONFIRMED': ['IN_PRODUCTION', 'CANCELLED'],
        'IN_PRODUCTION': ['READY_TO_SHIP', 'CANCELLED'],
        'READY_TO_SHIP': ['SHIPPED'],
        'SHIPPED': ['DELIVERED'],
        'DELIVERED': ['COMPLETED']
      };

      if (validTransitions[order.status] && !validTransitions[order.status].includes(status)) {
        return res.status(400).json({ 
          error: `Cannot change status from ${order.status} to ${status}` 
        });
      }

      const updateData = { status };
      if (designer_notes) updateData.designer_notes = designer_notes;

      // Definir datas específicas baseadas no status
      if (status === 'IN_PRODUCTION') {
        updateData.production_start_date = new Date();
      } else if (status === 'READY_TO_SHIP') {
        updateData.production_end_date = new Date();
      } else if (status === 'SHIPPED') {
        updateData.shipped_date = new Date();
      } else if (status === 'DELIVERED') {
        updateData.actual_delivery_date = new Date();
      } else if (status === 'CANCELLED') {
        updateData.cancelled_at = new Date();
        updateData.cancelled_by = 'DESIGNER';
      }

      await order.update(updateData);

      return res.json({
        message: "Order status updated successfully",
        order
      });
    } catch (err) {
      console.error('Update order status error:', err);
      return res.status(400).json({ error: "Failed to update order status" });
    }
  },

  // Cancelar pedido (cliente)
  async cancelOrder(req, res) {
    try {
      const { cancellation_reason } = req.body;

      const order = await Order.findByPk(req.params.id);

      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }

      // Verificar se usuário é o cliente do pedido
      if (order.customer_id !== req.user.id) {
        return res.status(403).json({ error: "Not authorized to cancel this order" });
      }

      // Verificar se pedido pode ser cancelado
      const cancellableStatuses = ['PENDING_PAYMENT', 'PAYMENT_CONFIRMED'];
      if (!cancellableStatuses.includes(order.status)) {
        return res.status(400).json({ 
          error: "Order cannot be cancelled at this stage" 
        });
      }

      await order.update({
        status: 'CANCELLED',
        cancelled_at: new Date(),
        cancelled_by: 'CUSTOMER',
        cancellation_reason
      });

      // Restaurar estoque se necessário
      const orderItems = await OrderItem.findAll({
        where: { order_id: order.id },
        include: [
          {
            model: Product,
            as: 'product'
          }
        ]
      });

      for (const item of orderItems) {
        if (item.product.track_inventory) {
          await item.product.increment('stock_quantity', {
            by: item.quantity
          });
        }
      }

      return res.json({
        message: "Order cancelled successfully",
        order
      });
    } catch (err) {
      console.error('Cancel order error:', err);
      return res.status(400).json({ error: "Failed to cancel order" });
    }
  }
};

module.exports = orderController; 