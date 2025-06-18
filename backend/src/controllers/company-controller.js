const { Company } = require("../models");

const companyController = {
  async listCompanies(req, res) {
    try {
      const companies = await Company.findAll({
        include: [{ association: "products" }, { association: "services" }],
      });
      return res.json(companies);
    } catch (err) {
      return res.status(400).json({ error: "Failed to list companies" });
    }
  },

  async getCompany(req, res) {
    try {
      const company = await Company.findByPk(req.params.id, {
        include: [{ association: "products" }, { association: "services" }],
      });
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }
      return res.json(company);
    } catch (err) {
      return res.status(400).json({ error: "Failed to get company" });
    }
  },

  async createCompany(req, res) {
    try {
      const { name, cnpj, address, phone, email } = req.body;

      if (await Company.findOne({ where: { cnpj } })) {
        return res.status(400).json({ error: "CNPJ already registered" });
      }

      const company = await Company.create({
        name,
        cnpj,
        address,
        phone,
        email,
      });

      return res.status(201).json(company);
    } catch (err) {
      return res.status(400).json({ error: "Failed to create company" });
    }
  },

  async updateCompany(req, res) {
    try {
      const { name, cnpj, address, phone, email } = req.body;
      const company = await Company.findByPk(req.params.id);

      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      if (cnpj && cnpj !== company.cnpj) {
        if (await Company.findOne({ where: { cnpj } })) {
          return res.status(400).json({ error: "CNPJ already registered" });
        }
      }

      await company.update({
        name: name || company.name,
        cnpj: cnpj || company.cnpj,
        address: address || company.address,
        phone: phone || company.phone,
        email: email || company.email,
      });

      return res.json(company);
    } catch (err) {
      return res.status(400).json({ error: "Failed to update company" });
    }
  },

  async deleteCompany(req, res) {
    try {
      const company = await Company.findByPk(req.params.id);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      await company.destroy();
      return res.status(204).send();
    } catch (err) {
      return res.status(400).json({ error: "Failed to delete company" });
    }
  },
};

module.exports = companyController;
