const { Router } = require("express");
const { auth, adminAuth } = require("../middlewares/auth");
const serviceController = require("../controllers/service-controller");

const router = Router();

// Todas as rotas de service requerem autenticação
router.use(auth);

// Rotas básicas
router.get("/", serviceController.listServices);
router.get("/:id", serviceController.getService);

// Rotas que requerem admin
router.use(adminAuth);
router.post("/", serviceController.createService);
router.put("/:id", serviceController.updateService);
router.delete("/:id", serviceController.deleteService);

module.exports = router;
