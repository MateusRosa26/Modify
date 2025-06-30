const {
  Product,
  Category,
  Brand,
  DesignerProfile,
  User,
  ProductImage,
  Op,
  WishList,
} = require("../models");

const productService = {
  async createProduct(userId, data) {
    const {
      name,
      description,
      short_description,
      category_id,
      brand_id,
      product_type = "READY_TO_WEAR",
      condition = "NEW",
      price,
      sale_price,
      allows_customization = false,
      customization_options = {},
      is_upcycled = false,
      original_item_description,
      upcycling_story,
      is_made_to_measure = false,
      standard_sizes_available = [],
      size_chart = {},
      stock_quantity = 0,
      track_inventory = true,
      production_time = 7,
      shipping_time = 3,
      shipping_cost = 0,
      meta_title,
      meta_description,
      keywords = [],
      status = "DRAFT",
    } = data;
    const designerProfile = await DesignerProfile.findOne({
      where: { user_id: userId },
    });
    if (!designerProfile) throw new Error("Only designers can create products");
    const category = await Category.findByPk(category_id);
    if (!category) throw new Error("Category not found");
    if (brand_id) {
      const brand = await Brand.findByPk(brand_id);
      if (!brand) throw new Error("Brand not found");
    }
    const product = await Product.create({
      name,
      description,
      short_description,
      designer_id: designerProfile.id,
      category_id,
      brand_id,
      product_type,
      condition,
      price,
      sale_price,
      allows_customization,
      customization_options,
      is_upcycled,
      original_item_description,
      upcycling_story,
      is_made_to_measure,
      standard_sizes_available,
      size_chart,
      stock_quantity,
      track_inventory,
      production_time,
      shipping_time,
      shipping_cost,
      meta_title,
      meta_description,
      keywords,
      status: "ACTIVE",
      is_featured: true,
    });
    return product;
  },

  async listProducts(query) {
    const {
      page = 1,
      limit = 20,
      category_id,
      designer_id,
      product_type,
      condition,
      min_price,
      max_price,
      is_upcycled,
      status = "ACTIVE",
      search,
      sort_by = "created_at",
      sort_order = "DESC",
    } = query;
    const offset = (page - 1) * limit;
    const whereClause = { status };
    if (category_id) whereClause.category_id = category_id;
    if (designer_id) whereClause.designer_id = designer_id;
    if (product_type) whereClause.product_type = product_type;
    if (condition) whereClause.condition = condition;
    if (is_upcycled !== undefined)
      whereClause.is_upcycled = is_upcycled === "true";
    if (min_price || max_price) {
      whereClause.price = {};
      if (min_price) whereClause.price[Op.gte] = parseFloat(min_price);
      if (max_price) whereClause.price[Op.lte] = parseFloat(max_price);
    }
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
        { short_description: { [Op.iLike]: `%${search}%` } },
      ];
    }
    const { count, rows: products } = await Product.findAndCountAll({
      where: whereClause,
      include: [
        { model: Category, as: "category", attributes: ["id", "name", "slug"] },
        {
          model: Brand,
          as: "brand",
          attributes: ["id", "name", "slug"],
          required: false,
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
          model: ProductImage,
          as: "images",
          where: { is_primary: true },
          required: false,
          limit: 1,
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [[sort_by, sort_order.toUpperCase()]],
      distinct: true,
    });
    return { count, products };
  },

  async getProduct(id) {
    const product = await Product.findByPk(id, {
      include: [
        { model: Category, as: "category", attributes: ["id", "name", "slug"] },
        {
          model: Brand,
          as: "brand",
          attributes: ["id", "name", "slug"],
          required: false,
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
        { model: ProductImage, as: "images" },
      ],
    });
    if (!product) throw new Error("Product not found");
    return product;
  },

  async updateProduct(productId, userId, updateData) {
    const product = await Product.findByPk(productId, {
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

    if (!product) {
      throw new Error("Product not found");
    }

    // Verificar se o usuário é o designer do produto ou admin
    if (
      product.designer.user.id !== userId &&
      !(await this.isUserAdmin(userId))
    ) {
      throw new Error("Not authorized to update this product");
    }

    // Remover campos que não devem ser atualizados diretamente
    delete updateData.id;
    delete updateData.designer_id;
    delete updateData.views_count;
    delete updateData.sales_count;
    delete updateData.favorites_count;

    await product.update(updateData);
    return product;
  },

  async deleteProduct(productId, userId) {
    const product = await Product.findByPk(productId, {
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

    if (!product) {
      throw new Error("Product not found");
    }

    // Verificar se o usuário é o designer do produto ou admin
    if (
      product.designer.user.id !== userId &&
      !(await this.isUserAdmin(userId))
    ) {
      throw new Error("Not authorized to delete this product");
    }

    await product.destroy();
    return { message: "Product deleted successfully" };
  },

  async addToWishlist(userId, productId, wishlistData) {
    const {
      notes,
      priority = 1,
      size_preference,
      color_preference,
    } = wishlistData;

    const product = await Product.findByPk(productId);
    if (!product) {
      throw new Error("Product not found");
    }

    // Verificar se já está na wishlist
    const existingWishlist = await WishList.findOne({
      where: { user_id: userId, product_id: productId },
    });

    if (existingWishlist) {
      throw new Error("Product already in wishlist");
    }

    const wishlistItem = await WishList.create({
      user_id: userId,
      product_id: productId,
      notes,
      priority,
      size_preference,
      color_preference,
    });

    // Incrementar contador de favoritos
    await product.increment("favorites_count");

    return wishlistItem;
  },

  async removeFromWishlist(userId, productId) {
    const wishlistItem = await WishList.findOne({
      where: { user_id: userId, product_id: productId },
    });

    if (!wishlistItem) {
      throw new Error("Product not in wishlist");
    }

    await wishlistItem.destroy();

    // Decrementar contador de favoritos
    const product = await Product.findByPk(productId);
    if (product && product.favorites_count > 0) {
      await product.decrement("favorites_count");
    }

    return { message: "Product removed from wishlist" };
  },

  async getFeaturedProducts(limit = 10) {
    const products = await Product.findAll({
      where: {
        status: "ACTIVE",
        is_featured: true,
      },
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name", "slug"],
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
          model: ProductImage,
          as: "images",
          where: { is_primary: true },
          required: false,
          limit: 1,
        },
      ],
      limit: parseInt(limit),
      order: [["created_at", "DESC"]],
    });

    return products;
  },

  async isUserAdmin(userId) {
    const user = await User.findByPk(userId);
    return user && user.user_type === "ADMIN";
  },
};

module.exports = productService;
