const { Service, Company } = require("../models");

const serviceController = {
  async listServices(req, res) {
    try {
      const services = await Service.findAll({
        include: [{ association: "company" }],
      });
      return res.json(services);
    } catch (err) {
      return res.status(400).json({ error: "Failed to list services" });
    }
  },

  async getService(req, res) {
    try {
      const service = await Service.findByPk(req.params.id, {
        include: [{ association: "company" }],
      });
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }
      return res.json(service);
    } catch (err) {
      return res.status(400).json({ error: "Failed to get service" });
    }
  },

  async createService(req, res) {
    try {
      const { name, description, price, company_id } = req.body;

      const company = await Company.findByPk(company_id);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      const service = await Service.create({
        name,
        description,
        price,
        company_id,
      });

      return res.status(201).json(service);
    } catch (err) {
      return res.status(400).json({ error: "Failed to create service" });
    }
  },

  async updateService(req, res) {
    try {
      const { name, description, price, company_id } = req.body;
      const service = await Service.findByPk(req.params.id);

      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      if (company_id) {
        const company = await Company.findByPk(company_id);
        if (!company) {
          return res.status(404).json({ error: "Company not found" });
        }
      }

      await service.update({
        name: name || service.name,
        description: description || service.description,
        price: price || service.price,
        company_id: company_id || service.company_id,
      });

      return res.json(service);
    } catch (err) {
      return res.status(400).json({ error: "Failed to update service" });
    }
  },

  async deleteService(req, res) {
    try {
      const service = await Service.findByPk(req.params.id);
      if (!service) {
        return res.status(404).json({ error: "Service not found" });
      }

      await service.destroy();
      return res.status(204).send();
    } catch (err) {
      return res.status(400).json({ error: "Failed to delete service" });
    }
  },
};

module.exports = serviceController;
