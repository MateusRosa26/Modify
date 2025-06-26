const { Company } = require("../models");

const companyService = {
  async listCompanies() {
    return await Company.findAll({
      include: [{ association: "products" }, { association: "services" }],
    });
  },

  async getCompany(id) {
    const company = await Company.findByPk(id, {
      include: [{ association: "products" }, { association: "services" }],
    });
    if (!company) {
      throw new Error("Company not found");
    }
    return company;
  },

  async createCompany(data) {
    const { name, cnpj, address, phone, email } = data;
    if (await Company.findOne({ where: { cnpj } })) {
      throw new Error("CNPJ already registered");
    }
    return await Company.create({
      name,
      cnpj,
      address,
      phone,
      email,
    });
  },

  async updateCompany(id, data) {
    const { name, cnpj, address, phone, email } = data;
    const company = await Company.findByPk(id);
    if (!company) {
      throw new Error("Company not found");
    }
    if (cnpj && cnpj !== company.cnpj) {
      if (await Company.findOne({ where: { cnpj } })) {
        throw new Error("CNPJ already registered");
      }
    }
    await company.update({
      name: name || company.name,
      cnpj: cnpj || company.cnpj,
      address: address || company.address,
      phone: phone || company.phone,
      email: email || company.email,
    });
    return company;
  },

  async deleteCompany(id) {
    const company = await Company.findByPk(id);
    if (!company) {
      throw new Error("Company not found");
    }
    await company.destroy();
    return;
  },
};

module.exports = companyService;
