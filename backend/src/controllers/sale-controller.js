const saleService = require("../services/sale-service");

const saleController = {
  async listSales(req, res) {
    try {
      const sales = await saleService.listSales();
      return res.json(sales);
    } catch (err) {
      return res.status(400).json({ error: "Failed to list sales" });
    }
  },

  async getSale(req, res) {
    try {
      const sale = await saleService.getSale(req.params.id);
      return res.json(sale);
    } catch (err) {
      return res
        .status(err.message === "Sale not found" ? 404 : 400)
        .json({ error: err.message || "Failed to get sale" });
    }
  },

  async createSale(req, res) {
    try {
      const sale = await saleService.createSale(req.user.id, req.body);
      return res.status(201).json(sale);
    } catch (err) {
      return res
        .status(err.message.includes("not found") ? 404 : 400)
        .json({ error: err.message || "Failed to create sale" });
    }
  },

  async updateSale(req, res) {
    try {
      const sale = await saleService.updateSale(req.params.id, req.body);
      return res.json(sale);
    } catch (err) {
      return res
        .status(
          err.message === "Sale not found" || err.message.includes("not found")
            ? 404
            : 400
        )
        .json({ error: err.message || "Failed to update sale" });
    }
  },

  async deleteSale(req, res) {
    try {
      const result = await saleService.deleteSale(req.params.id);
      return res.status(204).send();
    } catch (err) {
      return res
        .status(err.message === "Sale not found" ? 404 : 400)
        .json({ error: err.message || "Failed to delete sale" });
    }
  },
};

module.exports = saleController;
