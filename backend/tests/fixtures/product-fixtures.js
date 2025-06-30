const productFixtures = {
  validProduct: {
    name: "Test Product",
    description: "A test product for testing purposes",
    short_description: "Test product",
    price: 99.99,
    sale_price: 79.99,
    product_type: "READY_TO_WEAR",
    condition: "NEW",
    allows_customization: false,
    is_upcycled: false,
    is_made_to_measure: false,
    stock_quantity: 10,
    track_inventory: true,
    production_time: 7,
    shipping_time: 3,
    shipping_cost: 15.0,
    status: "ACTIVE",
    is_featured: true,
  },

  customProduct: {
    name: "Custom Design Product",
    description: "A custom design product",
    short_description: "Custom product",
    price: 199.99,
    product_type: "CUSTOM_DESIGN",
    condition: "NEW",
    allows_customization: true,
    customization_options: {
      colors: ["red", "blue", "green"],
      sizes: ["S", "M", "L", "XL"],
      materials: ["cotton", "polyester"],
    },
    is_upcycled: false,
    is_made_to_measure: true,
    stock_quantity: 0,
    track_inventory: false,
    production_time: 14,
    shipping_time: 5,
    shipping_cost: 20.0,
    status: "ACTIVE",
  },

  upcycledProduct: {
    name: "Upcycled Product",
    description: "An upcycled product",
    short_description: "Upcycled product",
    price: 149.99,
    product_type: "READY_TO_WEAR",
    condition: "GOOD",
    allows_customization: false,
    is_upcycled: true,
    original_item_description: "Made from recycled materials",
    upcycling_story: "This product was created from recycled fabrics",
    is_made_to_measure: false,
    stock_quantity: 5,
    track_inventory: true,
    production_time: 10,
    shipping_time: 4,
    shipping_cost: 18.0,
    status: "ACTIVE",
  },

  invalidProduct: {
    name: "", // nome vazio
    price: -10, // preço negativo
    stock_quantity: -5, // estoque negativo
  },

  searchQuery: {
    search: "test",
    category_id: 1,
    min_price: 50,
    max_price: 200,
    product_type: "READY_TO_WEAR",
    status: "ACTIVE",
  },

  updateProductData: {
    name: "Updated Product Name",
    price: 129.99,
    description: "Updated description",
    stock_quantity: 15,
  },
};

module.exports = productFixtures;
