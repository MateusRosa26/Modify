// =====================================================
// TESTE DE ROLLBACK COM ERRO FORÇADO
// Força erros para verificar se rollback funciona
// =====================================================

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRollback() {
  console.log('🧪 TESTE DE ROLLBACK COM ERRO FORÇADO');
  console.log('====================================');

  const testEmail = `teste-rollback-${Date.now()}@example.com`;
  const testPassword = 'Teste123!@#';
  let createdUserId = null;

  try {
    console.log(`\n📧 Testando rollback com: ${testEmail}`);

    // PASSO 1: Criar usuário no Auth (sucesso)
    console.log('\n1️⃣ Criando usuário no Auth...');
    
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          username: testEmail,
          user_type: "DESIGNER",
        },
      },
    });

    if (authError) {
      console.log('❌ Erro no signUp:', authError.message);
      return { success: false, error: 'signUp failed' };
    }

    createdUserId = authData.user.id;
    console.log('✅ Usuário criado no Auth:', createdUserId);

    // PASSO 2: Forçar erro na inserção da tabela users
    console.log('\n2️⃣ Forçando erro na tabela users...');
    
    // Tentar inserir com dados inválidos para forçar erro
    const { error: insertError } = await supabase
      .from('users')
      .insert([
        {
          id: createdUserId,
          email: testEmail,
          username: testEmail,
          user_type: "DESIGNER",
          is_verified: false,
          is_email_verified: false,
          is_active: true,
          mp_connected: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          // Campo inválido para forçar erro
          invalid_field: "this_should_fail"
        },
      ]);

    if (insertError) {
      console.log('❌ Erro forçado na tabela users:', insertError.message);
      
      // TESTAR ROLLBACK
      console.log('\n3️⃣ Testando rollback...');
      
      try {
        // Tentar deletar usuário do Auth (como no código)
        const { error: deleteError } = await supabase.auth.admin.deleteUser(createdUserId);
        
        if (deleteError) {
          console.log('❌ Erro ao deletar usuário do Auth:', deleteError.message);
          return { success: false, error: 'rollback failed' };
        }
        
        console.log('✅ Rollback executado: usuário deletado do Auth');
        
        // Verificar se usuário foi realmente deletado
        const { data: checkUser, error: checkError } = await supabase.auth.getUser();
        
        if (checkError && checkError.message.includes('Invalid JWT')) {
          console.log('✅ Usuário foi deletado com sucesso');
          return { success: true, message: 'rollback funcionou' };
        } else {
          console.log('⚠️ Usuário pode não ter sido deletado completamente');
          return { success: false, error: 'rollback incomplete' };
        }
        
      } catch (rollbackError) {
        console.log('❌ Erro no rollback:', rollbackError.message);
        return { success: false, error: 'rollback error' };
      }
    } else {
      console.log('⚠️ Erro não foi forçado como esperado');
      return { success: false, error: 'error not forced' };
    }

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    return { success: false, error: error.message };
  } finally {
    // LIMPEZA EXTRA: Garantir que não há órfãos
    if (createdUserId) {
      console.log('\n🧹 Limpeza extra...');
      try {
        await supabase.from('users').delete().eq('id', createdUserId);
        console.log('✅ Limpeza extra executada');
      } catch (cleanupError) {
        console.log('⚠️ Erro na limpeza extra:', cleanupError.message);
      }
    }
  }
}

// Executar teste
testRollback().then(result => {
  if (result.success) {
    console.log('\n🎉 TESTE DE ROLLBACK: SUCESSO!');
    console.log('O rollback está funcionando corretamente!');
  } else {
    console.log('\n❌ TESTE DE ROLLBACK: FALHOU!');
    console.log('Erro:', result.error);
  }
});
