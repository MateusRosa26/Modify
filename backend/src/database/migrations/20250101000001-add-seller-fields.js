'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Adicionar campos específicos para vendedores se não existirem
    const tableInfo = await queryInterface.describeTable('designer_profiles');
    
    if (!tableInfo.razao_social) {
      await queryInterface.addColumn('designer_profiles', 'razao_social', {
        type: Sequelize.STRING(200),
        allowNull: true,
        after: 'brand_name'
      });
    }
    
    if (!tableInfo.nome_fantasia) {
      await queryInterface.addColumn('designer_profiles', 'nome_fantasia', {
        type: Sequelize.STRING(200),
        allowNull: true,
        after: 'razao_social'
      });
    }
    
    if (!tableInfo.store_address) {
      await queryInterface.addColumn('designer_profiles', 'store_address', {
        type: Sequelize.TEXT,
        allowNull: true,
        after: 'nome_fantasia'
      });
    }
    
    if (!tableInfo.cover_image) {
      await queryInterface.addColumn('designer_profiles', 'cover_image', {
        type: Sequelize.STRING,
        allowNull: true,
        comment: "URL da imagem de capa da loja",
        after: 'profile_image'
      });
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remover colunas adicionadas
    await queryInterface.removeColumn('designer_profiles', 'razao_social');
    await queryInterface.removeColumn('designer_profiles', 'nome_fantasia');
    await queryInterface.removeColumn('designer_profiles', 'store_address');
    await queryInterface.removeColumn('designer_profiles', 'cover_image');
  }
};
