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
      "products",
      [
        {
          id: uuidv4(),
          name: "Vestido Casual",
          description: "Vestido casual em algodão, ideal para o dia a dia",
          price: 129.90,
          stock: 50,
          company_id: companyId,
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: uuidv4(),
          name: "Calça Jeans",
          description: "Calça jeans skinny, alta cintura",
          price: 159.90,
          stock: 30,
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
      "products",
      {
        name: ["Vestido Casual", "Calça Jeans"],
      },
      {}
    );
  },
};
