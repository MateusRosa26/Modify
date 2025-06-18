# Modify Backend - Node.js

Backend completo da plataforma Modify - Marketplace de Moda que conecta designers a clientes.

## 🚀 Funcionalidades Implementadas

### ✅ Sistema de Usuários
- Registro e autenticação JWT
- Perfis de Cliente e Designer
- Gerenciamento de endereços
- Medidas corporais (integração com Aimirr)
- Perfis sociais
- Preferências e notificações

### ✅ Sistema de Produtos
- Catálogo completo de produtos
- Categorias hierárquicas
- Materiais e sustentabilidade
- Marcas e designers
- Imagens e variações
- Tags e filtros
- Avaliações e reviews
- Wishlist/Favoritos
- Produtos customizáveis
- Upcycling e vintage

### ✅ Sistema de Pedidos
- Carrinho de compras
- Checkout completo
- Múltiplos designers por pedido
- Status de produção
- Pagamentos e escrow
- Rastreamento de entrega
- Cancelamentos e disputas

### ✅ Sistema de Comunicação
- Chat em tempo real (Socket.IO)
- Mensagens entre cliente e designer
- Notificações push
- Contexto de pedidos e produtos

### ✅ Recursos Avançados
- Upload de arquivos
- Geolocalização
- Analytics de produtos
- Sistema de avaliações
- Medidas corporais
- Customização de produtos

## 🛠 Tecnologias

- **Node.js** + **Express.js**
- **PostgreSQL** + **Sequelize ORM**
- **Socket.IO** (chat em tempo real)
- **JWT** (autenticação)
- **Multer** (upload de arquivos)
- **Sharp** (processamento de imagens)
- **Helmet** + **CORS** (segurança)
- **Rate Limiting** (proteção)

## 📋 Pré-requisitos

- Node.js 16+
- PostgreSQL 12+
- npm ou yarn

## 🔧 Instalação

1. **Clone e instale dependências:**
   ```bash
   cd backendNode
   npm install
   ```

2. **Configure variáveis de ambiente:**
   ```bash
   cp .env.example .env
   # Edite o arquivo .env com suas configurações
   ```

3. **Configure o banco de dados:**
   ```bash
   # Criar banco
   npm run db:create
   
   # Executar migrações
   npm run migrate
   
   # Executar seeds (dados de exemplo)
   npm run seed
   ```

## 🚀 Executando

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm start
```

### Scripts Disponíveis
```bash
npm start              # Produção
npm run dev           # Desenvolvimento com hot-reload
npm run migrate       # Executar migrações
npm run migrate:undo  # Reverter migrações
npm run seed          # Executar seeds
npm run seed:undo     # Reverter seeds
npm run db:create     # Criar banco
npm run db:drop       # Deletar banco
```

## 📡 API Endpoints

### Usuários
```
POST   /api/users/register          # Registro
POST   /api/users/login             # Login
GET    /api/users/profile           # Perfil do usuário
PUT    /api/users/profile           # Atualizar perfil
POST   /api/users/addresses         # Adicionar endereço
POST   /api/users/body-measurements # Adicionar medidas
```

### Produtos
```
GET    /api/products                # Listar produtos
GET    /api/products/featured       # Produtos em destaque
GET    /api/products/:id            # Obter produto
POST   /api/products                # Criar produto (designer)
PUT    /api/products/:id            # Atualizar produto
DELETE /api/products/:id            # Deletar produto
POST   /api/products/:id/wishlist   # Adicionar à wishlist
DELETE /api/products/:id/wishlist   # Remover da wishlist
```

### Carrinho
```
GET    /api/cart                    # Obter carrinho
POST   /api/cart/items              # Adicionar item
PUT    /api/cart/items/:id          # Atualizar item
DELETE /api/cart/items/:id          # Remover item
DELETE /api/cart                    # Limpar carrinho
```

### Pedidos
```
POST   /api/orders                  # Criar pedido
GET    /api/orders                  # Listar pedidos (cliente)
GET    /api/orders/designer         # Listar pedidos (designer)
GET    /api/orders/:id              # Obter pedido
PUT    /api/orders/:id/status       # Atualizar status
PUT    /api/orders/:id/cancel       # Cancelar pedido
```

## 🔐 Autenticação

A API usa JWT (JSON Web Tokens) para autenticação. Inclua o token no header:

```
Authorization: Bearer <seu-jwt-token>
```

## 📊 Modelos de Dados

### Principais Entidades

- **User**: Usuários (clientes e designers)
- **DesignerProfile**: Perfil estendido para designers
- **Product**: Produtos do catálogo
- **Category**: Categorias de produtos
- **Order**: Pedidos
- **Cart**: Carrinho de compras
- **Message**: Mensagens do chat
- **Notification**: Notificações

### Relacionamentos

- User 1:N Address
- User 1:1 DesignerProfile (se designer)
- DesignerProfile 1:N Product
- Product N:M Material
- User 1:N Order
- Order 1:N OrderItem
- User N:M Product (wishlist)

## 🔄 Chat em Tempo Real

O sistema usa Socket.IO para comunicação em tempo real:

### Eventos do Cliente
```javascript
// Entrar em chat
socket.emit('join_chat', chatId);

// Enviar mensagem
socket.emit('send_message', { chatId, message });

// Indicar digitação
socket.emit('typing', { chatId, userId });
```

### Eventos do Servidor
```javascript
// Nova mensagem
socket.on('new_message', (message) => {});

// Usuário digitando
socket.on('user_typing', ({ userId }) => {});

// Notificações
socket.on('notification', (notification) => {});
```

## 🧪 Testes

```bash
npm test                # Executar todos os testes
npm run test:watch      # Testes em modo watch
npm run test:coverage   # Cobertura de testes
```

## 📁 Estrutura do Projeto

```
src/
├── config/           # Configurações (DB, etc)
├── controllers/      # Controladores da aplicação
├── middlewares/      # Middlewares customizados
├── models/          # Modelos Sequelize
├── routes/          # Rotas da API
├── utils/           # Utilitários
└── server.js        # Arquivo principal
```

## 🔒 Segurança

- **Helmet**: Headers de segurança
- **Rate Limiting**: Proteção contra spam
- **CORS**: Configurado para frontend
- **JWT**: Tokens seguros
- **Validação**: Dados validados com Joi
- **Sanitização**: Prevenção de XSS

## 🌍 Variáveis de Ambiente

Principais variáveis necessárias:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=password
DB_NAME=modify

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Server
PORT=3333
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## 📈 Monitoramento

- Logs estruturados com Morgan
- Health check endpoint: `/health`
- Métricas de performance
- Error tracking

## 🚀 Deploy

### Docker
```bash
docker build -t modify-backend .
docker run -p 3333:3333 modify-backend
```

### PM2 (Produção)
```bash
npm install -g pm2
pm2 start ecosystem.config.js
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.

## 📞 Suporte

- Email: dev@modify.com
- Documentação: https://docs.modify.com
- Issues: https://github.com/modify/backend/issues
