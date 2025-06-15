require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const http = require("http");
const socketIo = require("socket.io");

const routes = require("./routes");
const { errorHandler } = require("./middlewares/error-handler");
const sequelize = require("./config/sequelize");

const app = express();
const server = http.createServer(app);

// Configuração do Socket.IO para chat em tempo real
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP por janela
  message: "Too many requests from this IP, please try again later."
});

// Middlewares de segurança
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(limiter);

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Disponibilizar io para as rotas
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Rotas
app.use("/api", routes);

// Health check
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handling
app.use(errorHandler);

// Socket.IO para chat em tempo real
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Entrar em sala de chat
  socket.on('join_chat', (chatId) => {
    socket.join(`chat_${chatId}`);
    console.log(`User ${socket.id} joined chat ${chatId}`);
  });

  // Sair de sala de chat
  socket.on('leave_chat', (chatId) => {
    socket.leave(`chat_${chatId}`);
    console.log(`User ${socket.id} left chat ${chatId}`);
  });

  // Enviar mensagem
  socket.on('send_message', (data) => {
    const { chatId, message } = data;
    // Broadcast para todos na sala exceto o remetente
    socket.to(`chat_${chatId}`).emit('new_message', message);
  });

  // Notificação de digitação
  socket.on('typing', (data) => {
    const { chatId, userId } = data;
    socket.to(`chat_${chatId}`).emit('user_typing', { userId });
  });

  socket.on('stop_typing', (data) => {
    const { chatId, userId } = data;
    socket.to(`chat_${chatId}`).emit('user_stop_typing', { userId });
  });

  // Notificações em tempo real
  socket.on('join_notifications', (userId) => {
    socket.join(`notifications_${userId}`);
  });

  // Atualizações de pedido em tempo real
  socket.on('join_order_updates', (orderId) => {
    socket.join(`order_${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3333;

// Inicialização do servidor
async function startServer() {
  try {
    // Testar conexão com banco de dados
    await sequelize.authenticate();
    console.log("✅ Database connection established successfully.");

    // Sincronizar modelos (apenas em desenvolvimento)
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log("✅ Database models synchronized.");
    }

    // Iniciar servidor
    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🌐 API URL: http://localhost:${PORT}/api`);
      console.log(`💬 Socket.IO enabled for real-time features`);
    });
  } catch (error) {
    console.error("❌ Unable to start server:", error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

startServer();

module.exports = { app, server, io };
