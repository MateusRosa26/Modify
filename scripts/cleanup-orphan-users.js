// =====================================================
// SCRIPT DE LIMPEZA DE USUÁRIOS ÓRFÃOS
// Remove usuários que existem em auth.users mas não em public.users
// =====================================================

const { createClient } = require('@supabase/supabase-js');

// Configuração do Supabase
const supabaseUrl = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(supabaseUrl, supabaseKey);

async function cleanupOrphanUsers() {
  console.log('🧹 Iniciando limpeza de usuários órfãos...\n');
  
  try {
    // 1. Buscar usuários órfãos (existem em auth.users mas não em public.users)
    console.log('1️⃣ Buscando usuários órfãos...');
    
    const { data: orphanUsers, error: orphanError } = await supabase
      .rpc('get_orphan_users');
    
    if (orphanError) {
      console.log('❌ Erro ao buscar usuários órfãos:', orphanError.message);
      return;
    }

    if (!orphanUsers || orphanUsers.length === 0) {
      console.log('✅ Nenhum usuário órfão encontrado');
      return;
    }

    console.log(`🔍 Encontrados ${orphanUsers.length} usuários órfãos:`);
    orphanUsers.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.email} (ID: ${user.id})`);
    });

    // 2. Confirmar limpeza
    console.log('\n⚠️ ATENÇÃO: Esta operação irá deletar permanentemente os usuários órfãos.');
    console.log('Os usuários listados acima serão removidos do sistema.');
    
    // Em um ambiente real, você poderia adicionar uma confirmação aqui
    // const readline = require('readline');
    // const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    // const answer = await new Promise(resolve => rl.question('Deseja continuar? (y/N): ', resolve));
    // rl.close();
    
    // if (answer.toLowerCase() !== 'y') {
    //   console.log('❌ Operação cancelada');
    //   return;
    // }

    // 3. Deletar usuários órfãos
    console.log('\n2️⃣ Deletando usuários órfãos...');
    
    let deletedCount = 0;
    const errors = [];

    for (const user of orphanUsers) {
      try {
        // Deletar do auth.users (isso também remove da tabela auth.users)
        const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);
        
        if (deleteError) {
          console.log(`❌ Erro ao deletar ${user.email}:`, deleteError.message);
          errors.push(`${user.email}: ${deleteError.message}`);
        } else {
          console.log(`✅ Usuário órfão deletado: ${user.email}`);
          deletedCount++;
        }
      } catch (error) {
        console.log(`❌ Erro inesperado ao deletar ${user.email}:`, error.message);
        errors.push(`${user.email}: ${error.message}`);
      }
    }

    // 4. Relatório final
    console.log('\n📊 RELATÓRIO DE LIMPEZA:');
    console.log(`✅ Usuários órfãos deletados: ${deletedCount}`);
    console.log(`❌ Erros encontrados: ${errors.length}`);
    
    if (errors.length > 0) {
      console.log('\n❌ Erros detalhados:');
      errors.forEach(error => console.log(`   • ${error}`));
    }

    console.log('\n🎯 CONCLUSÃO:');
    if (deletedCount > 0) {
      console.log(`✅ Limpeza concluída: ${deletedCount} usuários órfãos removidos`);
    } else {
      console.log('ℹ️ Nenhum usuário órfão foi removido');
    }

  } catch (error) {
    console.error('❌ Erro geral na limpeza:', error.message);
  }
}

// Executar limpeza se chamado diretamente
if (require.main === module) {
  cleanupOrphanUsers().catch(console.error);
}

module.exports = { cleanupOrphanUsers };
