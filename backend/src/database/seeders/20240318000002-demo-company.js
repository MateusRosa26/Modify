"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert(
      "companies",
      [
        {
          name: "Modify Demo Company",
          cnpj: "12345678901234",
          address: "Rua Demo, 123 - São Paulo, SP",
          phone: "(11) 99999-9999",
          email: "contato@modifydemo.com",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete(
      "companies",
      { email: "contato@modifydemo.com" },
      {}
    );
  },
};
