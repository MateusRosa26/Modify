const express = require("express");
const router = express.Router();

// Importar todas as rotas
const userRoutes = require("./user-routes");
const productRoutes = require("./product-routes");
const orderRoutes = require("./order-routes");
const cartRoutes = require("./cart-routes");

// Rotas antigas (manter por compatibilidade temporária)
const companyRoutes = require("./company-routes");
const serviceRoutes = require("./service-routes");
const budgetRoutes = require("./budget-routes");
const saleRoutes = require("./sale-routes");

// Rotas principais do Modify
router.use("/auth", userRoutes); // Rotas de autenticação (register, login)
router.use("/users", userRoutes);
router.use("/products", productRoutes);
router.use("/orders", orderRoutes);
router.use("/cart", cartRoutes);

// Rotas antigas (deprecadas - serão removidas após migração)
router.use("/companies", companyRoutes);
router.use("/services", serviceRoutes);
router.use("/budgets", budgetRoutes);
router.use("/sales", saleRoutes);

// Rota de informações da API
router.get("/", (req, res) => {
  res.json({
    message: "Modify API - Fashion Marketplace Platform",
    version: "2.0.0",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      products: "/api/products",
      orders: "/api/orders",
      cart: "/api/cart"
    },
    documentation: "https://docs.modify.com/api",
    status: "active"
  });
});

module.exports = router;
