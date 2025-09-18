require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const app = express();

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
  origin: process.env.FRONTEND_URL || "http://localhost:3001",
  credentials: true
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Simulação de usuários em memória
let users = [];
let currentId = 1;

// Rotas de autenticação
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  
  // Validação básica
  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }
  
  if (password !== confirmPassword) {
    return res.status(400).json({ error: "Passwords do not match" });
  }
  
  // Verificar se usuário já existe
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ error: "User already exists" });
  }
  
  // Criar usuário
  const user = {
    id: currentId++,
    name,
    email,
    userType: 'client',
    createdAt: new Date().toISOString()
  };
  
  users.push({ ...user, password });
  
  // Simular token JWT
  const token = `fake-jwt-token-${user.id}`;
  
  res.json({
    data: {
      user,
      token
    },
    message: "User registered successfully"
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  
  // Validação básica
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  
  // Encontrar usuário
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  
  // Remover senha da resposta
  const { password: _, ...userWithoutPassword } = user;
  
  // Simular token JWT
  const token = `fake-jwt-token-${user.id}`;
  
  res.json({
    data: {
      user: userWithoutPassword,
      token
    },
    message: "Login successful"
  });
});

// Rota para obter perfil (simulada)
app.get("/api/users/profile", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "No token provided" });
  }
  
  // Simular validação de token
  const token = authHeader.split(" ")[1];
  const userId = token.replace("fake-jwt-token-", "");
  const user = users.find(u => u.id == userId);
  
  if (!user) {
    return res.status(401).json({ error: "Invalid token" });
  }
  
  const { password: _, ...userWithoutPassword } = user;
  res.json({ data: userWithoutPassword });
});


// Health check
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    mode: 'simple'
  });
});

// Rota de informações da API
app.get("/api", (req, res) => {
  res.json({
    message: "Modify API - Fashion Marketplace Platform (Simple Mode)",
    version: "2.0.0-simple",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users"
    },
    status: "active",
    users: users.length
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handling
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3333;

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} (Simple Mode)`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 API URL: http://localhost:${PORT}/api`);
  console.log(`💡 This is a simplified version for testing without database`);
});

module.exports = app; 