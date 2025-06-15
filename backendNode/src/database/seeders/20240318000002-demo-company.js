"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert(
      "companies",
      [
        {
          name: "Empresa Demo",
          cnpj: "12345678901234",
          address: "Rua Exemplo, 123",
          phone: "(11) 99999-9999",
          email: "contato@empresademo.com",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete("companies", null, {});
  },
};
