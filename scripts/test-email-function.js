/**
 * Script para testar a Edge Function de email
 * Execute este script para diagnosticar problemas
 */

const testEmailFunction = async () => {
  try {
    console.log('🧪 Testando Edge Function de email...');
    
    // Dados de teste
    const testData = {
      to: 'teste@example.com',
      template: 'verification',
      data: {
        email: 'teste@example.com',
        token: 'test-token-123',
        fallbackCode: '123456'
      }
    };
    
    // URL da Edge Function
    const functionUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/send-email';
    
    console.log('📧 Dados de teste:', testData);
    console.log('🔗 URL da função:', functionUrl);
    
    const response = await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_ANON_KEY' // Substitua pela sua anon key
      },
      body: JSON.stringify(testData)
    });
    
    console.log('📊 Status da resposta:', response.status);
    console.log('📋 Headers da resposta:', Object.fromEntries(response.headers.entries()));
    
    const result = await response.text();
    console.log('📄 Resposta da função:', result);
    
    if (response.ok) {
      console.log('✅ Edge Function funcionando corretamente!');
    } else {
      console.log('❌ Erro na Edge Function:', result);
    }
    
  } catch (error) {
    console.error('💥 Erro ao testar função:', error);
  }
};

// Executar teste
testEmailFunction();

