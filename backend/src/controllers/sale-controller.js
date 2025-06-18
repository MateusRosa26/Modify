const {
  Sale,
  SaleItem,
  Company,
  User,
  Product,
  Service,
} = require("../models");
const { Op } = require("sequelize");

const saleController = {
  async listSales(req, res) {
    try {
      const sales = await Sale.findAll({
        include: [
          { association: "company" },
          { association: "user" },
          { association: "items" },
        ],
      });
      return res.json(sales);
    } catch (err) {
      return res.status(400).json({ error: "Failed to list sales" });
    }
  },

  async getSale(req, res) {
    try {
      const sale = await Sale.findByPk(req.params.id, {
        include: [
          { association: "company" },
          { association: "user" },
          { association: "items" },
        ],
      });
      if (!sale) {
        return res.status(404).json({ error: "Sale not found" });
      }
      return res.json(sale);
    } catch (err) {
      return res.status(400).json({ error: "Failed to get sale" });
    }
  },

  async createSale(req, res) {
    try {
      const { client_name, client_email, client_phone, company_id, items } =
        req.body;

      const company = await Company.findByPk(company_id);
      if (!company) {
        return res.status(404).json({ error: "Company not found" });
      }

      // Criar a venda
      const sale = await Sale.create({
        client_name,
        client_email,
        client_phone,
        company_id,
        user_id: req.user.id,
        total_value: 0,
      });

      // Criar os itens da venda
      let totalValue = 0;
      for (const item of items) {
        const { item_type, item_id, quantity } = item;
        let unitPrice;

        if (item_type === "product") {
          const product = await Product.findByPk(item_id);
          if (!product) {
            await sale.destroy();
            return res
              .status(404)
              .json({ error: `Product ${item_id} not found` });
          }
          if (product.stock < quantity) {
            await sale.destroy();
            return res
              .status(400)
              .json({
                error: `Insufficient stock for product ${product.name}`,
              });
          }
          unitPrice = product.price;

          // Atualizar estoque
          await product.update({ stock: product.stock - quantity });
        } else if (item_type === "service") {
          const service = await Service.findByPk(item_id);
          if (!service) {
            await sale.destroy();
            return res
              .status(404)
              .json({ error: `Service ${item_id} not found` });
          }
          unitPrice = service.price;
        } else {
          await sale.destroy();
          return res.status(400).json({ error: "Invalid item type" });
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

      return res.status(201).json(saleWithItems);
    } catch (err) {
      return res.status(400).json({ error: "Failed to create sale" });
    }
  },

  async updateSale(req, res) {
    try {
      const {
        client_name,
        client_email,
        client_phone,
        company_id,
        status,
        items,
      } = req.body;

      const sale = await Sale.findByPk(req.params.id);
      if (!sale) {
        return res.status(404).json({ error: "Sale not found" });
      }

      if (company_id) {
        const company = await Company.findByPk(company_id);
        if (!company) {
          return res.status(404).json({ error: "Company not found" });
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
              return res
                .status(404)
                .json({ error: `Product ${item_id} not found` });
            }
            if (product.stock < quantity) {
              return res
                .status(400)
                .json({
                  error: `Insufficient stock for product ${product.name}`,
                });
            }
            unitPrice = product.price;

            // Atualizar estoque
            await product.update({ stock: product.stock - quantity });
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

      return res.json(updatedSale);
    } catch (err) {
      return res.status(400).json({ error: "Failed to update sale" });
    }
  },

  async deleteSale(req, res) {
    try {
      const sale = await Sale.findByPk(req.params.id);
      if (!sale) {
        return res.status(404).json({ error: "Sale not found" });
      }

      // Remover itens primeiro (devido à chave estrangeira)
      await SaleItem.destroy({ where: { sale_id: sale.id } });

      // Remover venda
      await sale.destroy();
      return res.status(204).send();
    } catch (err) {
      return res.status(400).json({ error: "Failed to delete sale" });
    }
  },
};

module.exports = saleController;
