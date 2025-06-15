"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Primeiro, vamos buscar a empresa demo
    const companies = await queryInterface.sequelize.query(
      `SELECT id FROM companies WHERE cnpj = '12345678901234';`
    );
    const companyId = companies[0][0].id;

    await queryInterface.bulkInsert(
      "products",
      [
        {
          name: "Produto A",
          description: "Descrição do Produto A",
          price: 100.0,
          stock: 50,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Produto B",
          description: "Descrição do Produto B",
          price: 200.0,
          stock: 30,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Produto C",
          description: "Descrição do Produto C",
          price: 150.0,
          stock: 25,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("products", null, {});
  },
};
