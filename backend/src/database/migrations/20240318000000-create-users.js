"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("users", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      username: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      password: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      user_type: {
        type: Sequelize.ENUM('CLIENT', 'DESIGNER', 'ADMIN'),
        defaultValue: 'CLIENT',
        allowNull: false,
      },
      phone: {
        type: Sequelize.STRING,
      },
      birth_date: {
        type: Sequelize.DATEONLY,
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      is_phone_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      is_email_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      is_premium: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      premium_expires_at: {
        type: Sequelize.DATE,
      },
      last_active: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      preferred_language: {
        type: Sequelize.STRING,
        defaultValue: 'pt-br',
      },
      preferred_currency: {
        type: Sequelize.STRING,
        defaultValue: 'BRL',
      },
      timezone: {
        type: Sequelize.STRING,
        defaultValue: 'America/Sao_Paulo',
      },
      email_notifications: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      sms_notifications: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      marketing_emails: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("users");
  },
};
