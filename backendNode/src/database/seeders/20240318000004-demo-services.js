"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Primeiro, vamos buscar a empresa demo
    const companies = await queryInterface.sequelize.query(
      `SELECT id FROM companies WHERE cnpj = '12345678901234';`
    );
    const companyId = companies[0][0].id;

    await queryInterface.bulkInsert(
      "services",
      [
        {
          name: "Serviço A",
          description: "Descrição do Serviço A",
          price: 300.0,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Serviço B",
          description: "Descrição do Serviço B",
          price: 400.0,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          name: "Serviço C",
          description: "Descrição do Serviço C",
          price: 350.0,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("services", null, {});
  },
};
