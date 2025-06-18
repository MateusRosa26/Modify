const { Router } = require("express");
const { auth } = require("../middlewares/auth");
const cartController = require("../controllers/cart-controller");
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
const addToCartValidation = [
  body('product_id').isUUID().withMessage('Valid product ID is required'),
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

const updateCartItemValidation = [
  body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
];

// Todas as rotas requerem autenticação
router.use(auth);

// Obter carrinho
router.get("/", cartController.getCart);

// Adicionar item ao carrinho
router.post("/items", addToCartValidation, handleValidationErrors, cartController.addToCart);

// Atualizar item do carrinho
router.put("/items/:item_id", updateCartItemValidation, handleValidationErrors, cartController.updateCartItem);

// Remover item do carrinho
router.delete("/items/:item_id", cartController.removeFromCart);

// Limpar carrinho
router.delete("/", cartController.clearCart);

module.exports = router; 