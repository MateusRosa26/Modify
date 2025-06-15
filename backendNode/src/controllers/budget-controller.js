const {
  Budget,
  BudgetItem,
  Company,
  User,
  Product,
  Service,
} = require("../models");
const { Op } = require("sequelize");

const budgetController = {
  async listBudgets(req, res) {
    try {
      const budgets = await Budget.findAll({
        include: [
          { association: "company" },
          { association: "user" },
          { association: "items" },
        ],
      });
      return res.json(budgets);
    } catch (err) {
      return res.status(400).json({ error: "Failed to list budgets" });
    }
  },

  async getBudget(req, res) {
    try {
      const budget = await Budget.findByPk(req.params.id, {
        include: [
          { association: "company" },
          { association: "user" },
          { association: "items" },
        ],
      });
      if (!budget) {
        return res.status(404).json({ error: "Budget not found" });
      }
      return res.json(budget);
    } catch (err) {
      return res.status(400).json({ error: "Failed to get budget" });
    }
  },

  async createBudget(req, res) {
    try {
      const { client_name, client_email, client_phone, company_id, items } =
        req.body;

      const company = await Company.findByPk(company_id);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      // Criar o orçamento
      const budget = await Budget.create({
        client_name,
        client_email,
        client_phone,
        company_id,
        user_id: req.user.id,
        total_value: 0,
      });

      // Criar os itens do orçamento
      let totalValue = 0;
      for (const item of items) {
        const { item_type, item_id, quantity } = item;
        let unitPrice;

        if (item_type === "product") {
          const product = await Product.findByPk(item_id);
          if (!product) {
            await budget.destroy();
            return res
              .status(404)
              .json({ error: `Product ${item_id} not found` });
          }
          unitPrice = product.price;
        } else if (item_type === "service") {
          const service = await Service.findByPk(item_id);
          if (!service) {
            await budget.destroy();
            return res
              .status(404)
              .json({ error: `Service ${item_id} not found` });
          }
          unitPrice = service.price;
        } else {
          await budget.destroy();
          return res.status(400).json({ error: "Invalid item type" });
        }

        const totalPrice = unitPrice * quantity;
        totalValue += totalPrice;

        await BudgetItem.create({
          budget_id: budget.id,
          item_type,
          item_id,
          quantity,
          unit_price: unitPrice,
          total_price: totalPrice,
        });
      }

      // Atualizar o valor total do orçamento
      await budget.update({ total_value: totalValue });

      // Retornar o orçamento com seus itens
      const budgetWithItems = await Budget.findByPk(budget.id, {
        include: [
          { association: "company" },
          { association: "user" },
          { association: "items" },
        ],
      });

      return res.status(201).json(budgetWithItems);
    } catch (err) {
      return res.status(400).json({ error: "Failed to create budget" });
    }
  },

  async updateBudget(req, res) {
    try {
      const {
        client_name,
        client_email,
        client_phone,
        company_id,
        status,
        items,
      } = req.body;

      const budget = await Budget.findByPk(req.params.id);
      if (!budget) {
        return res.status(404).json({ error: "Budget not found" });
      }

      if (company_id) {
        const company = await Company.findByPk(company_id);
        if (!company) {
          return res.status(404).json({ error: "Company not found" });
        }
      }

      // Atualizar dados básicos do orçamento
      await budget.update({
        client_name: client_name || budget.client_name,
        client_email: client_email || budget.client_email,
        client_phone: client_phone || budget.client_phone,
        company_id: company_id || budget.company_id,
        status: status || budget.status,
      });

      // Se houver novos itens, atualizar
      if (items) {
        // Remover itens antigos
        await BudgetItem.destroy({ where: { budget_id: budget.id } });

        // Criar novos itens
        let totalValue = 0;
        for (const item of items) {
          const { item_type, item_id, quantity } = item;
          let unitPrice;

          if (item_type === "product") {
            const product = await Product.findByPk(item_id);
            if (!product) {
              return res
                .status(404)
                .json({ error: `Product ${item_id} not found` });
            }
            unitPrice = product.price;
          } else if (item_type === "service") {
            const service = await Service.findByPk(item_id);
            if (!service) {
              return res
                .status(404)
                .json({ error: `Service ${item_id} not found` });
            }
            unitPrice = service.price;
          } else {
            return res.status(400).json({ error: "Invalid item type" });
          }

          const totalPrice = unitPrice * quantity;
          totalValue += totalPrice;

          await BudgetItem.create({
            budget_id: budget.id,
            item_type,
            item_id,
            quantity,
            unit_price: unitPrice,
            total_price: totalPrice,
          });
        }

        // Atualizar valor total
        await budget.update({ total_value: totalValue });
      }

      // Retornar orçamento atualizado
      const updatedBudget = await Budget.findByPk(budget.id, {
        include: [
          { association: "company" },
          { association: "user" },
          { association: "items" },
        ],
      });

      return res.json(updatedBudget);
    } catch (err) {
      return res.status(400).json({ error: "Failed to update budget" });
    }
  },

  async deleteBudget(req, res) {
    try {
      const budget = await Budget.findByPk(req.params.id);
      if (!budget) {
        return res.status(404).json({ error: "Budget not found" });
      }

      // Remover itens primeiro (devido à chave estrangeira)
      await BudgetItem.destroy({ where: { budget_id: budget.id } });

      // Remover orçamento
      await budget.destroy();
      return res.status(204).send();
    } catch (err) {
      return res.status(400).json({ error: "Failed to delete budget" });
    }
  },
};

module.exports = budgetController;
