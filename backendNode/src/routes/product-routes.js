const { Router } = require("express");
const { auth, adminAuth } = require("../middlewares/auth");
const productController = require("../controllers/product-controller");
const { body, validationResult } = require("express-validator");

const router = Router();

// Middleware para validação de erros
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: "Validation failed", 
      details: errors.array() 
    });
  }
  next();
};

// Validações
const productValidation = [
  body('name').notEmpty().withMessage('Product name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category_id').isUUID().withMessage('Valid category ID is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('product_type').optional().isIn([
    'READY_TO_WEAR', 'MADE_TO_ORDER', 'CUSTOM_DESIGN', 'UPCYCLING', 'VINTAGE', 'PATTERN'
  ]).withMessage('Invalid product type'),
  body('condition').optional().isIn([
    'NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'VINTAGE'
  ]).withMessage('Invalid condition')
];

// Rotas públicas
router.get("/", productController.listProducts);
router.get("/featured", productController.getFeaturedProducts);
router.get("/:id", productController.getProduct);

// Rotas protegidas (requer autenticação)
router.use(auth);

// Wishlist
router.post("/:product_id/wishlist", productController.addToWishlist);
router.delete("/:product_id/wishlist", productController.removeFromWishlist);

// Criação e gerenciamento de produtos (apenas designers)
router.post("/", productValidation, handleValidationErrors, productController.createProduct);
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);

module.exports = router;
