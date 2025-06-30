const { Sequelize } = require("sequelize");

// Configurar variáveis de ambiente para teste
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-key";
process.env.JWT_EXPIRES_IN = "1h";

// Mock do sequelize para testes
jest.mock("../src/config/sequelize", () => {
  const { Sequelize } = require("sequelize");
  return new Sequelize({
    dialect: "sqlite",
    storage: ":memory:",
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
  });
});

// Configurações globais do Jest
global.console = {
  ...console,
  // Silenciar logs durante testes
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Limpar mocks após cada teste
afterEach(() => {
  jest.clearAllMocks();
});
