const express = require("express");
const router = express.Router();
const budgetController = require("../controllers/budget-controller");
const { auth, adminAuth } = require("../middlewares/auth");

// Todas as rotas requerem autenticação
router.use(auth);

// Rotas básicas
router.get("/", budgetController.listBudgets);
router.get("/:id", budgetController.getBudget);

// Rotas que requerem autenticação de admin
router.post("/", adminAuth, budgetController.createBudget);
router.put("/:id", adminAuth, budgetController.updateBudget);
router.delete("/:id", adminAuth, budgetController.deleteBudget);

module.exports = router;
