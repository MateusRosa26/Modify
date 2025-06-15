const { Router } = require("express");
const { auth } = require("../middlewares/auth");
const orderController = require("../controllers/order-controller");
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
const createOrderValidation = [
  body('shipping_address_id').isUUID().withMessage('Valid shipping address ID is required'),
  body('payment_method').isIn([
    'CREDIT_CARD', 'DEBIT_CARD', 'PIX', 'BANK_TRANSFER', 'ESCROW'
  ]).withMessage('Invalid payment method')
];

const updateStatusValidation = [
  body('status').isIn([
    'PENDING_PAYMENT', 'PAYMENT_CONFIRMED', 'IN_PRODUCTION', 
    'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED', 'CANCELLED'
  ]).withMessage('Invalid status')
];

// Todas as rotas requerem autenticação
router.use(auth);

// Criar pedido a partir do carrinho
router.post("/", createOrderValidation, handleValidationErrors, orderController.createOrderFromCart);

// Listar pedidos do usuário
router.get("/", orderController.getUserOrders);

// Listar pedidos do designer
router.get("/designer", orderController.getDesignerOrders);

// Obter pedido específico
router.get("/:id", orderController.getOrder);

// Atualizar status do pedido (designer)
router.put("/:id/status", updateStatusValidation, handleValidationErrors, orderController.updateOrderStatus);

// Cancelar pedido (cliente)
router.put("/:id/cancel", [
  body('cancellation_reason').notEmpty().withMessage('Cancellation reason is required')
], handleValidationErrors, orderController.cancelOrder);

module.exports = router; 