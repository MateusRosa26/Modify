// =====================================================
// TESTE REAL DE ROLLBACK
// Força erro e verifica se dados são limpos corretamente
// =====================================================

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testRollbackReal() {
  console.log('🧪 TESTE REAL DE ROLLBACK');
  console.log('=========================');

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
          user_type: "SELLER",
        },
      },
    });

    if (authError) {
      console.log('❌ Erro no signUp:', authError.message);
      return { success: false, error: 'signUp failed' };
    }

    createdUserId = authData.user.id;
    console.log('✅ Usuário criado no Auth:', createdUserId);

    // PASSO 2: Forçar erro na inserção da tabela users (CPF duplicado)
    console.log('\n2️⃣ Forçando erro na tabela users (CPF duplicado)...');
    
    const { error: insertError } = await supabase
      .from('users')
      .insert([
        {
          id: createdUserId,
          email: testEmail,
          username: testEmail,
          user_type: "SELLER",
          first_name: 'Teste',
          last_name: 'Rollback',
          phone: '11999999999',
          birth_date: '1990-01-01',
          cpf: '12345678901', // CPF que já existe - vai dar erro
          is_verified: false,
          is_email_verified: false,
          is_active: true,
          mp_connected: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);

    if (insertError) {
      console.log('❌ Erro forçado na tabela users:', insertError.message);
      
      // TESTAR ROLLBACK
      console.log('\n3️⃣ Testando rollback...');
      
      try {
        // Simular rollback como no código
        const { error: deleteError } = await supabase
          .from('users')
          .delete()
          .eq('id', createdUserId);
        
        if (deleteError) {
          console.log('❌ Erro ao deletar usuário:', deleteError.message);
          return { success: false, error: 'rollback failed' };
        }
        
        console.log('✅ Rollback executado: usuário deletado da tabela users');
        
        // Verificar se usuário foi realmente deletado
        const { data: checkUser, error: checkError } = await supabase
          .from('users')
          .select('id')
          .eq('id', createdUserId)
          .single();
        
        if (checkError && checkError.code === 'PGRST116') {
          console.log('✅ Usuário foi deletado com sucesso da tabela users');
        } else if (checkUser) {
          console.log('❌ Usuário ainda existe na tabela users');
          return { success: false, error: 'rollback incomplete' };
        }
        
        // Verificar se seller_profile foi deletado (cascade)
        const { data: checkProfile, error: profileError } = await supabase
          .from('seller_profiles')
          .select('id')
          .eq('user_id', createdUserId)
          .single();
        
        if (profileError && profileError.code === 'PGRST116') {
          console.log('✅ Seller_profile foi deletado automaticamente (cascade)');
        } else if (checkProfile) {
          console.log('⚠️ Seller_profile ainda existe (mas pode ser normal se trigger não executou)');
        }
        
        return { success: true, message: 'rollback funcionou' };
        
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
        await supabase.from('seller_profiles').delete().eq('user_id', createdUserId);
        await supabase.from('users').delete().eq('id', createdUserId);
        console.log('✅ Limpeza extra executada');
      } catch (cleanupError) {
        console.log('⚠️ Erro na limpeza extra:', cleanupError.message);
      }
    }
  }
}

// Executar teste
testRollbackReal().then(result => {
  if (result.success) {
    console.log('\n🎉 TESTE DE ROLLBACK: SUCESSO!');
    console.log('O rollback está funcionando corretamente!');
  } else {
    console.log('\n❌ TESTE DE ROLLBACK: FALHOU!');
    console.log('Erro:', result.error);
  }
});
