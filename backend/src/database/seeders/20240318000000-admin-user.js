"use strict";
const { v4: uuidv4 } = require("uuid");
const bcrypt = require("bcryptjs");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const hashedPassword = await bcrypt.hash("admin123", 8);
    return queryInterface.bulkInsert(
      "users",
      [
        {
          id: uuidv4(),
          username: "admin",
          email: "admin@modify.com",
          password: hashedPassword,
          first_name: "Admin",
          last_name: "Modify",
          user_type: "ADMIN",
          is_verified: true,
          is_phone_verified: false,
          is_email_verified: true,
          is_active: true,
          is_premium: false,
          email_notifications: true,
          sms_notifications: false,
          marketing_emails: true,
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {}
    );
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete(
      "users",
      { email: "admin@modify.com" },
      {}
    );
  },
};
