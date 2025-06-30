const { Cart, CartItem, Product, DesignerProfile, User } = require("../models");

const cartService = {
  async getCart(userId) {
    let cart = await Cart.findOne({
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
                  include: [
                    {
                      model: User,
                      as: "user",
                      attributes: ["id", "first_name", "last_name", "username"],
                    },
                  ],
                },
              ],
            },
          ],
          order: [["added_at", "DESC"]],
        },
      ],
    });
    if (!cart) {
      cart = await Cart.create({
        user_id: userId,
        total_items: 0,
        total_amount: 0,
      });
      cart.items = [];
    }
    return cart;
  },

  async addToCart(userId, data) {
    const {
      product_id,
      quantity = 1,
      selected_size,
      selected_color,
      selected_material,
      customization_details = {},
      custom_measurements_id,
      customer_notes,
    } = data;
    const product = await Product.findByPk(product_id);
    if (!product) throw new Error("Product not found");
    if (product.status !== "ACTIVE")
      throw new Error("Product is not available");
    if (product.track_inventory && product.stock_quantity < quantity)
      throw new Error("Insufficient stock");
    let cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) {
      cart = await Cart.create({
        user_id: userId,
        total_items: 0,
        total_amount: 0,
      });
    }
    const existingItem = await CartItem.findOne({
      where: {
        cart_id: cart.id,
        product_id,
        selected_size: selected_size || null,
        selected_color: selected_color || null,
        selected_material: selected_material || null,
      },
    });
    const unit_price = product.sale_price || product.price;
    const total_price = unit_price * quantity;
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      const newTotalPrice = unit_price * newQuantity;
      await existingItem.update({
        quantity: newQuantity,
        total_price: newTotalPrice,
        customization_details: {
          ...existingItem.customization_details,
          ...customization_details,
        },
        customer_notes: customer_notes || existingItem.customer_notes,
      });
    } else {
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
        customer_notes,
      });
    }
    await cartService.updateCartTotals(cart.id);
    return await Cart.findByPk(cart.id, {
      include: [
        {
          model: CartItem,
          as: "items",
          include: [{ model: Product, as: "product" }],
        },
      ],
    });
  },

  async updateCartItem(userId, itemId, data) {
    const { quantity, customer_notes } = data;
    const cartItem = await CartItem.findByPk(itemId, {
      include: [
        { model: Cart, as: "cart", where: { user_id: userId } },
        { model: Product, as: "product" },
      ],
    });
    if (!cartItem) throw new Error("Cart item not found");
    if (quantity > cartItem.quantity) {
      const additionalQuantity = quantity - cartItem.quantity;
      if (
        cartItem.product.track_inventory &&
        cartItem.product.stock_quantity < additionalQuantity
      ) {
        throw new Error("Insufficient stock");
      }
    }
    const total_price = cartItem.unit_price * quantity;
    await cartItem.update({
      quantity,
      total_price,
      customer_notes: customer_notes || cartItem.customer_notes,
    });
    await cartService.updateCartTotals(cartItem.cart.id);
    return cartItem;
  },

  async removeFromCart(userId, itemId) {
    const cartItem = await CartItem.findByPk(itemId, {
      include: [{ model: Cart, as: "cart", where: { user_id: userId } }],
    });
    if (!cartItem) throw new Error("Cart item not found");
    const cartId = cartItem.cart.id;
    await cartItem.destroy();
    await cartService.updateCartTotals(cartId);
    return;
  },

  async clearCart(userId) {
    const cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) throw new Error("Cart not found");
    await CartItem.destroy({ where: { cart_id: cart.id } });
    await cart.update({
      total_items: 0,
      total_amount: 0,
      last_activity: new Date(),
    });
    return;
  },

  async updateCartTotals(cartId) {
    const cartItems = await CartItem.findAll({ where: { cart_id: cartId } });
    const total_items = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const total_amount = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.total_price),
      0
    );
    await Cart.update(
      {
        total_items,
        total_amount: total_amount.toFixed(2),
        last_activity: new Date(),
      },
      { where: { id: cartId } }
    );
  },
};

module.exports = cartService;
