const { Cart, CartItem, Product, DesignerProfile, User } = require("../models");

const cartController = {
  // Obter carrinho do usuário
  async getCart(req, res) {
    try {
      let cart = await Cart.findOne({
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
                    as: 'designer',
                    include: [
                      {
                        model: User,
                        as: 'user',
                        attributes: ['id', 'first_name', 'last_name', 'username']
                      }
                    ]
                  }
                ]
              }
            ],
            order: [['added_at', 'DESC']]
          }
        ]
      });

      // Criar carrinho se não existir
      if (!cart) {
        cart = await Cart.create({
          user_id: req.user.id,
          total_items: 0,
          total_amount: 0
        });
        cart.items = [];
      }

      return res.json(cart);
    } catch (err) {
      console.error('Get cart error:', err);
      return res.status(400).json({ error: "Failed to get cart" });
    }
  },

  // Adicionar item ao carrinho
  async addToCart(req, res) {
    try {
      const {
        product_id,
        quantity = 1,
        selected_size,
        selected_color,
        selected_material,
        customization_details = {},
        custom_measurements_id,
        customer_notes
      } = req.body;

      // Verificar se produto existe e está disponível
      const product = await Product.findByPk(product_id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      if (product.status !== 'ACTIVE') {
        return res.status(400).json({ error: "Product is not available" });
      }

      // Verificar estoque
      if (product.track_inventory && product.stock_quantity < quantity) {
        return res.status(400).json({ error: "Insufficient stock" });
      }

      // Obter ou criar carrinho
      let cart = await Cart.findOne({
        where: { user_id: req.user.id }
      });

      if (!cart) {
        cart = await Cart.create({
          user_id: req.user.id,
          total_items: 0,
          total_amount: 0
        });
      }

      // Verificar se item já existe no carrinho
      const existingItem = await CartItem.findOne({
        where: {
          cart_id: cart.id,
          product_id,
          selected_size: selected_size || null,
          selected_color: selected_color || null,
          selected_material: selected_material || null
        }
      });

      const unit_price = product.sale_price || product.price;
      const total_price = unit_price * quantity;

      if (existingItem) {
        // Atualizar quantidade do item existente
        const newQuantity = existingItem.quantity + quantity;
        const newTotalPrice = unit_price * newQuantity;

        await existingItem.update({
          quantity: newQuantity,
          total_price: newTotalPrice,
          customization_details: {
            ...existingItem.customization_details,
            ...customization_details
          },
          customer_notes: customer_notes || existingItem.customer_notes
        });
      } else {
        // Criar novo item no carrinho
        await CartItem.create({
          cart_id: cart.id,
          product_id,
          quantity,
          unit_price,
          total_price,
          selected_size,
          selected_color,
          selected_material,
          customization_details,
          custom_measurements_id,
          customer_notes
        });
      }

      // Atualizar totais do carrinho
      await this.updateCartTotals(cart.id);

      // Retornar carrinho atualizado
      const updatedCart = await Cart.findByPk(cart.id, {
        include: [
          {
            model: CartItem,
            as: 'items',
            include: [
              {
                model: Product,
                as: 'product'
              }
            ]
          }
        ]
      });

      return res.status(201).json({
        message: "Item added to cart successfully",
        cart: updatedCart
      });
    } catch (err) {
      console.error('Add to cart error:', err);
      return res.status(400).json({ error: "Failed to add item to cart" });
    }
  },

  // Atualizar item do carrinho
  async updateCartItem(req, res) {
    try {
      const { item_id } = req.params;
      const { quantity, customer_notes } = req.body;

      const cartItem = await CartItem.findByPk(item_id, {
        include: [
          {
            model: Cart,
            as: 'cart',
            where: { user_id: req.user.id }
          },
          {
            model: Product,
            as: 'product'
          }
        ]
      });

      if (!cartItem) {
        return res.status(404).json({ error: "Cart item not found" });
      }

      // Verificar estoque se aumentando quantidade
      if (quantity > cartItem.quantity) {
        const additionalQuantity = quantity - cartItem.quantity;
        if (cartItem.product.track_inventory && 
            cartItem.product.stock_quantity < additionalQuantity) {
          return res.status(400).json({ error: "Insufficient stock" });
        }
      }

      const total_price = cartItem.unit_price * quantity;

      await cartItem.update({
        quantity,
        total_price,
        customer_notes: customer_notes || cartItem.customer_notes
      });

      // Atualizar totais do carrinho
      await this.updateCartTotals(cartItem.cart.id);

      return res.json({
        message: "Cart item updated successfully",
        item: cartItem
      });
    } catch (err) {
      console.error('Update cart item error:', err);
      return res.status(400).json({ error: "Failed to update cart item" });
    }
  },

  // Remover item do carrinho
  async removeFromCart(req, res) {
    try {
      const { item_id } = req.params;

      const cartItem = await CartItem.findByPk(item_id, {
        include: [
          {
            model: Cart,
            as: 'cart',
            where: { user_id: req.user.id }
          }
        ]
      });

      if (!cartItem) {
        return res.status(404).json({ error: "Cart item not found" });
      }

      const cartId = cartItem.cart.id;
      await cartItem.destroy();

      // Atualizar totais do carrinho
      await this.updateCartTotals(cartId);

      return res.json({ message: "Item removed from cart successfully" });
    } catch (err) {
      console.error('Remove from cart error:', err);
      return res.status(400).json({ error: "Failed to remove item from cart" });
    }
  },

  // Limpar carrinho
  async clearCart(req, res) {
    try {
      const cart = await Cart.findOne({
        where: { user_id: req.user.id }
      });

      if (!cart) {
        return res.status(404).json({ error: "Cart not found" });
      }

      await CartItem.destroy({
        where: { cart_id: cart.id }
      });

      await cart.update({
        total_items: 0,
        total_amount: 0,
        last_activity: new Date()
      });

      return res.json({ message: "Cart cleared successfully" });
    } catch (err) {
      console.error('Clear cart error:', err);
      return res.status(400).json({ error: "Failed to clear cart" });
    }
  },

  // Método auxiliar para atualizar totais do carrinho
  async updateCartTotals(cartId) {
    try {
      const cartItems = await CartItem.findAll({
        where: { cart_id: cartId }
      });

      const total_items = cartItems.reduce((sum, item) => sum + item.quantity, 0);
      const total_amount = cartItems.reduce((sum, item) => sum + parseFloat(item.total_price), 0);

      await Cart.update(
        { 
          total_items, 
          total_amount: total_amount.toFixed(2),
          last_activity: new Date()
        },
        { where: { id: cartId } }
      );
    } catch (err) {
      console.error('Update cart totals error:', err);
    }
  }
};

module.exports = cartController; 