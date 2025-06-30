#!/usr/bin/env node

/**
 * Modify Project - Initial Setup Script
 * Configura o ambiente de desenvolvimento completo em qualquer plataforma
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const crypto = require('crypto');

// Cores para output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

// Funções de output colorido
const log = {
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  title: (msg) => console.log(`${colors.magenta}${colors.bright}🚀 ${msg}${colors.reset}`),
  step: (msg) => console.log(`${colors.cyan}📦 ${msg}${colors.reset}`)
};

// Função para executar comandos de forma segura
function runCommand(command, options = {}) {
  try {
    const result = execSync(command, { 
      stdio: options.silent ? 'pipe' : 'inherit', 
      encoding: 'utf8',
      ...options 
    });
    return { success: true, output: result };
  } catch (error) {
    return { success: false, error: error.message, output: error.stdout };
  }
}

// Verificar se um comando existe
function commandExists(command) {
  try {
    execSync(`${process.platform === 'win32' ? 'where' : 'which'} ${command}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

// Verificar versão do Node.js
function checkNodeVersion() {
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
  
  if (majorVersion < 18) {
    log.error(`Node.js versão 18+ é necessária. Versão atual: ${nodeVersion}`);
    process.exit(1);
  }
  
  log.success(`Node.js ${nodeVersion} encontrado`);
  return true;
}

// Verificar se PostgreSQL está disponível
function checkPostgreSQL() {
  if (commandExists('psql')) {
    log.success('PostgreSQL encontrado');
    return true;
  } else {
    log.warning('PostgreSQL não encontrado. Instale PostgreSQL 12+ para usar o backend completo.');
    log.info('Continuando sem configuração de banco...');
    return false;
  }
}

// Instalar dependências do projeto principal
function installMainDependencies() {
  log.step('Instalando dependências do projeto principal...');
  
  // Tentar instalação normal primeiro
  let result = runCommand('npm install', { silent: true });
  
  if (!result.success) {
    log.warning('Instalação normal falhou, tentando com --legacy-peer-deps...');
    result = runCommand('npm install --legacy-peer-deps');
    
    if (!result.success) {
      log.error('Falha ao instalar dependências do projeto principal');
      log.error(result.error);
      process.exit(1);
    }
  }
  
  log.success('Dependências do projeto principal instaladas');
}

// Configurar backend
function setupBackend() {
  log.step('Configurando backend...');
  
  const backendDir = path.join(process.cwd(), 'backend');
  
  if (!fs.existsSync(backendDir)) {
    log.error('Diretório backend não encontrado');
    return false;
  }
  
  // Instalar dependências do backend
  log.info('Instalando dependências do backend...');
  const result = runCommand('npm install', { cwd: backendDir });
  
  if (!result.success) {
    log.error('Falha ao instalar dependências do backend');
    return false;
  }
  
  log.success('Dependências do backend instaladas');
  
  // Criar arquivo .env se não existir
  const envPath = path.join(backendDir, '.env');
  if (!fs.existsSync(envPath)) {
    log.info('Criando arquivo .env...');
    
    const jwtSecret = crypto.randomBytes(32).toString('base64');
    
    const envContent = `# Configuração do Servidor
NODE_ENV=development
PORT=3333

# Configuração do Banco de Dados PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=modify_db
DB_USER=postgres
DB_PASS=password

# JWT Secret
JWT_SECRET=${jwtSecret}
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
`;
    
    fs.writeFileSync(envPath, envContent);
    log.success('Arquivo .env criado');
  } else {
    log.info('Arquivo .env já existe');
  }
  
  // Criar diretórios necessários
  const uploadsDir = path.join(backendDir, 'uploads');
  const logsDir = path.join(backendDir, 'logs');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }
  
  log.success('Diretórios do backend criados');
  return true;
}

// Configurar banco de dados
function setupDatabase(hasPostgreSQL) {
  if (!hasPostgreSQL) {
    log.warning('PostgreSQL não disponível, pulando configuração de banco');
    return false;
  }
  
  log.step('Configurando banco de dados...');
  
  const backendDir = path.join(process.cwd(), 'backend');
  
  // Criar banco de dados
  log.info('Criando banco de dados...');
  const createDbResult = runCommand('createdb modify_db', { silent: true });
  
  if (!createDbResult.success) {
    log.warning('Banco modify_db já existe ou erro ao criar');
  } else {
    log.success('Banco modify_db criado');
  }
  
  // Executar migrações
  log.info('Executando migrações...');
  const migrateResult = runCommand('npm run migrate', { cwd: backendDir, silent: true });
  
  if (migrateResult.success) {
    log.success('Migrações executadas com sucesso');
    
    // Executar seeds
    log.info('Executando seeds...');
    const seedResult = runCommand('npm run seed', { cwd: backendDir, silent: true });
    
    if (seedResult.success) {
      log.success('Seeds executados com sucesso');
    } else {
      log.warning('Erro ao executar seeds (opcional)');
    }
  } else {
    log.warning('Erro ao executar migrações. Configure o banco manualmente.');
    return false;
  }
  
  return true;
}

// Configurar Git hooks
function setupGitHooks() {
  if (commandExists('git') && fs.existsSync('.git')) {
    log.step('Configurando Git hooks...');
    const result = runCommand('npx husky install', { silent: true });
    
    if (result.success) {
      log.success('Git hooks configurados');
    } else {
      log.warning('Erro ao configurar husky');
    }
  }
}

// Função principal
async function main() {
  console.log('');
  log.title('Configuração Inicial - Projeto Modify');
  console.log('');
  
  // Verificações iniciais
  checkNodeVersion();
  const hasPostgreSQL = checkPostgreSQL();
  
  console.log('');
  
  // Instalação de dependências
  installMainDependencies();
  
  console.log('');
  
  // Configuração do backend
  const backendConfigured = setupBackend();
  
  console.log('');
  
  // Configuração do banco de dados
  if (backendConfigured) {
    setupDatabase(hasPostgreSQL);
    console.log('');
  }
  
  // Configuração do Git
  setupGitHooks();
  
  console.log('');
  
  // Configuração específica de dependências das apps
  log.step('Configurando dependências dos apps...');
  
  // Instalar dependências da web app diretamente
  const webDir = path.join(process.cwd(), 'apps', 'web');
  if (fs.existsSync(webDir)) {
    log.info('Instalando dependências da web app...');
    const webResult = runCommand('npm install --legacy-peer-deps', { cwd: webDir, silent: true });
    
    if (webResult.success) {
      log.success('Dependências da web app instaladas');
    } else {
      log.warning('Erro ao instalar dependências da web app');
    }
  }
  
  // Instalar dependências da mobile app diretamente
  const mobileDir = path.join(process.cwd(), 'apps', 'mobile');
  if (fs.existsSync(mobileDir)) {
    log.info('Instalando dependências da mobile app...');
    const mobileResult = runCommand('npm install --legacy-peer-deps', { cwd: mobileDir, silent: true });
    
    if (mobileResult.success) {
      log.success('Dependências da mobile app instaladas');
    } else {
      log.warning('Erro ao instalar dependências da mobile app');
    }
  }
  
  console.log('');
  log.success('🎉 Configuração concluída!');
  console.log('');
  
  // Instruções finais
  log.info('Para iniciar o desenvolvimento:');
  console.log('');
  console.log('1. Iniciar todos os serviços:');
  console.log('   npm run dev:all');
  console.log('');
  console.log('2. Ou iniciar individualmente:');
  console.log('   npm run dev:backend  # Backend (API)');
  console.log('   npm run dev:web      # Aplicação Web (sem loops!)');
  console.log('   npm run dev:mobile   # Aplicação Mobile');
  console.log('');
  console.log('3. URLs de acesso:');
  console.log('   🌐 Web: http://localhost:3001');
  console.log('   🔗 API: http://localhost:3333');
  console.log('   📱 Mobile: Escaneie QR code no terminal');
  console.log('');
  console.log('4. Testar integração:');
  console.log('   npm run test:integration');
  console.log('');
  console.log('💡 Se tiver problemas, NÃO use npm run fix:workspaces');
  console.log('   (pode causar loops infinitos)');
  console.log('');
  
  if (!hasPostgreSQL) {
    log.warning('⚠️  Lembre-se de configurar PostgreSQL para usar o backend completo');
    console.log('   Após instalar PostgreSQL, execute:');
    console.log('   cd backend && npm run migrate && npm run seed');
    console.log('');
  }
  
  log.info('📚 Documentação completa: README.md e QUICK_START.md');
}

// Executar script
if (require.main === module) {
  main().catch((error) => {
    log.error('Erro durante a configuração:');
    console.error(error);
    process.exit(1);
  });
}

module.exports = { main }; 