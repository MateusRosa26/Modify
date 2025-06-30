# 📋 Scripts do Projeto Modify

Esta pasta contém scripts úteis para configuração e teste do projeto.

## 🚀 Scripts Disponíveis

### `setup-initial.js` ⭐ **RECOMENDADO**
Script de configuração inicial multiplataforma em JavaScript.

**Uso:**
```bash
npm run setup:initial
```

**O que faz:**
- ✅ Verifica versão do Node.js (18+)
- ✅ Detecta PostgreSQL automaticamente
- ✅ Instala dependências (com fallback para --legacy-peer-deps)
- ✅ Configura backend e cria arquivo .env
- ✅ Instala dependências das apps localmente (sem symlinks!)
- ✅ Evita loops infinitos no desenvolvimento
- ✅ Cria diretórios necessários
- ✅ Configura banco de dados (se PostgreSQL disponível)
- ✅ Configura Git hooks
- ✅ **Funciona em Windows, Linux e macOS**

---

### `setup.sh`
Script de configuração para sistemas Unix/Linux.

**Uso:**
```bash
./scripts/setup.sh
```

**Requisitos:**
- Bash shell
- Sistema Unix/Linux/macOS

---

### `setup.ps1`
Script de configuração para Windows PowerShell (tem problemas de sintaxe).

**Status:** ⚠️ Descontinuado - Use `setup-initial.js`

---

### `test-integration.js`
Script de teste de integração dos serviços.

**Uso:**
```bash
npm run test:integration
```

**O que testa:**
- ✅ Saúde do backend (API)
- ✅ Funcionamento da aplicação web
- ✅ Registro de usuários
- ✅ Conectividade entre serviços

---

### `fix-workspaces.js` ⚠️ **DESCONTINUADO**
Script para resolver problemas de dependências em workspaces/monorepos.

**Status:** ❌ **NÃO USE** - Pode causar loops infinitos!

**Uso:** (Apenas para casos específicos)
```bash
npm run fix:workspaces
```

**⚠️ ATENÇÃO:**
- ❌ Pode causar loops infinitos no Next.js
- ❌ Cria symlinks problemáticos
- ❌ Causa problemas de file watching
- ✅ **Use `npm run setup:initial` ao invés**

**Se tiver problemas, use:**
```bash
cd apps/web && npm install --legacy-peer-deps
```

---

## 🎯 Fluxo Recomendado

### 1. Configuração Inicial (Primeira vez)
```bash
# Script recomendado - funciona em qualquer plataforma
npm run setup:initial
```

### 2. Iniciar Desenvolvimento
```bash
# Iniciar todos os serviços
npm run dev:all

# OU iniciar individualmente
npm run dev:backend  # Backend API
npm run dev:web      # Aplicação Web  
npm run dev:mobile   # Aplicação Mobile
```

### 3. Testar Integração
```bash
npm run test:integration
```

---

## 🔧 Comandos Úteis do Package.json

```bash
# Configuração
npm run setup:initial    # Configuração inicial completa
npm run setup           # Instalação básica de dependências

# Desenvolvimento
npm run dev:all         # Todos os serviços
npm run dev:web         # Apenas web
npm run dev:mobile      # Apenas mobile
npm run dev:backend     # Apenas backend

# Banco de dados
npm run db:migrate      # Executar migrações
npm run db:seed         # Executar seeds
npm run db:reset        # Resetar banco completo

# Testes e qualidade
npm run test:integration # Teste de integração
npm run lint            # Verificar código
npm run format          # Formatar código
npm run type-check      # Verificar tipos

# Build e produção
npm run build           # Build todos os projetos
npm run start:prod      # Iniciar em produção
```

---

## 📊 URLs de Acesso Após Setup

- 🌐 **Web App**: http://localhost:3001
- 🔗 **API Backend**: http://localhost:3333
- 📊 **API Health**: http://localhost:3333/health
- 📱 **Mobile**: Escaneie QR code no terminal do Expo

---

## ❓ Resolução de Problemas

### ⚡ Erro "Next.js package not found" / Turbopack crashes
**Causa:** Problemas de hoisting em workspaces

**Solução:**
```bash
npm run fix:workspaces
```

### Backend não inicia
```bash
cd backend
npm install
npm start
```

### Conflitos de dependência
```bash
npm install --legacy-peer-deps
# OU usar o fix completo
npm run fix:workspaces
```

### Web app não carrega / Dependências não encontradas
```bash
# Solução rápida
npm run fix:workspaces

# OU manual
npm run clean:web
npm run fix:workspaces
npm run dev:web
```

### Banco de dados não conecta
1. Verifique se PostgreSQL está instalado
2. Configure as credenciais no arquivo `backend/.env`
3. Execute migrações: `npm run db:migrate`

### Mobile não conecta
- Verifique se está na mesma rede WiFi
- Use: `expo start --tunnel` se necessário

---

## 🎉 Próximos Passos

Após executar `npm run setup:initial`, você estará pronto para desenvolver!

Consulte também:
- [QUICK_START.md](../QUICK_START.md) - Guia de início rápido
- [README.md](../README.md) - Documentação principal
- [TESTING_GUIDE.md](../TESTING_GUIDE.md) - Guia de testes 