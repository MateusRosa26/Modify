# Modify Backend

Backend da aplicação Modify usando Node.js e Sequelize.

## Requisitos

- Node.js 14+
- PostgreSQL 12+
- npm ou yarn

## Configuração

1. Clone o repositório
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

   ```
   # Database
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASS=postgres
   DB_NAME=modify

   # JWT
   JWT_SECRET=your-secret-key
   JWT_EXPIRES_IN=7d

   # Server
   PORT=3000
   NODE_ENV=development
   ```

4. Execute as migrações:
   ```bash
   npm run migrate
   ```
5. Execute os seeds:
   ```bash
   npm run seed
   ```

## Executando o projeto

Para desenvolvimento:

```bash
npm run dev
```

Para produção:

```bash
npm start
```

## Scripts disponíveis

- `npm start`: Inicia o servidor em modo de produção
- `npm run dev`: Inicia o servidor em modo de desenvolvimento com hot-reload
- `npm run migrate`: Executa as migrações pendentes
- `npm run migrate:undo`: Reverte a última migração
- `npm run seed`: Executa todos os seeds
- `npm run seed:undo`: Reverte todos os seeds

## Estrutura do projeto

```
src/
  ├── config/         # Configurações do projeto
  ├── controllers/    # Controladores da aplicação
  ├── database/       # Migrações e seeds
  ├── middlewares/    # Middlewares da aplicação
  ├── models/         # Modelos do Sequelize
  ├── routes/         # Rotas da aplicação
  └── server.js       # Arquivo principal
```

## Usuário padrão

Após executar os seeds, um usuário administrador será criado:

- Email: admin@modify.com
- Senha: admin123
