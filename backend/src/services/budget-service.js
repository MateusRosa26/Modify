const {
  Budget,
  BudgetItem,
  Company,
  Product,
  Service,
  User,
} = require("../models");

const budgetService = {
  async listBudgets() {
    return await Budget.findAll({
      include: [
        { association: "company" },
        { association: "user" },
        { association: "items" },
      ],
    });
  },

  async getBudget(id) {
    const budget = await Budget.findByPk(id, {
      include: [
        { association: "company" },
        { association: "user" },
        { association: "items" },
      ],
    });
    if (!budget) throw new Error("Budget not found");
    return budget;
  },

  async createBudget(data, userId) {
    const { client_name, client_email, client_phone, company_id, items } = data;
    const company = await Company.findByPk(company_id);
    if (!company) throw new Error("Company not found");
    const budget = await Budget.create({
      client_name,
      client_email,
      client_phone,
      company_id,
      user_id: userId,
      total_value: 0,
    });
    let totalValue = 0;
    for (const item of items) {
      const { item_type, item_id, quantity } = item;
      let unitPrice;
      if (item_type === "product") {
        const product = await Product.findByPk(item_id);
        if (!product) {
          await budget.destroy();
          throw new Error(`Product ${item_id} not found`);
        }
        unitPrice = product.price;
      } else if (item_type === "service") {
        const service = await Service.findByPk(item_id);
        if (!service) {
          await budget.destroy();
          throw new Error(`Service ${item_id} not found`);
        }
        unitPrice = service.price;
      } else {
        await budget.destroy();
        throw new Error("Invalid item type");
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
    await budget.update({ total_value: totalValue });
    return await Budget.findByPk(budget.id, {
      include: [
        { association: "company" },
        { association: "user" },
        { association: "items" },
      ],
    });
  },

  async updateBudget(id, data) {
    const {
      client_name,
      client_email,
      client_phone,
      company_id,
      status,
      items,
    } = data;
    const budget = await Budget.findByPk(id);
    if (!budget) throw new Error("Budget not found");
    if (company_id) {
      const company = await Company.findByPk(company_id);
      if (!company) throw new Error("Company not found");
    }
    await budget.update({
      client_name: client_name || budget.client_name,
      client_email: client_email || budget.client_email,
      client_phone: client_phone || budget.client_phone,
      company_id: company_id || budget.company_id,
      status: status || budget.status,
    });
    if (items) {
      await BudgetItem.destroy({ where: { budget_id: budget.id } });
      let totalValue = 0;
      for (const item of items) {
        const { item_type, item_id, quantity } = item;
        let unitPrice;
        if (item_type === "product") {
          const product = await Product.findByPk(item_id);
          if (!product) throw new Error(`Product ${item_id} not found`);
          unitPrice = product.price;
        } else if (item_type === "service") {
          const service = await Service.findByPk(item_id);
          if (!service) throw new Error(`Service ${item_id} not found`);
          unitPrice = service.price;
        } else {
          throw new Error("Invalid item type");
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
      await budget.update({ total_value: totalValue });
    }
    return await Budget.findByPk(budget.id, {
      include: [
        { association: "company" },
        { association: "user" },
        { association: "items" },
      ],
    });
  },

  async deleteBudget(id) {
    const budget = await Budget.findByPk(id);
    if (!budget) throw new Error("Budget not found");
    await BudgetItem.destroy({ where: { budget_id: budget.id } });
    await budget.destroy();
    return;
  },
};

module.exports = budgetService;
