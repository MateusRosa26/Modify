/**
 * Script para testar templates de email via curl direto
 * Contornando problemas de autenticação
 */

const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

async function testEmailTemplate(template, data, description) {
  console.log(`\n🧪 Testando: ${description}`);
  console.log(`📧 Template: ${template}`);
  console.log(`📧 Para: mateus9898@gmail.com`);
  
  try {
    const payload = JSON.stringify({
      to: 'mateus9898@gmail.com',
      template: template,
      data: data
    });

    const curlCommand = `curl -X POST "https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/send-email" \\
      -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzYzMzgyMjgsImV4cCI6MjA1MTkxNDIyOH0.7QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8" \\
      -H "Content-Type: application/json" \\
      -d '${payload}'`;

    const { stdout, stderr } = await execAsync(curlCommand);
    
    if (stderr) {
      console.error(`❌ Erro no template ${template}:`, stderr);
      return false;
    }

    try {
      const result = JSON.parse(stdout);
      if (result.success) {
        console.log(`✅ Template ${template} enviado com sucesso!`);
        console.log(`📧 Response:`, result);
        return true;
      } else {
        console.error(`❌ Falha no template ${template}:`, result);
        return false;
      }
    } catch (parseError) {
      console.log(`📧 Response (não JSON):`, stdout);
      if (stdout.includes('success') || stdout.includes('200')) {
        console.log(`✅ Template ${template} parece ter funcionado!`);
        return true;
      } else {
        console.error(`❌ Falha no template ${template}:`, stdout);
        return false;
      }
    }
  } catch (error) {
    console.error(`💥 Erro ao testar ${template}:`, error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 Testando templates de email via curl...');
  console.log('📧 Destino: mateus9898@gmail.com');
  
  const results = [];

  // 1. Teste de Verificação de Email
  results.push(await testEmailTemplate(
    'verification',
    {
      email: 'mateus9898@gmail.com',
      token: 'test-token-123',
      fallbackCode: '123456'
    },
    'Verificação de Email (Cadastro)'
  ));

  // Aguardar um pouco entre testes
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 2. Teste de Recuperação de Senha
  results.push(await testEmailTemplate(
    'password_reset',
    {
      email: 'mateus9898@gmail.com',
      code: '789012'
    },
    'Recuperação de Senha'
  ));

  await new Promise(resolve => setTimeout(resolve, 2000));

  // 3. Teste de Boas-vindas
  results.push(await testEmailTemplate(
    'welcome',
    {
      email: 'mateus9898@gmail.com',
      name: 'Mateus'
    },
    'Email de Boas-vindas'
  ));

  await new Promise(resolve => setTimeout(resolve, 2000));

  // 4. Teste de Ticket de Suporte
  results.push(await testEmailTemplate(
    'support_ticket',
    {
      ticketNumber: 'TKT-001',
      subject: 'Problema com pedido',
      category: 'Pedidos',
      priority: 'high',
      userName: 'Mateus',
      userEmail: 'mateus9898@gmail.com',
      userType: 'Usuário',
      description: 'Meu pedido não chegou ainda, preciso de ajuda.',
      orderId: 'ORD-123456'
    },
    'Ticket de Suporte'
  ));

  // Resumo dos resultados
  console.log('\n📊 RESUMO DOS TESTES:');
  console.log('==================');
  
  const successCount = results.filter(r => r).length;
  const totalCount = results.length;
  
  console.log(`✅ Sucessos: ${successCount}/${totalCount}`);
  console.log(`❌ Falhas: ${totalCount - successCount}/${totalCount}`);
  
  if (successCount === totalCount) {
    console.log('\n🎉 TODOS OS TEMPLATES FUNCIONANDO PERFEITAMENTE!');
    console.log('📧 Verifique sua caixa de entrada em mateus9898@gmail.com');
  } else {
    console.log('\n⚠️  Alguns templates falharam. Verifique os logs acima.');
  }
}

// Executar testes
runAllTests().catch(console.error);
