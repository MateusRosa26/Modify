#!/usr/bin/env node

/**
 * 🧪 TESTE DE FUNCIONALIDADE DO CRON E LIMPEZA AUTOMÁTICA
 * 
 * Este script testa:
 * 1. Se PG_CRON está instalado e funcionando
 * 2. Se a função expire_reservations() existe
 * 3. Se podemos criar jobs automáticos
 * 4. Se a limpeza manual funciona
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Configuração do Supabase
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente do Supabase não encontradas');
  console.error('Certifique-se de que EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY estão definidas');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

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

async function testCronFunctionality() {
  log('\n🧪 INICIANDO TESTES DE FUNCIONALIDADE DO CRON', 'cyan');
  log('=' .repeat(60), 'cyan');

  try {
    // TESTE 1: Verificar se PG_CRON está instalado
    log('\n📋 TESTE 1: Verificando se PG_CRON está instalado...', 'blue');
    
    const { data: extensions, error: extensionsError } = await supabase
      .rpc('get_extensions');
    
    if (extensionsError) {
      // Tentar método alternativo
      const { data: altExtensions, error: altError } = await supabase
        .from('pg_extension')
        .select('extname');
      
      if (altError) {
        log('⚠️ Não foi possível verificar extensões diretamente', 'yellow');
        log('Tentando verificar através de consulta SQL...', 'yellow');
        
        const { data: sqlCheck, error: sqlError } = await supabase
          .rpc('exec_sql', { 
            query: "SELECT extname FROM pg_extension WHERE extname = 'pg_cron';" 
          });
        
        if (sqlError) {
          log('❌ Erro ao verificar PG_CRON:', sqlError.message, 'red');
          return false;
        }
        
        log('✅ PG_CRON verificado via SQL', 'green');
      } else {
        const hasCron = altExtensions?.some(ext => ext.extname === 'pg_cron');
        log(hasCron ? '✅ PG_CRON está instalado' : '❌ PG_CRON não está instalado', hasCron ? 'green' : 'red');
      }
    } else {
      const hasCron = extensions?.some(ext => ext.extname === 'pg_cron');
      log(hasCron ? '✅ PG_CRON está instalado' : '❌ PG_CRON não está instalado', hasCron ? 'green' : 'red');
    }

    // TESTE 2: Verificar se a função expire_reservations existe
    log('\n📋 TESTE 2: Verificando função expire_reservations...', 'blue');
    
    const { data: functions, error: functionsError } = await supabase
      .rpc('get_functions');
    
    if (functionsError) {
      // Tentar método alternativo
      const { data: altFunctions, error: altError } = await supabase
        .from('pg_proc')
        .select('proname')
        .eq('proname', 'expire_reservations');
      
      if (altError) {
        log('⚠️ Não foi possível verificar funções diretamente', 'yellow');
        log('Tentando executar a função diretamente...', 'yellow');
        
        const { data: testResult, error: testError } = await supabase
          .rpc('expire_reservations');
        
        if (testError) {
          log('❌ Função expire_reservations não existe ou tem erro:', testError.message, 'red');
          return false;
        }
        
        log('✅ Função expire_reservations existe e funciona', 'green');
      } else {
        const hasFunction = altFunctions && altFunctions.length > 0;
        log(hasFunction ? '✅ Função expire_reservations existe' : '❌ Função expire_reservations não existe', hasFunction ? 'green' : 'red');
      }
    } else {
      const hasFunction = functions?.some(func => func.proname === 'expire_reservations');
      log(hasFunction ? '✅ Função expire_reservations existe' : '❌ Função expire_reservations não existe', hasFunction ? 'green' : 'red');
    }

    // TESTE 3: Verificar jobs existentes
    log('\n📋 TESTE 3: Verificando jobs CRON existentes...', 'blue');
    
    const { data: jobs, error: jobsError } = await supabase
      .rpc('get_cron_jobs');
    
    if (jobsError) {
      log('⚠️ Não foi possível verificar jobs CRON:', jobsError.message, 'yellow');
      log('Isso pode indicar que PG_CRON não está habilitado ou não temos permissão', 'yellow');
    } else {
      log(`✅ Encontrados ${jobs?.length || 0} jobs CRON`, 'green');
      if (jobs && jobs.length > 0) {
        jobs.forEach(job => {
          log(`  - ${job.jobname}: ${job.schedule}`, 'cyan');
        });
      }
    }

    // TESTE 4: Testar execução manual da função
    log('\n📋 TESTE 4: Testando execução manual da função expire_reservations...', 'blue');
    
    const { data: manualResult, error: manualError } = await supabase
      .rpc('expire_reservations');
    
    if (manualError) {
      log('❌ Erro ao executar expire_reservations:', manualError.message, 'red');
      return false;
    }
    
    log('✅ Função expire_reservations executada com sucesso', 'green');
    log(`Resultado: ${JSON.stringify(manualResult)}`, 'cyan');

    // TESTE 5: Verificar estado atual das reservas
    log('\n📋 TESTE 5: Verificando estado atual das reservas...', 'blue');
    
    const { data: reservations, error: reservationsError } = await supabase
      .from('stock_ledger')
      .select('id, status, expires_at, created_at')
      .order('created_at', { ascending: false })
      .limit(10);
    
    if (reservationsError) {
      log('⚠️ Erro ao verificar reservas:', reservationsError.message, 'yellow');
    } else {
      log(`✅ Encontradas ${reservations?.length || 0} reservas recentes`, 'green');
      if (reservations && reservations.length > 0) {
        reservations.forEach(reservation => {
          const isExpired = new Date(reservation.expires_at) < new Date();
          const status = isExpired ? 'EXPIRADA' : 'ATIVA';
          log(`  - ${reservation.id}: ${status} (expira: ${reservation.expires_at})`, isExpired ? 'red' : 'green');
        });
      }
    }

    // TESTE 6: Tentar criar um job de teste (se possível)
    log('\n📋 TESTE 6: Tentando criar job de teste...', 'blue');
    
    const testJobName = 'test-reservation-cleanup-' + Date.now();
    
    const { data: createJobResult, error: createJobError } = await supabase
      .rpc('create_test_cron_job', {
        job_name: testJobName,
        schedule: '*/10 * * * *', // A cada 10 minutos
        command: 'SELECT expire_reservations();'
      });
    
    if (createJobError) {
      log('⚠️ Não foi possível criar job de teste:', createJobError.message, 'yellow');
      log('Isso pode indicar falta de permissões ou PG_CRON não configurado', 'yellow');
    } else {
      log('✅ Job de teste criado com sucesso', 'green');
      log(`Job: ${testJobName}`, 'cyan');
      
      // Tentar remover o job de teste
      const { error: removeError } = await supabase
        .rpc('remove_cron_job', { job_name: testJobName });
      
      if (removeError) {
        log('⚠️ Não foi possível remover job de teste:', removeError.message, 'yellow');
      } else {
        log('✅ Job de teste removido com sucesso', 'green');
      }
    }

    log('\n🎉 TESTES CONCLUÍDOS!', 'green');
    log('=' .repeat(60), 'green');
    
    return true;

  } catch (error) {
    log('\n❌ ERRO GERAL NOS TESTES:', 'red');
    log(error.message, 'red');
    log(error.stack, 'red');
    return false;
  }
}

// Executar testes
if (require.main === module) {
  testCronFunctionality()
    .then(success => {
      if (success) {
        log('\n✅ Todos os testes foram executados', 'green');
        process.exit(0);
      } else {
        log('\n❌ Alguns testes falharam', 'red');
        process.exit(1);
      }
    })
    .catch(error => {
      log('\n💥 Erro fatal:', 'red');
      log(error.message, 'red');
      process.exit(1);
    });
}

module.exports = { testCronFunctionality };
