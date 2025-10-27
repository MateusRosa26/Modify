#!/usr/bin/env node

/**
 * 🧪 TESTE SIMPLES DE CRON E LIMPEZA AUTOMÁTICA
 * 
 * Este script usa MCP Supabase para testar:
 * 1. Se a função expire_reservations() existe e funciona
 * 2. Estado atual das reservas
 * 3. Se podemos criar jobs CRON
 */

// Cores para logs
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

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testCronWithMCP() {
  log('\n🧪 TESTE DE CRON E LIMPEZA AUTOMÁTICA', 'cyan');
  log('=' .repeat(50), 'cyan');
  
  // Este script será executado via MCP Supabase
  log('\n📋 Para executar este teste:', 'blue');
  log('1. Execute as funções SQL de teste no Supabase', 'yellow');
  log('2. Use MCP Supabase para testar as funções', 'yellow');
  log('3. Verifique os logs do sistema', 'yellow');
  
  log('\n🔧 COMANDOS PARA EXECUTAR:', 'blue');
  log('', 'reset');
  
  log('-- 1. Verificar se PG_CRON está instalado:', 'green');
  log('SELECT * FROM pg_extension WHERE extname = \'pg_cron\';', 'cyan');
  log('', 'reset');
  
  log('-- 2. Verificar funções relacionadas a reservas:', 'green');
  log('SELECT proname FROM pg_proc WHERE proname LIKE \'%reservation%\' OR proname LIKE \'%expire%\';', 'cyan');
  log('', 'reset');
  
  log('-- 3. Verificar jobs CRON existentes:', 'green');
  log('SELECT * FROM cron.job;', 'cyan');
  log('', 'reset');
  
  log('-- 4. Testar função expire_reservations:', 'green');
  log('SELECT expire_reservations();', 'cyan');
  log('', 'reset');
  
  log('-- 5. Verificar estado das reservas:', 'green');
  log('SELECT COUNT(*) as total, COUNT(*) FILTER (WHERE status = \'ACTIVE\' AND expires_at > NOW()) as active, COUNT(*) FILTER (WHERE status = \'ACTIVE\' AND expires_at <= NOW()) as expired FROM stock_ledger;', 'cyan');
  log('', 'reset');
  
  log('-- 6. Criar job de limpeza automática:', 'green');
  log('SELECT cron.schedule(\'auto-cleanup-reservations\', \'*/5 * * * *\', \'SELECT expire_reservations();\');', 'cyan');
  log('', 'reset');
  
  log('-- 7. Verificar se job foi criado:', 'green');
  log('SELECT * FROM cron.job WHERE jobname = \'auto-cleanup-reservations\';', 'cyan');
  log('', 'reset');
  
  log('🎯 RESULTADOS ESPERADOS:', 'blue');
  log('✅ PG_CRON deve estar instalado', 'green');
  log('✅ Função expire_reservations deve existir', 'green');
  log('✅ Job de limpeza deve ser criado com sucesso', 'green');
  log('✅ Reservas expiradas devem ser limpas', 'green');
  log('', 'reset');
  
  log('⚠️ SE ALGO FALHAR:', 'yellow');
  log('- PG_CRON não instalado: Usar limpeza manual no checkout', 'yellow');
  log('- Função não existe: Verificar se expire_reservations() foi criada', 'yellow');
  log('- Permissões: Verificar se usuário tem acesso ao cron', 'yellow');
  log('', 'reset');
}

// Executar
if (require.main === module) {
  testCronWithMCP()
    .then(() => {
      log('\n✅ Script de teste criado!', 'green');
      log('Execute os comandos SQL acima no Supabase para testar.', 'blue');
    })
    .catch(error => {
      log('\n❌ Erro:', error.message, 'red');
    });
}

module.exports = { testCronWithMCP };
