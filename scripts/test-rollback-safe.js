// =====================================================
// TESTE DE ROLLBACK SEGURO
// Verifica se rollback deleta apenas o usuário sendo criado
// =====================================================

const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://ubbihsxoyvkprmtaqile.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM'
);

async function testRollbackSafe() {
  console.log('🧪 TESTE DE ROLLBACK SEGURO');
  console.log('============================');

  const testEmail = `teste-rollback-safe-${Date.now()}@example.com`;
  const testPassword = 'Teste123!@#';
  let createdUserId = null;

  try {
    console.log(`\n📧 Testando rollback seguro com: ${testEmail}`);

    // VERIFICAR USUÁRIO EXISTENTE ANTES
    console.log('\n1️⃣ Verificando usuário existente com CPF duplicado...');
    
    const { data: existingUsers, error: existingError } = await supabase
      .from('users')
      .select('id, email, cpf, first_name, last_name')
      .eq('cpf', '12345678901');
    
    if (existingError || !existingUsers || existingUsers.length === 0) {
      console.log('❌ Erro ao buscar usuário existente:', existingError?.message || 'Nenhum usuário encontrado');
      return { success: false, error: 'existing user not found' };
    }
    
    const existingUser = existingUsers[0];
    console.log('✅ Usuário existente encontrado:');
    console.log(`   - ID: ${existingUser.id}`);
    console.log(`   - Email: ${existingUser.email}`);
    console.log(`   - CPF: ${existingUser.cpf}`);
    console.log(`   - Nome: ${existingUser.first_name} ${existingUser.last_name}`);

    // PASSO 2: Criar usuário no Auth (sucesso)
    console.log('\n2️⃣ Criando usuário no Auth...');
    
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

    // PASSO 3: Forçar erro na inserção da tabela users (CPF duplicado)
    console.log('\n3️⃣ Forçando erro na tabela users (CPF duplicado)...');
    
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
      console.log('\n4️⃣ Testando rollback...');
      
      try {
        // Simular rollback como no código
        const { error: deleteError } = await supabase
          .from('users')
          .delete()
          .eq('id', createdUserId); // IMPORTANTE: Deleta apenas pelo ID do usuário sendo criado
        
        if (deleteError) {
          console.log('❌ Erro ao deletar usuário:', deleteError.message);
          return { success: false, error: 'rollback failed' };
        }
        
        console.log('✅ Rollback executado: usuário deletado da tabela users');
        
        // VERIFICAR SE USUÁRIO EXISTENTE AINDA EXISTE
        console.log('\n5️⃣ Verificando se usuário existente ainda existe...');
        
        const { data: checkExisting, error: checkExistingError } = await supabase
          .from('users')
          .select('id, email, cpf, first_name, last_name')
          .eq('id', existingUser.id)
          .single();
        
        if (checkExistingError) {
          console.log('❌ ERRO CRÍTICO: Usuário existente foi deletado!');
          console.log('❌ Rollback deletou usuário errado!');
          return { success: false, error: 'rollback deleted wrong user' };
        }
        
        console.log('✅ Usuário existente ainda existe:');
        console.log(`   - ID: ${checkExisting.id}`);
        console.log(`   - Email: ${checkExisting.email}`);
        console.log(`   - CPF: ${checkExisting.cpf}`);
        console.log(`   - Nome: ${checkExisting.first_name} ${checkExisting.last_name}`);
        
        // VERIFICAR SE USUÁRIO SENDO CRIADO FOI DELETADO
        console.log('\n6️⃣ Verificando se usuário sendo criado foi deletado...');
        
        const { data: checkNew, error: checkNewError } = await supabase
          .from('users')
          .select('id')
          .eq('id', createdUserId)
          .single();
        
        if (checkNewError && checkNewError.code === 'PGRST116') {
          console.log('✅ Usuário sendo criado foi deletado corretamente');
        } else if (checkNew) {
          console.log('❌ Usuário sendo criado ainda existe');
          return { success: false, error: 'rollback incomplete' };
        }
        
        console.log('\n🎉 ROLLBACK SEGURO: FUNCIONANDO CORRETAMENTE!');
        console.log('✅ Deletou apenas o usuário sendo criado');
        console.log('✅ Manteve usuário existente intacto');
        
        return { success: true, message: 'rollback safe and working' };
        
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
testRollbackSafe().then(result => {
  if (result.success) {
    console.log('\n🎉 TESTE DE ROLLBACK SEGURO: SUCESSO!');
    console.log('O rollback está funcionando de forma segura!');
  } else {
    console.log('\n❌ TESTE DE ROLLBACK SEGURO: FALHOU!');
    console.log('Erro:', result.error);
  }
});
