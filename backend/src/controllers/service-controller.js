const serviceService = require("../services/service-service");

const serviceController = {
  async listServices(req, res) {
    try {
      const services = await serviceService.listServices();
      return res.json(services);
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to list services" });
    }
  },

  async getService(req, res) {
    try {
      const service = await serviceService.getService(req.params.id);
      return res.json(service);
    } catch (err) {
      return res
        .status(err.message === "Service not found" ? 404 : 400)
        .json({ error: err.message || "Failed to get service" });
    }
  },

  async createService(req, res) {
    try {
      const service = await serviceService.createService(req.body);
      return res.status(201).json(service);
    } catch (err) {
      return res
        .status(err.message === "Company not found" ? 404 : 400)
        .json({ error: err.message || "Failed to create service" });
    }
  },

  async updateService(req, res) {
    try {
      const service = await serviceService.updateService(
        req.params.id,
        req.body
      );
      return res.json(service);
    } catch (err) {
      return res
        .status(
          err.message === "Service not found" ||
            err.message === "Company not found"
            ? 404
            : 400
        )
        .json({ error: err.message || "Failed to update service" });
    }
  },

  async deleteService(req, res) {
    try {
      await serviceService.deleteService(req.params.id);
      return res.status(204).send();
    } catch (err) {
      return res
        .status(err.message === "Service not found" ? 404 : 400)
        .json({ error: err.message || "Failed to delete service" });
    }
  },
};

module.exports = serviceController;
