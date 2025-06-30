#!/usr/bin/env node

/**
 * Fix Workspaces Dependencies
 * Resolve problemas de hoisting e dependências em monorepos
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Cores para output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ️  ${msg}${colors.reset}`),
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠️  ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  title: (msg) => console.log(`${colors.magenta}🔧 ${msg}${colors.reset}`),
};

function runCommand(command, options = {}) {
  try {
    const result = execSync(command, { 
      stdio: options.silent ? 'pipe' : 'inherit', 
      encoding: 'utf8',
      ...options 
    });
    return { success: true, output: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function fixWebDependencies() {
  log.title('Corrigindo dependências da aplicação Web...');
  
  const webDir = path.join(process.cwd(), 'apps', 'web');
  
  if (!fs.existsSync(webDir)) {
    log.error('Diretório apps/web não encontrado');
    return false;
  }
  
  // Limpar node_modules e lock files
  log.info('Limpando cache de dependências...');
  
  const webNodeModules = path.join(webDir, 'node_modules');
  const webLockFile = path.join(webDir, 'package-lock.json');
  
  if (fs.existsSync(webNodeModules)) {
    fs.rmSync(webNodeModules, { recursive: true, force: true });
  }
  
  if (fs.existsSync(webLockFile)) {
    fs.unlinkSync(webLockFile);
  }
  
  // Reinstalar dependências específicas da web
  log.info('Reinstalando dependências da aplicação web...');
  const result = runCommand('npm install', { cwd: webDir });
  
  if (!result.success) {
    log.warning('Tentando com --legacy-peer-deps...');
    const legacyResult = runCommand('npm install --legacy-peer-deps', { cwd: webDir });
    
    if (!legacyResult.success) {
      log.error('Falha ao instalar dependências da web');
      return false;
    }
  }
  
  log.success('Dependências da web instaladas');
  return true;
}

function fixMobileDependencies() {
  log.title('Corrigindo dependências da aplicação Mobile...');
  
  const mobileDir = path.join(process.cwd(), 'apps', 'mobile');
  
  if (!fs.existsSync(mobileDir)) {
    log.warning('Diretório apps/mobile não encontrado, pulando...');
    return true;
  }
  
  // Limpar node_modules e lock files
  const mobileNodeModules = path.join(mobileDir, 'node_modules');
  const mobileLockFile = path.join(mobileDir, 'package-lock.json');
  
  if (fs.existsSync(mobileNodeModules)) {
    fs.rmSync(mobileNodeModules, { recursive: true, force: true });
  }
  
  if (fs.existsSync(mobileLockFile)) {
    fs.unlinkSync(mobileLockFile);
  }
  
  // Reinstalar dependências específicas do mobile
  log.info('Reinstalando dependências da aplicação mobile...');
  const result = runCommand('npm install --legacy-peer-deps', { cwd: mobileDir });
  
  if (!result.success) {
    log.error('Falha ao instalar dependências do mobile');
    return false;
  }
  
  log.success('Dependências do mobile instaladas');
  return true;
}

function fixTurboConfig() {
  log.title('Verificando configuração do Turbo...');
  
  const turboConfigPath = path.join(process.cwd(), 'turbo.json');
  
  if (!fs.existsSync(turboConfigPath)) {
    log.warning('turbo.json não encontrado');
    return false;
  }
  
  try {
    const turboConfig = JSON.parse(fs.readFileSync(turboConfigPath, 'utf8'));
    
    // Verificar se a configuração tem as opções necessárias
    if (!turboConfig.pipeline.dev.env) {
      turboConfig.pipeline.dev.env = ["NODE_ENV"];
    }
    
    // Adicionar configuração específica para resolver problemas de hoisting
    if (!turboConfig.globalEnv) {
      turboConfig.globalEnv = ["NODE_ENV"];
    }
    
    fs.writeFileSync(turboConfigPath, JSON.stringify(turboConfig, null, 2));
    log.success('Configuração do Turbo atualizada');
    
  } catch (error) {
    log.error('Erro ao atualizar turbo.json:', error.message);
    return false;
  }
  
  return true;
}

function createNextjsSymlink() {
  log.title('Criando symlinks para resolver problemas de hoisting...');
  
  const webDir = path.join(process.cwd(), 'apps', 'web');
  const webNodeModules = path.join(webDir, 'node_modules');
  const rootNodeModules = path.join(process.cwd(), 'node_modules');
  
  // Criar diretório node_modules local se não existir
  if (!fs.existsSync(webNodeModules)) {
    fs.mkdirSync(webNodeModules, { recursive: true });
  }
  
  // Lista de dependências críticas que precisam estar locais
  const criticalDeps = ['next', 'react', 'react-dom', '@types/react', '@types/react-dom'];
  
  for (const dep of criticalDeps) {
    const rootDepPath = path.join(rootNodeModules, dep);
    const localDepPath = path.join(webNodeModules, dep);
    
    if (fs.existsSync(rootDepPath) && !fs.existsSync(localDepPath)) {
      try {
        // No Windows, usar junction ao invés de symlink para diretórios
        if (process.platform === 'win32') {
          runCommand(`mklink /J "${localDepPath}" "${rootDepPath}"`, { silent: true });
        } else {
          fs.symlinkSync(rootDepPath, localDepPath, 'dir');
        }
        log.success(`Symlink criado: ${dep}`);
      } catch (error) {
        log.warning(`Não foi possível criar symlink para ${dep}: ${error.message}`);
      }
    }
  }
}

async function main() {
  console.log('');
  log.title('🔧 Correção de Dependências do Workspace');
  log.error('⚠️  ATENÇÃO: Este script pode causar loops infinitos!');
  log.warning('Use apenas se necessário e sob supervisão.');
  console.log('');
  
  // 1. Limpar e reinstalar dependências da web
  const webFixed = fixWebDependencies();
  console.log('');
  
  // 2. Limpar e reinstalar dependências do mobile
  const mobileFixed = fixMobileDependencies();
  console.log('');
  
  // 3. Corrigir configuração do Turbo
  fixTurboConfig();
  console.log('');
  
  // 4. Criar symlinks necessários
  createNextjsSymlink();
  console.log('');
  
  if (webFixed) {
    log.success('🎉 Correção concluída!');
    console.log('');
    log.info('Agora você pode tentar:');
    console.log('1. npm run dev:web  # Testar aplicação web');
    console.log('2. npm run dev:all  # Testar todos os serviços');
    console.log('');
  } else {
    log.error('Algumas correções falharam. Verifique os logs acima.');
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main }; 