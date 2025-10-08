/**
 * Script para testar a API do Resend diretamente
 * Substitua YOUR_API_KEY pela sua API Key do Resend
 */

const testResendAPI = async () => {
  try {
    console.log('🧪 Testando API do Resend...');
    
    // Substitua pela sua API Key do Resend
    const API_KEY = 're_xxxxxxxxx'; // SUBSTITUA AQUI
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'noreply@modifybr.com',
        to: ['teste@example.com'],
        subject: 'Teste Resend API',
        html: '<p>Teste de envio via Resend API</p>',
        text: 'Teste de envio via Resend API'
      })
    });
    
    console.log('📊 Status:', response.status);
    console.log('📋 Headers:', Object.fromEntries(response.headers.entries()));
    
    const result = await response.text();
    console.log('📄 Resposta:', result);
    
    if (response.ok) {
      console.log('✅ API Key do Resend está funcionando!');
    } else {
      console.log('❌ Erro na API do Resend:', result);
    }
    
  } catch (error) {
    console.error('💥 Erro ao testar API:', error);
  }
};

// Executar teste
testResendAPI();

