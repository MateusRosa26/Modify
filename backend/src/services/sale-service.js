const {
  Sale,
  SaleItem,
  Company,
  User,
  Product,
  Service,
} = require("../models");

const saleService = {
  async listSales() {
    const sales = await Sale.findAll({
      include: [
        { association: "company" },
        { association: "user" },
        { association: "items" },
      ],
    });
    return sales;
  },

  async getSale(id) {
    const sale = await Sale.findByPk(id, {
      include: [
        { association: "company" },
        { association: "user" },
        { association: "items" },
      ],
    });
    if (!sale) {
      throw new Error("Sale not found");
    }
    return sale;
  },

  async createSale(userId, saleData) {
    const { client_name, client_email, client_phone, company_id, items } =
      saleData;

    const company = await Company.findByPk(company_id);
    if (!company) {
      throw new Error("Company not found");
    }

    // Criar a venda
    const sale = await Sale.create({
      client_name,
      client_email,
      client_phone,
      company_id,
      user_id: userId,
      total_value: 0,
    });

    try {
      // Criar os itens da venda
      let totalValue = 0;
      for (const item of items) {
        const { item_type, item_id, quantity } = item;
        let unitPrice;

        if (item_type === "product") {
          const product = await Product.findByPk(item_id);
          if (!product) {
            throw new Error(`Product ${item_id} not found`);
          }
          if (product.stock < quantity) {
            throw new Error(`Insufficient stock for product ${product.name}`);
          }
          unitPrice = product.price;

          // Atualizar estoque
          await product.update({ stock: product.stock - quantity });
        } else if (item_type === "service") {
          const service = await Service.findByPk(item_id);
          if (!service) {
            throw new Error(`Service ${item_id} not found`);
          }
          unitPrice = service.price;
        } else {
          throw new Error("Invalid item type");
        }

        const totalPrice = unitPrice * quantity;
        totalValue += totalPrice;

        await SaleItem.create({
          sale_id: sale.id,
          item_type,
          item_id,
          quantity,
          unit_price: unitPrice,
          total_price: totalPrice,
        });
      }

      // Atualizar o valor total da venda
      await sale.update({ total_value: totalValue });

      // Retornar a venda com seus itens
      const saleWithItems = await Sale.findByPk(sale.id, {
        include: [
          { association: "company" },
          { association: "user" },
          { association: "items" },
        ],
      });

      return saleWithItems;
    } catch (error) {
      // Se houver erro, remover a venda criada
      await sale.destroy();
      throw error;
    }
  },

  async updateSale(saleId, updateData) {
    const {
      client_name,
      client_email,
      client_phone,
      company_id,
      status,
      items,
    } = updateData;

    const sale = await Sale.findByPk(saleId);
    if (!sale) {
      throw new Error("Sale not found");
    }

    if (company_id) {
      const company = await Company.findByPk(company_id);
      if (!company) {
        throw new Error("Company not found");
      }
    }

    // Atualizar dados básicos da venda
    await sale.update({
      client_name: client_name || sale.client_name,
      client_email: client_email || sale.client_email,
      client_phone: client_phone || sale.client_phone,
      company_id: company_id || sale.company_id,
      status: status || sale.status,
    });

    // Se houver novos itens, atualizar
    if (items) {
      // Remover itens antigos
      await SaleItem.destroy({ where: { sale_id: sale.id } });

      // Criar novos itens
      let totalValue = 0;
      for (const item of items) {
        const { item_type, item_id, quantity } = item;
        let unitPrice;

        if (item_type === "product") {
          const product = await Product.findByPk(item_id);
          if (!product) {
            throw new Error(`Product ${item_id} not found`);
          }
          if (product.stock < quantity) {
            throw new Error(`Insufficient stock for product ${product.name}`);
          }
          unitPrice = product.price;

          // Atualizar estoque
          await product.update({ stock: product.stock - quantity });
        } else if (item_type === "service") {
          const service = await Service.findByPk(item_id);
          if (!service) {
            throw new Error(`Service ${item_id} not found`);
          }
          unitPrice = service.price;
        } else {
          throw new Error("Invalid item type");
        }

        const totalPrice = unitPrice * quantity;
        totalValue += totalPrice;

        await SaleItem.create({
          sale_id: sale.id,
          item_type,
          item_id,
          quantity,
          unit_price: unitPrice,
          total_price: totalPrice,
        });
      }

      // Atualizar valor total
      await sale.update({ total_value: totalValue });
    }

    // Retornar venda atualizada
    const updatedSale = await Sale.findByPk(sale.id, {
      include: [
        { association: "company" },
        { association: "user" },
        { association: "items" },
      ],
    });

    return updatedSale;
  },

  async deleteSale(saleId) {
    const sale = await Sale.findByPk(saleId);
    if (!sale) {
      throw new Error("Sale not found");
    }

    // Remover itens primeiro (devido à chave estrangeira)
    await SaleItem.destroy({ where: { sale_id: sale.id } });

    // Remover venda
    await sale.destroy();
    return { message: "Sale deleted successfully" };
  },
};

module.exports = saleService;
