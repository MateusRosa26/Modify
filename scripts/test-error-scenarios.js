// =====================================================
// TESTE DE CENÁRIOS DE ERRO
// Testa diferentes tipos de erro para verificar tratamento
// =====================================================

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testErrorScenarios() {
  console.log('🧪 TESTE DE CENÁRIOS DE ERRO');
  console.log('===========================');

  const scenarios = [
    {
      name: 'Email inválido',
      email: 'email-invalido',
      password: 'Teste123!@#',
      expectedError: 'email'
    },
    {
      name: 'Senha fraca',
      email: 'teste@example.com',
      password: '123',
      expectedError: 'password'
    },
    {
      name: 'Email duplicado',
      email: 'warquaze@gmail.com', // Email que já existe
      password: 'Teste123!@#',
      expectedError: 'duplicate'
    }
  ];

  let successCount = 0;
  let totalScenarios = scenarios.length;

  for (let i = 0; i < scenarios.length; i++) {
    const scenario = scenarios[i];
    console.log(`\n${i + 1}️⃣ Testando: ${scenario.name}`);
    console.log(`   Email: ${scenario.email}`);
    console.log(`   Senha: ${scenario.password}`);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: scenario.email,
        password: scenario.password,
        options: {
          data: {
            username: scenario.email,
            user_type: "DESIGNER",
          },
        },
      });

      if (authError) {
        console.log(`   ❌ Erro esperado: ${authError.message}`);
        
        // Verificar se é o tipo de erro esperado
        if (scenario.expectedError === 'email' && authError.message.includes('email')) {
          console.log(`   ✅ Erro de email detectado corretamente`);
          successCount++;
        } else if (scenario.expectedError === 'password' && authError.message.includes('password')) {
          console.log(`   ✅ Erro de senha detectado corretamente`);
          successCount++;
        } else if (scenario.expectedError === 'duplicate' && authError.message.includes('already')) {
          console.log(`   ✅ Erro de duplicação detectado corretamente`);
          successCount++;
        } else {
          console.log(`   ⚠️ Erro inesperado: ${authError.message}`);
        }
      } else {
        console.log(`   ⚠️ Não houve erro (inesperado)`);
        
        // Se criou usuário, deletar para não deixar órfão
        if (authData.user) {
          try {
            await supabase.auth.admin.deleteUser(authData.user.id);
            console.log(`   🧹 Usuário de teste removido`);
          } catch (deleteError) {
            console.log(`   ⚠️ Erro ao remover usuário de teste: ${deleteError.message}`);
          }
        }
      }

    } catch (error) {
      console.log(`   ❌ Erro inesperado: ${error.message}`);
    }
  }

  console.log(`\n📊 RESULTADOS:`);
  console.log(`   Cenários testados: ${totalScenarios}`);
  console.log(`   Sucessos: ${successCount}`);
  console.log(`   Taxa de sucesso: ${((successCount / totalScenarios) * 100).toFixed(1)}%`);

  if (successCount === totalScenarios) {
    console.log('\n🎉 TODOS OS CENÁRIOS DE ERRO FUNCIONARAM!');
    return { success: true, message: 'error handling working' };
  } else {
    console.log('\n⚠️ ALGUNS CENÁRIOS DE ERRO FALHARAM!');
    return { success: false, message: 'some error scenarios failed' };
  }
}

// Executar teste
testErrorScenarios().then(result => {
  if (result.success) {
    console.log('\n✅ TESTE DE CENÁRIOS DE ERRO: SUCESSO!');
  } else {
    console.log('\n❌ TESTE DE CENÁRIOS DE ERRO: FALHOU!');
  }
});
