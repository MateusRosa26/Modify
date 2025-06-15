const { Router } = require("express");
const { auth, adminAuth } = require("../middlewares/auth");
const userController = require("../controllers/user-controller");

const router = Router();

// Rotas públicas
router.post("/register", userController.register);
router.post("/login", userController.login);

// Rotas protegidas
router.use(auth);
router.get("/profile", userController.getProfile);
router.put("/profile", userController.updateProfile);

// Rotas de admin
router.use(adminAuth);
router.get("/", userController.listUsers);
router.get("/:id", userController.getUser);
router.put("/:id", userController.updateUser);
router.delete("/:id", userController.deleteUser);

module.exports = router;
