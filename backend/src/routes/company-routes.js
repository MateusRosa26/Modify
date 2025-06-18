const { Router } = require("express");
const { auth, adminAuth } = require("../middlewares/auth");
const companyController = require("../controllers/company-controller");

const router = Router();

// Todas as rotas de company requerem autenticação
router.use(auth);

// Rotas básicas
router.get("/", companyController.listCompanies);
router.get("/:id", companyController.getCompany);

// Rotas que requerem admin
router.use(adminAuth);
router.post("/", companyController.createCompany);
router.put("/:id", companyController.updateCompany);
router.delete("/:id", companyController.deleteCompany);

module.exports = router;
