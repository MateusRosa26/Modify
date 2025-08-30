'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('users', 'cpf', {
      type: Sequelize.STRING(14),
      unique: true,
      allowNull: true, // Permitir null para usuários existentes
      after: 'phone'
    });

    // Adicionar índice único para CPF
    await queryInterface.addIndex('users', ['cpf'], {
      unique: true,
      name: 'users_cpf_unique'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remover índice
    await queryInterface.removeIndex('users', 'users_cpf_unique');
    
    // Remover coluna
    await queryInterface.removeColumn('users', 'cpf');
  }
};
