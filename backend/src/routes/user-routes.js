const { Router } = require("express");
const { auth, adminAuth } = require("../middlewares/auth");
const userController = require("../controllers/user-controller");
const { body, validationResult } = require("express-validator");

const router = Router();

// Middleware para validação de erros
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array(),
    });
  }
  next();
};

// Validações
const registerValidation = [
  body("username")
    .isLength({ min: 3 })
    .withMessage("Username must be at least 3 characters"),
  body("email").isEmail().withMessage("Must be a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("first_name").notEmpty().withMessage("First name is required"),
  body("last_name").notEmpty().withMessage("Last name is required"),
  body("phone")
    .notEmpty()
    .withMessage("Phone number is required")
    .matches(/^\+?1?\d{9,15}$/)
    .withMessage("Invalid phone number format"),
  body("cpf")
    .notEmpty()
    .withMessage("CPF is required")
    .matches(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/)
    .withMessage("Invalid CPF format"),
  body("birth_date")
    .notEmpty()
    .withMessage("Birth date is required")
    .isISO8601()
    .withMessage("Invalid date format"),
  body("user_type")
    .optional()
    .isIn(["CLIENT", "DESIGNER"])
    .withMessage("Invalid user type"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Must be a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

const addressValidation = [
  body("street_address").notEmpty().withMessage("Street address is required"),
  body("city").notEmpty().withMessage("City is required"),
  body("state").notEmpty().withMessage("State is required"),
  body("postal_code").notEmpty().withMessage("Postal code is required"),
];

// Rotas públicas
router.post(
  "/register",
  registerValidation,
  handleValidationErrors,
  userController.register
);
router.post(
  "/login",
  loginValidation,
  handleValidationErrors,
  userController.login
);
router.post(
  "/forgot-password",
  [body("email").isEmail().withMessage("Must be a valid email")],
  handleValidationErrors,
  userController.requestPasswordReset
);
router.post(
  "/verify-reset-code",
  [body("email").isEmail(), body("code").notEmpty()],
  handleValidationErrors,
  userController.verifyPasswordResetCode
);
router.post(
  "/reset-password",
  [
    body("email").isEmail(),
    body("code").notEmpty(),
    body("new_password").isLength({ min: 6 }),
  ],
  handleValidationErrors,
  userController.resetPassword
);

// Rotas protegidas (requer autenticação)
router.use(auth);

// Perfil do usuário
router.get("/profile", userController.getProfile);
router.put("/profile", userController.updateProfile);
router.put(
  "/change-password",
  [
    body("current_password")
      .notEmpty()
      .withMessage("Current password is required"),
    body("new_password")
      .isLength({ min: 6 })
      .withMessage("New password must be at least 6 characters"),
  ],
  handleValidationErrors,
  userController.changePassword
);

// Endereços
router.post(
  "/addresses",
  addressValidation,
  handleValidationErrors,
  userController.addAddress
);

// Medidas corporais
router.post("/body-measurements", userController.addBodyMeasurements);

// Conta
router.put("/deactivate", userController.deactivateAccount);
router.delete("/account", userController.deleteAccount);

// Rotas administrativas
router.get("/", adminAuth, userController.listUsers);
router.get("/:id", adminAuth, userController.getUser);

module.exports = router;
