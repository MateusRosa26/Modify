const express = require("express");
const router = express.Router();
const authRoutes = require("./auth-routes");
const companyRoutes = require("./company-routes");
const productRoutes = require("./product-routes");
const serviceRoutes = require("./service-routes");
const budgetRoutes = require("./budget-routes");
const saleRoutes = require("./sale-routes");

router.use("/auth", authRoutes);
router.use("/companies", companyRoutes);
router.use("/products", productRoutes);
router.use("/services", serviceRoutes);
router.use("/budgets", budgetRoutes);
router.use("/sales", saleRoutes);

module.exports = router;
