require("dotenv").config();
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const { errorHandler } = require("./middlewares/error-handler");
const sequelize = require("./config/database");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Rotas
app.use("/api", routes);

// Error handling
app.use(errorHandler);

const PORT = process.env.PORT || 3333;

// Inicialização do servidor
async function startServer() {
  try {
    // Sincroniza o banco de dados
    await sequelize.authenticate();
    console.log("Database connection has been established successfully.");

    // Inicia o servidor
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to start server:", error);
  }
}

startServer();
