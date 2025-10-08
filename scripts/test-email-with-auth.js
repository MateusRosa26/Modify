/**
 * Script para testar templates de email com autenticação adequada
 * Usando a chave de serviço do Supabase
 */

const { createClient } = require('@supabase/supabase-js');

// Configuração do Supabase com chave de serviço
const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNjMzODIyOCwiZXhwIjoyMDUxOTE0MjI4fQ.7QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8QJ8';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function testEmailTemplate(template, data, description) {
  console.log(`\n🧪 Testando: ${description}`);
  console.log(`📧 Template: ${template}`);
  console.log(`📧 Para: mateus9898@gmail.com`);
  
  try {
    const { data: result, error } = await supabase.functions.invoke('send-email', {
      body: {
        to: 'mateus9898@gmail.com',
        template: template,
        data: data
      }
    });

    if (error) {
      console.error(`❌ Erro no template ${template}:`, error);
      return false;
    }

    if (result?.success) {
      console.log(`✅ Template ${template} enviado com sucesso!`);
      return true;
    } else {
      console.error(`❌ Falha no template ${template}:`, result);
      return false;
    }
  } catch (error) {
    console.error(`💥 Erro ao testar ${template}:`, error);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 Testando templates de email com autenticação...');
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

  // 2. Teste de Recuperação de Senha
  results.push(await testEmailTemplate(
    'password_reset',
    {
      email: 'mateus9898@gmail.com',
      code: '789012'
    },
    'Recuperação de Senha'
  ));

  // 3. Teste de Boas-vindas
  results.push(await testEmailTemplate(
    'welcome',
    {
      email: 'mateus9898@gmail.com',
      name: 'Mateus'
    },
    'Email de Boas-vindas'
  ));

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
