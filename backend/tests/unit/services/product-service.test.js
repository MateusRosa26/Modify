const productService = require("../../../src/services/product-service");
const {
  Product,
  Category,
  Brand,
  DesignerProfile,
  User,
  ProductImage,
  WishList,
} = require("../../../src/models");
const productFixtures = require("../../fixtures/product-fixtures");
const { Op } = require("sequelize");

// Mock dos models
jest.mock("../../../src/models");

describe("ProductService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createProduct", () => {
    it("should create a product successfully", async () => {
      // Arrange
      const userId = "designer-123";
      const productData = productFixtures.validProduct;
      const mockDesignerProfile = { id: "profile-123" };
      const mockCategory = { id: 1, name: "Clothing" };
      const mockProduct = {
        id: "product-123",
        ...productData,
        designer_id: mockDesignerProfile.id,
        is_featured: true,
        status: "ACTIVE",
        stock_quantity: 10,
        track_inventory: true,
      };

      DesignerProfile.findOne.mockResolvedValue(mockDesignerProfile);
      Category.findByPk.mockResolvedValue(mockCategory);
      Product.create.mockResolvedValue(mockProduct);

      // Act
      const result = await productService.createProduct(userId, productData);

      // Assert
      expect(DesignerProfile.findOne).toHaveBeenCalledWith({
        where: { user_id: userId },
      });
      expect(Category.findByPk).toHaveBeenCalledWith(productData.category_id);
      expect(Product.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...productData,
          designer_id: mockDesignerProfile.id,
          is_featured: true,
          status: "ACTIVE",
          stock_quantity: 10,
          track_inventory: true,
        })
      );
      expect(result).toEqual(mockProduct);
    });

    it("should throw error if user is not a designer", async () => {
      // Arrange
      const userId = "client-123";
      const productData = productFixtures.validProduct;

      DesignerProfile.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(
        productService.createProduct(userId, productData)
      ).rejects.toThrow("Only designers can create products");
    });

    it("should throw error if category not found", async () => {
      // Arrange
      const userId = "designer-123";
      const productData = productFixtures.validProduct;
      const mockDesignerProfile = { id: "profile-123" };

      DesignerProfile.findOne.mockResolvedValue(mockDesignerProfile);
      Category.findByPk.mockResolvedValue(null);

      // Act & Assert
      await expect(
        productService.createProduct(userId, productData)
      ).rejects.toThrow("Category not found");
    });
  });

  // Isolar o teste de brand not found
  describe("createProduct - brand not found", () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it("should throw error if brand not found when provided", async () => {
      // Arrange
      const userId = "designer-123";
      const productData = {
        ...productFixtures.validProduct,
        brand_id: 1,
        category_id: 1,
      };
      const mockDesignerProfile = { id: "profile-123" };
      const mockCategory = { id: 1, name: "Clothing" };
      DesignerProfile.findOne.mockResolvedValue(mockDesignerProfile);
      Category.findByPk.mockResolvedValue(mockCategory);
      Brand.findByPk.mockResolvedValue(null);
      // Act & Assert
      await expect(
        productService.createProduct(userId, productData)
      ).rejects.toThrow("Brand not found");
    });
  });

  describe("listProducts", () => {
    it("should list products with default parameters", async () => {
      // Arrange
      const query = {};
      const mockProducts = [
        { id: "product-1", name: "Product 1" },
        { id: "product-2", name: "Product 2" },
      ];
      const mockResult = {
        count: 2,
        rows: mockProducts,
      };

      Product.findAndCountAll.mockResolvedValue(mockResult);

      // Act
      const result = await productService.listProducts(query);

      // Assert
      expect(Product.findAndCountAll).toHaveBeenCalledWith({
        where: { status: "ACTIVE" },
        include: expect.arrayContaining([
          expect.objectContaining({ as: "category" }),
          expect.objectContaining({ as: "brand" }),
          expect.objectContaining({ as: "designer" }),
          expect.objectContaining({ as: "images" }),
        ]),
        limit: 20,
        offset: 0,
        order: [["created_at", "DESC"]],
        distinct: true,
      });
      expect(result).toEqual({ count: 2, products: mockProducts });
    });

    it("should list products with search parameters", async () => {
      // Arrange
      const query = productFixtures.searchQuery;
      const mockProducts = [{ id: "product-1", name: "Test Product" }];
      const mockResult = { count: 1, rows: mockProducts };

      Product.findAndCountAll.mockResolvedValue(mockResult);

      // Act
      const result = await productService.listProducts(query);

      // Assert
      expect(Product.findAndCountAll).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: "ACTIVE",
            category_id: 1,
            product_type: "READY_TO_WEAR",
            price: expect.any(Object),
          }),
          include: expect.any(Array),
          limit: 20,
          offset: 0,
          order: [["created_at", "DESC"]],
          distinct: true,
        })
      );
      expect(result).toEqual({ count: 1, products: mockProducts });
    });
  });

  describe("getProduct", () => {
    it("should get product by id successfully", async () => {
      // Arrange
      const productId = "product-123";
      const mockProduct = {
        id: productId,
        name: "Test Product",
        price: 99.99,
      };

      Product.findByPk.mockResolvedValue(mockProduct);

      // Act
      const result = await productService.getProduct(productId);

      // Assert
      expect(Product.findByPk).toHaveBeenCalledWith(productId, {
        include: expect.arrayContaining([
          expect.objectContaining({ as: "category" }),
          expect.objectContaining({ as: "brand" }),
          expect.objectContaining({ as: "designer" }),
          expect.objectContaining({ as: "images" }),
        ]),
      });
      expect(result).toEqual(mockProduct);
    });

    it("should throw error if product not found", async () => {
      // Arrange
      const productId = "nonexistent-123";
      Product.findByPk.mockResolvedValue(null);

      // Act & Assert
      await expect(productService.getProduct(productId)).rejects.toThrow(
        "Product not found"
      );
    });
  });

  describe("updateProduct", () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it("should update product successfully when user is designer", async () => {
      // Arrange
      const productId = "product-123";
      const userId = "designer-123";
      const updateData = productFixtures.updateProductData;
      Product.findByPk.mockResolvedValue({
        id: productId,
        designer: { user: { id: userId } },
        update: jest.fn().mockResolvedValue(true),
        category_id: 1,
        brand_id: 1,
      });
      User.findByPk.mockResolvedValue({ user_type: "DESIGNER" });
      // Act
      const result = await productService.updateProduct(
        productId,
        userId,
        updateData
      );
      // Assert
      expect(Product.findByPk).toHaveBeenCalledWith(productId, {
        include: expect.arrayContaining([
          expect.objectContaining({ as: "designer" }),
        ]),
      });
      expect(result.update).toHaveBeenCalledWith(updateData);
      expect(result).toEqual(expect.objectContaining({ id: productId }));
    });
    it("should update product successfully when user is admin", async () => {
      // Arrange
      const productId = "product-123";
      const userId = "admin-123";
      const updateData = productFixtures.updateProductData;
      Product.findByPk.mockResolvedValue({
        id: productId,
        designer: { user: { id: "designer-123" } },
        update: jest.fn().mockResolvedValue(true),
        category_id: 1,
        brand_id: 1,
      });
      User.findByPk.mockResolvedValue({ user_type: "ADMIN" });
      // Act
      const result = await productService.updateProduct(
        productId,
        userId,
        updateData
      );
      // Assert
      expect(result.update).toHaveBeenCalledWith(updateData);
      expect(result).toEqual(expect.objectContaining({ id: productId }));
    });
    it("should throw error if product not found", async () => {
      // Arrange
      const productId = "nonexistent-123";
      const userId = "designer-123";
      const updateData = productFixtures.updateProductData;
      Product.findByPk.mockResolvedValue(null);
      // Act & Assert
      await expect(
        productService.updateProduct(productId, userId, updateData)
      ).rejects.toThrow("Product not found");
    });
    it("should throw error if user is not authorized", async () => {
      // Arrange
      const productId = "product-123";
      const userId = "unauthorized-123";
      const updateData = productFixtures.updateProductData;
      Product.findByPk.mockResolvedValue({
        id: productId,
        designer: { user: { id: "designer-123" } },
        update: jest.fn(),
        category_id: 1,
        brand_id: 1,
      });
      User.findByPk.mockResolvedValue({ user_type: "CLIENT" });
      // Act & Assert
      await expect(
        productService.updateProduct(productId, userId, updateData)
      ).rejects.toThrow("Not authorized to update this product");
    });
  });

  describe("deleteProduct", () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it("should delete product successfully when user is designer", async () => {
      // Arrange
      const productId = "product-123";
      const userId = "designer-123";
      Product.findByPk.mockResolvedValue({
        id: productId,
        designer: { user: { id: userId } },
        destroy: jest.fn().mockResolvedValue(true),
        category_id: 1,
        brand_id: 1,
      });
      User.findByPk.mockResolvedValue({ user_type: "DESIGNER" });
      // Act
      const result = await productService.deleteProduct(productId, userId);
      // Assert
      expect(result.destroy).toHaveBeenCalled();
      expect(result).toEqual({ message: "Product deleted successfully" });
    });
    it("should throw error if user is not authorized", async () => {
      // Arrange
      const productId = "product-123";
      const userId = "unauthorized-123";
      Product.findByPk.mockResolvedValue({
        id: productId,
        designer: { user: { id: "designer-123" } },
        destroy: jest.fn(),
        category_id: 1,
        brand_id: 1,
      });
      User.findByPk.mockResolvedValue({ user_type: "CLIENT" });
      // Act & Assert
      await expect(
        productService.deleteProduct(productId, userId)
      ).rejects.toThrow("Not authorized to delete this product");
    });
    it("should throw error if product not found", async () => {
      // Arrange
      const productId = "nonexistent-123";
      const userId = "designer-123";
      Product.findByPk.mockResolvedValue(null);
      // Act & Assert
      await expect(
        productService.deleteProduct(productId, userId)
      ).rejects.toThrow("Product not found");
    });
  });

  describe("addToWishlist", () => {
    it("should add product to wishlist successfully", async () => {
      // Arrange
      const userId = "user-123";
      const productId = "product-123";
      const wishlistData = {
        notes: "I want this!",
        priority: 1,
      };
      const mockProduct = {
        id: productId,
        name: "Test Product",
        increment: jest.fn().mockResolvedValue(true),
      };
      const mockWishlistItem = {
        id: "wishlist-123",
        user_id: userId,
        product_id: productId,
        ...wishlistData,
      };

      Product.findByPk.mockResolvedValue(mockProduct);
      WishList.findOne.mockResolvedValue(null);
      WishList.create.mockResolvedValue(mockWishlistItem);

      // Act
      const result = await productService.addToWishlist(
        userId,
        productId,
        wishlistData
      );

      // Assert
      expect(Product.findByPk).toHaveBeenCalledWith(productId);
      expect(WishList.findOne).toHaveBeenCalledWith({
        where: { user_id: userId, product_id: productId },
      });
      expect(WishList.create).toHaveBeenCalledWith({
        user_id: userId,
        product_id: productId,
        ...wishlistData,
      });
      expect(mockProduct.increment).toHaveBeenCalledWith("favorites_count");
      expect(result).toEqual(mockWishlistItem);
    });

    it("should throw error if product not found", async () => {
      // Arrange
      const userId = "user-123";
      const productId = "nonexistent-123";
      const wishlistData = { notes: "I want this!" };

      Product.findByPk.mockResolvedValue(null);

      // Act & Assert
      await expect(
        productService.addToWishlist(userId, productId, wishlistData)
      ).rejects.toThrow("Product not found");
    });

    it("should throw error if product already in wishlist", async () => {
      // Arrange
      const userId = "user-123";
      const productId = "product-123";
      const wishlistData = { notes: "I want this!" };
      const mockProduct = { id: productId, name: "Test Product" };
      const existingWishlist = { id: "existing-123" };

      Product.findByPk.mockResolvedValue(mockProduct);
      WishList.findOne.mockResolvedValue(existingWishlist);

      // Act & Assert
      await expect(
        productService.addToWishlist(userId, productId, wishlistData)
      ).rejects.toThrow("Product already in wishlist");
    });
  });

  describe("getFeaturedProducts", () => {
    it("should get featured products successfully", async () => {
      // Arrange
      const limit = 5;
      const mockProducts = [
        { id: "product-1", name: "Featured Product 1", is_featured: true },
        { id: "product-2", name: "Featured Product 2", is_featured: true },
      ];

      Product.findAll.mockResolvedValue(mockProducts);

      // Act
      const result = await productService.getFeaturedProducts(limit);

      // Assert
      expect(Product.findAll).toHaveBeenCalledWith({
        where: {
          status: "ACTIVE",
          is_featured: true,
        },
        include: expect.arrayContaining([
          expect.objectContaining({ as: "category" }),
          expect.objectContaining({ as: "designer" }),
          expect.objectContaining({ as: "images" }),
        ]),
        limit: 5,
        order: [["created_at", "DESC"]],
      });
      expect(result).toEqual(mockProducts);
    });
  });
});
