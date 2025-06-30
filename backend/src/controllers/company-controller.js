const companyService = require("../services/company-service");

const companyController = {
  async listCompanies(req, res) {
    try {
      const companies = await companyService.listCompanies();
      return res.json(companies);
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to list companies" });
    }
  },

  async getCompany(req, res) {
    try {
      const company = await companyService.getCompany(req.params.id);
      return res.json(company);
    } catch (err) {
      return res
        .status(err.message === "Company not found" ? 404 : 400)
        .json({ error: err.message || "Failed to get company" });
    }
  },

  async createCompany(req, res) {
    try {
      const company = await companyService.createCompany(req.body);
      return res.status(201).json(company);
    } catch (err) {
      return res
        .status(err.message === "CNPJ already registered" ? 400 : 400)
        .json({ error: err.message || "Failed to create company" });
    }
  },

  async updateCompany(req, res) {
    try {
      const company = await companyService.updateCompany(
        req.params.id,
        req.body
      );
      return res.json(company);
    } catch (err) {
      return res
        .status(
          err.message === "Company not found" ||
            err.message === "CNPJ already registered"
            ? 400
            : 400
        )
        .json({ error: err.message || "Failed to update company" });
    }
  },

  async deleteCompany(req, res) {
    try {
      await companyService.deleteCompany(req.params.id);
      return res.status(204).send();
    } catch (err) {
      return res
        .status(err.message === "Company not found" ? 404 : 400)
        .json({ error: err.message || "Failed to delete company" });
    }
  },
};

module.exports = companyController;
