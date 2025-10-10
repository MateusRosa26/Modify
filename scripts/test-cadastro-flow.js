// =====================================================
// TESTE COMPLETO DO FLUXO DE CADASTRO
// Simula o fluxo completo para verificar se funciona
// =====================================================

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testCadastroFlow() {
  console.log('🧪 TESTE COMPLETO DO FLUXO DE CADASTRO');
  console.log('=====================================');

  const testEmail = `teste-${Date.now()}@example.com`;
  const testPassword = 'Teste123!@#';

  try {
    console.log(`\n📧 Testando cadastro com email: ${testEmail}`);

    // PASSO 1: Criar usuário básico
    console.log('\n1️⃣ PASSO 1: Criando usuário básico...');
    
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
      console.log('❌ Erro no signUp:', authError);
      return;
    }

    if (!authData.user) {
      console.log('❌ Usuário não foi criado no Auth');
      return;
    }

    console.log('✅ Usuário criado no Auth:', authData.user.id);

    // Criar registro na tabela users
    const { error: insertError } = await supabase
      .from('users')
      .insert([
        {
          id: authData.user.id,
          email: testEmail,
          username: testEmail,
          user_type: "DESIGNER",
          is_verified: false,
          is_email_verified: false,
          is_active: true,
          mp_connected: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);

    if (insertError) {
      console.log('❌ Erro ao inserir na tabela users:', insertError);
      return;
    }

    console.log('✅ Usuário inserido na tabela users');

    // Criar seller_profile básico
    const { error: profileError } = await supabase
      .from('seller_profiles')
      .insert([
        {
          user_id: authData.user.id,
          tipo_vendedor: 'PESSOA_FISICA',
          is_verified: false,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);

    if (profileError) {
      console.log('❌ Erro ao criar perfil de vendedor:', profileError);
      return;
    }

    console.log('✅ Seller_profile criado');

    // PASSO 2: Atualizar dados completos
    console.log('\n2️⃣ PASSO 2: Atualizando dados completos...');

    const { error: updateUserError } = await supabase
      .from('users')
      .update({
        first_name: 'Teste',
        last_name: 'Usuario',
        phone: '11999999999',
        birth_date: '1990-01-01',
        updated_at: new Date().toISOString(),
      })
      .eq('id', authData.user.id);

    if (updateUserError) {
      console.log('❌ Erro ao atualizar usuário:', updateUserError);
      return;
    }

    const { error: updateProfileError } = await supabase
      .from('seller_profiles')
      .update({
        brand_name: 'Teste Usuario',
        razao_social: 'Teste Usuario',
        store_address: 'Rua Teste, 123',
        cpf: '12345678901',
        endereco_completo: 'Rua Teste, 123',
        cep: '01234567',
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', authData.user.id);

    if (updateProfileError) {
      console.log('❌ Erro ao atualizar perfil:', updateProfileError);
      return;
    }

    console.log('✅ Dados completos atualizados');

    // PASSO 3: Conectar Mercado Pago
    console.log('\n3️⃣ PASSO 3: Conectando Mercado Pago...');

    const { error: mpError } = await supabase
      .from('users')
      .update({
        mp_connected: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', authData.user.id);

    if (mpError) {
      console.log('❌ Erro ao conectar MP:', mpError);
      return;
    }

    console.log('✅ Mercado Pago conectado');

    // VERIFICAÇÃO FINAL
    console.log('\n4️⃣ VERIFICAÇÃO FINAL...');

    const { data: finalUser, error: finalError } = await supabase
      .from('users')
      .select('id, email, user_type, mp_connected, is_verified')
      .eq('id', authData.user.id)
      .single();

    if (finalError) {
      console.log('❌ Erro na verificação final:', finalError);
      return;
    }

    console.log('📊 Usuário final:');
    console.log(`   - Email: ${finalUser.email}`);
    console.log(`   - User Type: ${finalUser.user_type}`);
    console.log(`   - MP Connected: ${finalUser.mp_connected}`);
    console.log(`   - Is Verified: ${finalUser.is_verified}`);

    // LIMPEZA: Deletar usuário de teste
    console.log('\n🧹 Limpando dados de teste...');
    
    await supabase
      .from('seller_profiles')
      .delete()
      .eq('user_id', authData.user.id);
    
    await supabase
      .from('users')
      .delete()
      .eq('id', authData.user.id);

    console.log('✅ Dados de teste removidos');

    console.log('\n🎉 TESTE COMPLETO BEM-SUCEDIDO!');
    console.log('O fluxo de cadastro está funcionando perfeitamente!');

  } catch (error) {
    console.error('❌ Erro durante o teste:', error);
  }
}

testCadastroFlow();
