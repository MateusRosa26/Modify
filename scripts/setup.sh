#!/bin/bash

# Modify Setup Script - Node.js Backend
# Configura o ambiente de desenvolvimento completo

set -e

echo "🚀 Configurando ambiente Modify..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para imprimir com cores
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    print_error "Node.js não encontrado. Instale Node.js 18+ primeiro."
    exit 1
fi

# Verificar versão do Node.js
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js versão 18+ é necessária. Versão atual: $(node -v)"
    exit 1
fi

print_status "Node.js $(node -v) encontrado"

# Verificar se PostgreSQL está instalado
if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL não encontrado. Instale PostgreSQL 12+ para usar o backend."
    print_info "Continuando sem configuração de banco..."
    SKIP_DB=true
else
    print_status "PostgreSQL encontrado"
    SKIP_DB=false
fi

# Instalar dependências do projeto principal
print_info "Instalando dependências do projeto principal..."
npm install
print_status "Dependências do projeto principal instaladas"

# Configurar backend Node.js
print_info "Configurando backend Node.js..."
cd backendNode

# Instalar dependências do backend
npm install
print_status "Dependências do backend instaladas"

# Configurar variáveis de ambiente
if [ ! -f .env ]; then
    print_info "Criando arquivo .env..."
    
    # Gerar JWT secret
    JWT_SECRET=$(openssl rand -base64 32)
    
    cat > .env << EOF
# Configuração do Servidor
NODE_ENV=development
PORT=3333

# Configuração do Banco de Dados PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=modify_db
DB_USER=postgres
DB_PASS=password

# JWT Secret
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRES_IN=7d

# URLs do Frontend
FRONTEND_URL=http://localhost:3000

# Upload de Arquivos
UPLOAD_PATH=uploads/
MAX_FILE_SIZE=10485760

# Email (opcional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Redis (opcional)
REDIS_URL=redis://localhost:6379

# Logs
LOG_LEVEL=info
EOF
    
    print_status "Arquivo .env criado"
else
    print_info "Arquivo .env já existe"
fi

# Configurar banco de dados (se PostgreSQL estiver disponível)
if [ "$SKIP_DB" = false ]; then
    print_info "Configurando banco de dados..."
    
    # Criar banco de dados
    createdb modify_db 2>/dev/null || print_warning "Banco modify_db já existe ou erro ao criar"
    
    # Executar migrações
    if npm run migrate 2>/dev/null; then
        print_status "Migrações executadas com sucesso"
        
        # Executar seeds
        if npm run seed 2>/dev/null; then
            print_status "Seeds executados com sucesso"
        else
            print_warning "Erro ao executar seeds (opcional)"
        fi
    else
        print_warning "Erro ao executar migrações. Configure o banco manualmente."
    fi
else
    print_warning "Configuração de banco pulada. Configure PostgreSQL e execute:"
    print_info "cd backendNode && npm run migrate && npm run seed"
fi

cd ..

# Criar diretórios necessários
print_info "Criando diretórios necessários..."
mkdir -p backendNode/uploads
mkdir -p backendNode/logs
print_status "Diretórios criados"

# Configurar Git hooks (se git estiver disponível)
if command -v git &> /dev/null && [ -d .git ]; then
    print_info "Configurando Git hooks..."
    npx husky install 2>/dev/null || print_warning "Erro ao configurar husky"
    print_status "Git hooks configurados"
fi

echo ""
print_status "🎉 Configuração concluída!"
echo ""
print_info "Para iniciar o desenvolvimento:"
echo "1. npm run dev (inicia frontend + packages)"
echo "2. npm run dev:backend (inicia apenas backend)"
echo "3. Acesse http://localhost:3000 (web) ou http://localhost:3333/health (API)"
echo ""

if [ "$SKIP_DB" = true ]; then
    print_warning "⚠️  Lembre-se de configurar PostgreSQL para usar o backend completo"
fi

print_info "📚 Documentação completa: README.md" 