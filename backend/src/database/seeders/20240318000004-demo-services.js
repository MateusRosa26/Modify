"use strict";
const { v4: uuidv4 } = require("uuid");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Primeiro, vamos buscar o ID da empresa demo
    const company = await queryInterface.sequelize.query(
      `SELECT id FROM companies WHERE email = 'contato@modifydemo.com' LIMIT 1;`
    );
    const companyId = company[0][0].id;

    return queryInterface.bulkInsert(
      "services",
      [
        {
          id: uuidv4(),
          name: "Customização de Roupas",
          description: "Serviço de customização e ajustes em roupas",
          price: 89.90,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: uuidv4(),
          name: "Consultoria de Moda",
          description: "Consultoria personalizada de moda e estilo",
          price: 199.90,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete(
      "services",
      {
        name: ["Customização de Roupas", "Consultoria de Moda"],
      },
      {}
    );
  },
};
