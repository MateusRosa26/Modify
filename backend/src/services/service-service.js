const { Service, Company } = require("../models");

const serviceService = {
  async listServices() {
    return await Service.findAll({
      include: [{ association: "company" }],
    });
  },

  async getService(id) {
    const service = await Service.findByPk(id, {
      include: [{ association: "company" }],
    });
    if (!service) {
      throw new Error("Service not found");
    }
    return service;
  },

  async createService(data) {
    const { name, description, price, company_id } = data;
    const company = await Company.findByPk(company_id);
    if (!company) {
      throw new Error("Company not found");
    }
    return await Service.create({
      name,
      description,
      price,
      company_id,
    });
  },

  async updateService(id, data) {
    const { name, description, price, company_id } = data;
    const service = await Service.findByPk(id);
    if (!service) {
      throw new Error("Service not found");
    }
    if (company_id) {
      const company = await Company.findByPk(company_id);
      if (!company) {
        throw new Error("Company not found");
      }
    }
    await service.update({
      name: name || service.name,
      description: description || service.description,
      price: price || service.price,
      company_id: company_id || service.company_id,
    });
    return service;
  },

  async deleteService(id) {
    const service = await Service.findByPk(id);
    if (!service) {
      throw new Error("Service not found");
    }
    await service.destroy();
    return;
  },
};

module.exports = serviceService;
