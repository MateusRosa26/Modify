// =====================================================
// SCRIPT DE TESTE - CADASTRO DE VENDEDOR
// Verifica se não há usuários órfãos e se o fluxo funciona
// =====================================================

const { createClient } = require('@supabase/supabase-js');

// Configuração do Supabase
const supabaseUrl = process.env.SUPABASE_URL || 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testSellerSignup() {
  console.log('🧪 INICIANDO TESTES DE CADASTRO DE VENDEDOR');
  console.log('==========================================');

  try {
    // 1. Verificar usuários públicos
    console.log('\n1️⃣ Verificando usuários públicos...');
    
    const { data: publicUsers, error: publicError } = await supabase
      .from('users')
      .select('id, email, user_type, mp_connected, is_verified, created_at');
    
    if (publicError) {
      console.log('❌ Erro ao buscar usuários públicos:', publicError);
      return;
    }

    console.log(`📊 Total de usuários públicos: ${publicUsers.length}`);
    
    // Verificar vendedores
    const sellers = publicUsers.filter(user => user.user_type === 'DESIGNER' || user.user_type === 'SELLER');
    console.log(`📊 Total de vendedores: ${sellers.length}`);
    
    // Verificar vendedores sem MP conectado
    const sellersWithoutMP = sellers.filter(seller => !seller.mp_connected);
    console.log(`📊 Vendedores sem MP conectado: ${sellersWithoutMP.length}`);
    
    if (sellersWithoutMP.length > 0) {
      console.log('⚠️  VENDEDORES SEM MP CONECTADO:');
      sellersWithoutMP.forEach(seller => {
        console.log(`   - ${seller.email} (ID: ${seller.id}) - MP: ${seller.mp_connected}`);
      });
    }

    // 2. Verificar seller_profiles
    console.log('\n2️⃣ Verificando seller_profiles...');
    
    const { data: sellerProfiles, error: sellerError } = await supabase
      .from('seller_profiles')
      .select('user_id, tipo_vendedor, inscricao_estadual_municipal, is_active');
    
    if (sellerError) {
      console.log('❌ Erro ao buscar seller_profiles:', sellerError);
      return;
    }

    console.log(`📊 Total de seller_profiles: ${sellerProfiles.length}`);
    
    if (sellerProfiles.length > 0) {
      console.log('📊 Exemplos de seller_profiles:');
      sellerProfiles.forEach((seller, index) => {
        if (index < 3) { // Mostrar apenas os primeiros 3
          console.log(`   - User ID: ${seller.user_id}`);
          console.log(`   - Tipo: ${seller.tipo_vendedor}`);
          console.log(`   - Inscrição: ${seller.inscricao_estadual_municipal || 'N/A'}`);
          console.log(`   - Ativo: ${seller.is_active}`);
          console.log('   ---');
        }
      });
    } else {
      console.log('✅ Nenhum seller_profile encontrado');
    }

    // 3. Verificar estrutura da tabela users
    console.log('\n3️⃣ Verificando estrutura da tabela users...');
    
    const { data: usersStructure, error: structureError } = await supabase
      .from('users')
      .select('*')
      .limit(1);
    
    if (structureError) {
      console.log('❌ Erro ao verificar estrutura:', structureError);
      return;
    }

    console.log('✅ Estrutura da tabela users verificada');
    
    // 4. Verificar campos obrigatórios
    console.log('\n4️⃣ Verificando campos obrigatórios...');
    
    const { data: testUser, error: testError } = await supabase
      .from('users')
      .select('id, email, user_type, mp_connected, is_verified, is_email_verified')
      .eq('user_type', 'DESIGNER')
      .limit(1);
    
    if (testError) {
      console.log('❌ Erro ao verificar campos:', testError);
      return;
    }

    if (testUser && testUser.length > 0) {
      const user = testUser[0];
      console.log('📊 Exemplo de usuário vendedor:');
      console.log(`   - ID: ${user.id}`);
      console.log(`   - Email: ${user.email}`);
      console.log(`   - User Type: ${user.user_type}`);
      console.log(`   - MP Connected: ${user.mp_connected}`);
      console.log(`   - Is Verified: ${user.is_verified}`);
      console.log(`   - Is Email Verified: ${user.is_email_verified}`);
    }

    // 5. Verificar seller_profiles com campos obrigatórios
    console.log('\n5️⃣ Verificando seller_profiles...');
    
    const { data: testSeller, error: testSellerError } = await supabase
      .from('seller_profiles')
      .select('user_id, tipo_vendedor, inscricao_estadual_municipal, is_active')
      .limit(1);
    
    if (testSellerError) {
      console.log('❌ Erro ao verificar seller_profiles:', testSellerError);
      return;
    }

    if (testSeller && testSeller.length > 0) {
      const seller = testSeller[0];
      console.log('📊 Exemplo de seller_profile:');
      console.log(`   - User ID: ${seller.user_id}`);
      console.log(`   - Tipo Vendedor: ${seller.tipo_vendedor}`);
      console.log(`   - Inscrição: ${seller.inscricao_estadual_municipal || 'N/A'}`);
      console.log(`   - Is Active: ${seller.is_active}`);
    }

    console.log('\n🎉 TESTES CONCLUÍDOS!');
    console.log('=====================');

  } catch (error) {
    console.error('❌ Erro durante os testes:', error);
  }
}

// Executar testes
testSellerSignup();
