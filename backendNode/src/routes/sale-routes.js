const express = require("express");
const router = express.Router();
const saleController = require("../controllers/sale-controller");
const { auth, adminAuth } = require("../middlewares/auth");

// Todas as rotas requerem autenticação
router.use(auth);

// Rotas básicas
router.get("/", saleController.listSales);
router.get("/:id", saleController.getSale);

// Rotas que requerem autenticação de admin
router.post("/", adminAuth, saleController.createSale);
router.put("/:id", adminAuth, saleController.updateSale);
router.delete("/:id", adminAuth, saleController.deleteSale);

module.exports = router;
