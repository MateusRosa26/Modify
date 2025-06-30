const budgetService = require("../services/budget-service");

const budgetController = {
  async listBudgets(req, res) {
    try {
      const budgets = await budgetService.listBudgets();
      return res.json(budgets);
    } catch (err) {
      return res
        .status(400)
        .json({ error: err.message || "Failed to list budgets" });
    }
  },

  async getBudget(req, res) {
    try {
      const budget = await budgetService.getBudget(req.params.id);
      return res.json(budget);
    } catch (err) {
      return res
        .status(err.message === "Budget not found" ? 404 : 400)
        .json({ error: err.message || "Failed to get budget" });
    }
  },

  async createBudget(req, res) {
    try {
      const budget = await budgetService.createBudget(req.body, req.user.id);
      return res.status(201).json(budget);
    } catch (err) {
      let status = 400;
      if (
        err.message === "Company not found" ||
        err.message?.startsWith("Product") ||
        err.message?.startsWith("Service")
      )
        status = 404;
      return res
        .status(status)
        .json({ error: err.message || "Failed to create budget" });
    }
  },

  async updateBudget(req, res) {
    try {
      const budget = await budgetService.updateBudget(req.params.id, req.body);
      return res.json(budget);
    } catch (err) {
      let status = 400;
      if (
        err.message === "Budget not found" ||
        err.message === "Company not found" ||
        err.message?.startsWith("Product") ||
        err.message?.startsWith("Service")
      )
        status = 404;
      return res
        .status(status)
        .json({ error: err.message || "Failed to update budget" });
    }
  },

  async deleteBudget(req, res) {
    try {
      await budgetService.deleteBudget(req.params.id);
      return res.status(204).send();
    } catch (err) {
      return res
        .status(err.message === "Budget not found" ? 404 : 400)
        .json({ error: err.message || "Failed to delete budget" });
    }
  },
};

module.exports = budgetController;
