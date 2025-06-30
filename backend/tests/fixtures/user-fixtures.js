const userFixtures = {
  validUser: {
    username: "testuser",
    email: "test@example.com",
    password: "password123",
    first_name: "Test",
    last_name: "User",
    user_type: "CLIENT",
    phone: "+5511999999999",
    birth_date: "1990-01-01",
  },

  designerUser: {
    username: "testdesigner",
    email: "designer@example.com",
    password: "password123",
    first_name: "Test",
    last_name: "Designer",
    user_type: "DESIGNER",
    phone: "+5511888888888",
    birth_date: "1985-05-15",
  },

  adminUser: {
    username: "testadmin",
    email: "admin@example.com",
    password: "password123",
    first_name: "Test",
    last_name: "Admin",
    user_type: "ADMIN",
    phone: "+5511777777777",
    birth_date: "1980-10-20",
  },

  invalidUser: {
    username: "t", // muito curto
    email: "invalid-email",
    password: "123", // muito curto
    first_name: "",
    last_name: "",
  },

  loginData: {
    email: "test@example.com",
    password: "password123",
  },

  invalidLoginData: {
    email: "nonexistent@example.com",
    password: "wrongpassword",
  },

  updateProfileData: {
    first_name: "Updated",
    last_name: "Name",
    phone: "+5511666666666",
    preferred_language: "en",
    preferred_currency: "USD",
  },

  addressData: {
    address_type: "SHIPPING",
    label: "Home",
    street_address: "123 Test Street",
    city: "São Paulo",
    state: "SP",
    postal_code: "01234-567",
    country: "Brasil",
    is_default: true,
  },

  bodyMeasurementsData: {
    height: 170,
    weight: 65,
    chest: 95,
    waist: 80,
    hips: 95,
    shoulders: 45,
    arm_length: 60,
    leg_length: 80,
  },
};

module.exports = userFixtures;
