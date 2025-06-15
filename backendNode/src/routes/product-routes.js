const { Router } = require("express");
const { auth, adminAuth } = require("../middlewares/auth");
const productController = require("../controllers/product-controller");

const router = Router();

// Todas as rotas de product requerem autenticação
router.use(auth);

// Rotas básicas
router.get("/", productController.listProducts);
router.get("/:id", productController.getProduct);

// Rotas que requerem admin
router.use(adminAuth);
router.post("/", productController.createProduct);
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

module.exports = router;
