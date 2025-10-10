// =====================================================
// TESTE COMPLETO DO FLUXO SEM ABRIR O APP
// Simula o fluxo completo para verificar se funciona
// =====================================================

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testCompleteFlow() {
  console.log('🧪 TESTE COMPLETO DO FLUXO');
  console.log('=========================');

  const testEmail = `teste-flow-${Date.now()}@example.com`;
  const testPassword = 'Teste123!@#';
  const testCPF = `${Date.now().toString().slice(-11)}`;
  let createdUserId = null;

  try {
    console.log(`\n📧 Testando fluxo completo com: ${testEmail}`);

    // PASSO 1: Simular criação de usuário (como no app)
    console.log('\n1️⃣ PASSO 1: Criando usuário...');
    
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

    if (!authData.user) {
      console.log('❌ Usuário não foi criado no Auth');
      return { success: false, error: 'no user created' };
    }

    createdUserId = authData.user.id;
    console.log('✅ Usuário criado no Auth:', createdUserId);

    // Inserir na tabela users (como no app)
    const { error: insertError } = await supabase
      .from('users')
      .insert([
        {
          id: createdUserId,
          email: testEmail,
          username: testEmail,
          user_type: "SELLER",
          first_name: 'Teste',
          last_name: 'Usuario',
          phone: '11999999999',
          birth_date: '1990-01-01',
          cpf: testCPF,
          is_verified: false,
          is_email_verified: false,
          is_active: true,
          mp_connected: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);

    if (insertError) {
      console.log('❌ Erro ao inserir na tabela users:', insertError.message);
      return { success: false, error: 'users insert failed' };
    }

    console.log('✅ Usuário inserido na tabela users');

    // Seller_profile é criado automaticamente pelo trigger
    console.log('✅ Seller_profile será criado automaticamente pelo trigger');

    // PASSO 2: Simular atualização de dados (como no app)
    console.log('\n2️⃣ PASSO 2: Atualizando dados...');

    const { error: updateUserError } = await supabase
      .from('users')
      .update({
        first_name: 'Teste',
        last_name: 'Usuario',
        phone: '11999999999',
        birth_date: '1990-01-01',
        updated_at: new Date().toISOString(),
      })
      .eq('id', createdUserId);

    if (updateUserError) {
      console.log('❌ Erro ao atualizar usuário:', updateUserError.message);
      return { success: false, error: 'user update failed' };
    }

    const { error: updateProfileError } = await supabase
      .from('seller_profiles')
      .update({
        brand_name: 'Teste Usuario',
        endereco_completo: 'Rua Teste, 123',
        cep: '01234567',
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', createdUserId);

    if (updateProfileError) {
      console.log('❌ Erro ao atualizar seller_profile:', updateProfileError.message);
      return { success: false, error: 'seller_profile update failed' };
    }

    console.log('✅ Dados atualizados');

    // PASSO 3: Simular conexão MP (como no app)
    console.log('\n3️⃣ PASSO 3: Conectando MP...');

    const { error: mpError } = await supabase
      .from('users')
      .update({
        mp_connected: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', createdUserId);

    if (mpError) {
      console.log('❌ Erro ao conectar MP:', mpError.message);
      return { success: false, error: 'mp connection failed' };
    }

    console.log('✅ MP conectado');

    // VERIFICAÇÃO FINAL
    console.log('\n4️⃣ VERIFICAÇÃO FINAL...');

    const { data: finalUser, error: finalError } = await supabase
      .from('users')
      .select('id, email, user_type, mp_connected, first_name, last_name')
      .eq('id', createdUserId)
      .single();

    if (finalError) {
      console.log('❌ Erro na verificação final:', finalError.message);
      return { success: false, error: 'final verification failed' };
    }

    const { data: finalProfile, error: profileFinalError } = await supabase
      .from('seller_profiles')
      .select('tipo_vendedor, brand_name, cpf, endereco_completo')
      .eq('user_id', createdUserId)
      .single();

    if (profileFinalError) {
      console.log('❌ Erro na verificação do perfil:', profileFinalError.message);
      return { success: false, error: 'profile verification failed' };
    }

    console.log('📊 DADOS FINAIS:');
    console.log(`   - Email: ${finalUser.email}`);
    console.log(`   - Nome: ${finalUser.first_name} ${finalUser.last_name}`);
    console.log(`   - MP Connected: ${finalUser.mp_connected}`);
    console.log(`   - Tipo Vendedor: ${finalProfile.tipo_vendedor}`);
    console.log(`   - CPF: ${finalProfile.cpf}`);

    return { success: true, userId: createdUserId };

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
    return { success: false, error: error.message };
  } finally {
    // LIMPEZA: Sempre limpar dados de teste
    if (createdUserId) {
      console.log('\n🧹 Limpando dados de teste...');
      try {
        await supabase.from('seller_profiles').delete().eq('user_id', createdUserId);
        await supabase.from('users').delete().eq('id', createdUserId);
        console.log('✅ Dados de teste removidos');
      } catch (cleanupError) {
        console.log('⚠️ Erro na limpeza:', cleanupError.message);
      }
    }
  }
}

// Executar teste
testCompleteFlow().then(result => {
  if (result.success) {
    console.log('\n🎉 TESTE COMPLETO: SUCESSO!');
    console.log('O fluxo está funcionando corretamente!');
  } else {
    console.log('\n❌ TESTE COMPLETO: FALHOU!');
    console.log('Erro:', result.error);
  }
});
