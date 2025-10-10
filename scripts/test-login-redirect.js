// =====================================================
// SCRIPT DE TESTE - LÓGICA DE LOGIN
// Testa se vendedores sem MP são redirecionados corretamente
// =====================================================

const { createClient } = require('@supabase/supabase-js');

// Configuração do Supabase
const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLoginLogic() {
  console.log('🧪 TESTANDO LÓGICA DE LOGIN');
  console.log('==========================');

  try {
    // 1. Buscar vendedores existentes
    console.log('\n1️⃣ Buscando vendedores existentes...');
    
    const { data: sellers, error: sellersError } = await supabase
      .from('users')
      .select('id, email, user_type, mp_connected, is_verified')
      .in('user_type', ['SELLER', 'DESIGNER']);
    
    if (sellersError) {
      console.log('❌ Erro ao buscar vendedores:', sellersError);
      return;
    }

    console.log(`📊 Total de vendedores: ${sellers.length}`);
    
    sellers.forEach((seller, index) => {
      console.log(`\n📋 Vendedor ${index + 1}:`);
      console.log(`   - Email: ${seller.email}`);
      console.log(`   - User Type: ${seller.user_type}`);
      console.log(`   - MP Connected: ${seller.mp_connected}`);
      console.log(`   - Is Verified: ${seller.is_verified}`);
      
      // Simular lógica de login
      if (seller.user_type === 'SELLER' || seller.user_type === 'DESIGNER') {
        if (!seller.mp_connected) {
          console.log(`   🔄 AÇÃO: Redirecionar para /seller-signup-step3`);
        } else {
          console.log(`   ✅ AÇÃO: Redirecionar para /seller-dashboard`);
        }
      }
    });

    // 2. Verificar seller_profiles correspondentes
    console.log('\n2️⃣ Verificando seller_profiles...');
    
    for (const seller of sellers) {
      const { data: profile, error: profileError } = await supabase
        .from('seller_profiles')
        .select('tipo_vendedor, inscricao_estadual_municipal, is_active')
        .eq('user_id', seller.id)
        .single();
      
      if (profileError) {
        console.log(`❌ Erro ao buscar perfil de ${seller.email}:`, profileError);
      } else {
        console.log(`📊 Perfil de ${seller.email}:`);
        console.log(`   - Tipo: ${profile.tipo_vendedor}`);
        console.log(`   - Inscrição: ${profile.inscricao_estadual_municipal || 'N/A'}`);
        console.log(`   - Ativo: ${profile.is_active}`);
      }
    }

    // 3. Teste de simulação de login
    console.log('\n3️⃣ Simulando fluxo de login...');
    
    for (const seller of sellers) {
      console.log(`\n🔐 Simulando login de ${seller.email}:`);
      
      // Verificar se email foi validado
      if (!seller.is_verified) {
        console.log(`   🔄 Redirecionar para /verify-email`);
        continue;
      }
      
      // Verificar tipo de usuário
      if (seller.user_type === 'SELLER' || seller.user_type === 'DESIGNER') {
        if (!seller.mp_connected) {
          console.log(`   🔄 Redirecionar para /seller-signup-step3 (conectar MP)`);
        } else {
          console.log(`   ✅ Redirecionar para /seller-dashboard`);
        }
      } else {
        console.log(`   🏠 Redirecionar para /home`);
      }
    }

    console.log('\n🎉 TESTE DE LOGIN CONCLUÍDO!');
    console.log('============================');

  } catch (error) {
    console.error('❌ Erro durante os testes:', error);
  }
}

// Executar testes
testLoginLogic();
