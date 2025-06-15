const { 
  Product, 
  Category, 
  Brand, 
  Material,
  ProductImage,
  ProductVariation,
  ProductTag,
  ProductReview,
  DesignerProfile,
  User,
  WishList
} = require("../models");
const { Op } = require("sequelize");

const productController = {
  // Criar produto
  async createProduct(req, res) {
    try {
      const {
        name,
        description,
        short_description,
        category_id,
        brand_id,
        product_type = 'READY_TO_WEAR',
        condition = 'NEW',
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
        status = 'DRAFT'
      } = req.body;

      // Verificar se o usuário é designer
      const designerProfile = await DesignerProfile.findOne({
        where: { user_id: req.user.id }
      });

      if (!designerProfile) {
        return res.status(403).json({ error: "Only designers can create products" });
      }

      // Verificar se categoria existe
      const category = await Category.findByPk(category_id);
      if (!category) {
        return res.status(400).json({ error: "Category not found" });
      }

      // Verificar marca se fornecida
      if (brand_id) {
        const brand = await Brand.findByPk(brand_id);
        if (!brand) {
          return res.status(400).json({ error: "Brand not found" });
        }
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
        status
      });

      return res.status(201).json({
        message: "Product created successfully",
        product
      });
    } catch (err) {
      console.error('Create product error:', err);
      return res.status(400).json({ error: "Failed to create product" });
    }
  },

  // Listar produtos
  async listProducts(req, res) {
    try {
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
        status = 'ACTIVE',
        search,
        sort_by = 'created_at',
        sort_order = 'DESC'
      } = req.query;

      const offset = (page - 1) * limit;
      const whereClause = { status };

      // Filtros
      if (category_id) whereClause.category_id = category_id;
      if (designer_id) whereClause.designer_id = designer_id;
      if (product_type) whereClause.product_type = product_type;
      if (condition) whereClause.condition = condition;
      if (is_upcycled !== undefined) whereClause.is_upcycled = is_upcycled === 'true';

      // Filtro de preço
      if (min_price || max_price) {
        whereClause.price = {};
        if (min_price) whereClause.price[Op.gte] = parseFloat(min_price);
        if (max_price) whereClause.price[Op.lte] = parseFloat(max_price);
      }

      // Busca por texto
      if (search) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
          { short_description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows: products } = await Product.findAndCountAll({
        where: whereClause,
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name', 'slug']
          },
          {
            model: Brand,
            as: 'brand',
            attributes: ['id', 'name', 'slug'],
            required: false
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
            model: ProductImage,
            as: 'images',
            where: { is_primary: true },
            required: false,
            limit: 1
          }
        ],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sort_by, sort_order.toUpperCase()]],
        distinct: true
      });

      return res.json({
        products,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(count / limit)
        }
      });
    } catch (err) {
      console.error('List products error:', err);
      return res.status(400).json({ error: "Failed to list products" });
    }
  },

  // Obter produto específico
  async getProduct(req, res) {
    try {
      const product = await Product.findByPk(req.params.id, {
        include: [
          {
            model: Category,
            as: 'category'
          },
          {
            model: Brand,
            as: 'brand',
            required: false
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
            model: ProductImage,
            as: 'images',
            order: [['order', 'ASC']]
          },
          {
            model: ProductVariation,
            as: 'variations',
            order: [['variation_type', 'ASC'], ['sort_order', 'ASC']]
          },
          {
            model: ProductTag,
            as: 'tags',
            through: { attributes: [] }
          },
          {
            model: Material,
            as: 'materials',
            through: { 
              attributes: ['percentage', 'is_primary'],
              as: 'product_material'
            }
          },
          {
            model: ProductReview,
            as: 'reviews',
            where: { is_approved: true },
            required: false,
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['id', 'first_name', 'last_name']
              }
            ],
            order: [['created_at', 'DESC']],
            limit: 5
          }
        ]
      });

      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Incrementar contador de visualizações
      await product.increment('views_count');

      return res.json(product);
    } catch (err) {
      console.error('Get product error:', err);
      return res.status(400).json({ error: "Failed to get product" });
    }
  },

  // Atualizar produto
  async updateProduct(req, res) {
    try {
      const product = await Product.findByPk(req.params.id, {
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

      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Verificar se o usuário é o designer do produto ou admin
      if (product.designer.user.id !== req.user.id && req.user.user_type !== 'ADMIN') {
        return res.status(403).json({ error: "Not authorized to update this product" });
      }

      const updateData = req.body;
      
      // Remover campos que não devem ser atualizados diretamente
      delete updateData.id;
      delete updateData.designer_id;
      delete updateData.views_count;
      delete updateData.sales_count;
      delete updateData.favorites_count;

      await product.update(updateData);

      return res.json({
        message: "Product updated successfully",
        product
      });
    } catch (err) {
      console.error('Update product error:', err);
      return res.status(400).json({ error: "Failed to update product" });
    }
  },

  // Deletar produto
  async deleteProduct(req, res) {
    try {
      const product = await Product.findByPk(req.params.id, {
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

      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Verificar se o usuário é o designer do produto ou admin
      if (product.designer.user.id !== req.user.id && req.user.user_type !== 'ADMIN') {
        return res.status(403).json({ error: "Not authorized to delete this product" });
      }

      await product.destroy();

      return res.json({ message: "Product deleted successfully" });
    } catch (err) {
      console.error('Delete product error:', err);
      return res.status(400).json({ error: "Failed to delete product" });
    }
  },

  // Adicionar produto à wishlist
  async addToWishlist(req, res) {
    try {
      const { product_id } = req.params;
      const { notes, priority = 1, size_preference, color_preference } = req.body;

      const product = await Product.findByPk(product_id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Verificar se já está na wishlist
      const existingWishlist = await WishList.findOne({
        where: { user_id: req.user.id, product_id }
      });

      if (existingWishlist) {
        return res.status(400).json({ error: "Product already in wishlist" });
      }

      const wishlistItem = await WishList.create({
        user_id: req.user.id,
        product_id,
        notes,
        priority,
        size_preference,
        color_preference
      });

      // Incrementar contador de favoritos
      await product.increment('favorites_count');

      return res.status(201).json({
        message: "Product added to wishlist",
        wishlist_item: wishlistItem
      });
    } catch (err) {
      console.error('Add to wishlist error:', err);
      return res.status(400).json({ error: "Failed to add to wishlist" });
    }
  },

  // Remover da wishlist
  async removeFromWishlist(req, res) {
    try {
      const { product_id } = req.params;

      const wishlistItem = await WishList.findOne({
        where: { user_id: req.user.id, product_id }
      });

      if (!wishlistItem) {
        return res.status(404).json({ error: "Product not in wishlist" });
      }

      await wishlistItem.destroy();

      // Decrementar contador de favoritos
      const product = await Product.findByPk(product_id);
      if (product && product.favorites_count > 0) {
        await product.decrement('favorites_count');
      }

      return res.json({ message: "Product removed from wishlist" });
    } catch (err) {
      console.error('Remove from wishlist error:', err);
      return res.status(400).json({ error: "Failed to remove from wishlist" });
    }
  },

  // Obter produtos em destaque
  async getFeaturedProducts(req, res) {
    try {
      const { limit = 10 } = req.query;

      const products = await Product.findAll({
        where: { 
          status: 'ACTIVE',
          is_featured: true 
        },
        include: [
          {
            model: Category,
            as: 'category',
            attributes: ['id', 'name', 'slug']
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
            model: ProductImage,
            as: 'images',
            where: { is_primary: true },
            required: false,
            limit: 1
          }
        ],
        limit: parseInt(limit),
        order: [['created_at', 'DESC']]
      });

      return res.json(products);
    } catch (err) {
      console.error('Get featured products error:', err);
      return res.status(400).json({ error: "Failed to get featured products" });
    }
  }
};

module.exports = productController;
