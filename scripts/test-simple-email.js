/**
 * Teste simples de email usando fetch direto
 */

async function testEmail() {
  console.log('🧪 Testando envio de email simples...');
  
  try {
    const response = await fetch('https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/send-email', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzYzMzgyMjgsImV4cCI6MjA1MTkxNDIyOH0.7QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        to: 'mateus9898@gmail.com',
        template: 'verification',
        data: {
          email: 'mateus9898@gmail.com',
          token: 'test-token-123',
          fallbackCode: '123456'
        }
      })
    });

    console.log('📧 Status:', response.status);
    console.log('📧 Status Text:', response.statusText);
    
    const result = await response.text();
    console.log('📧 Response:', result);
    
    if (response.ok) {
      console.log('✅ Email enviado com sucesso!');
    } else {
      console.log('❌ Falha no envio do email');
    }
    
  } catch (error) {
    console.error('💥 Erro:', error.message);
  }
}

testEmail();
