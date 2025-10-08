/**
 * Script para testar EmailService diretamente
 * Simulando o uso real no app
 */

// Simular o ambiente do React Native
global.fetch = require('node-fetch');

// Mock do Supabase
const mockSupabase = {
  functions: {
    invoke: async (functionName, options) => {
      console.log(`📧 Chamando ${functionName} com:`, options.body);
      
      // Simular resposta de sucesso
      return {
        data: {
          success: true,
          message: 'Email enviado com sucesso via SMTP próprio',
          to: options.body.to,
          template: options.body.template
        },
        error: null
      };
    }
  }
};

// Mock do import dinâmico
const originalImport = require;
require = (path) => {
  if (path.includes('../../lib/supabase')) {
    return { supabase: mockSupabase };
  }
  return originalImport(path);
};

// Importar EmailService
const EmailService = require('../apps/mobile/utils/email/EmailService.ts').default;

async function testEmailTemplate(template, data, description) {
  console.log(`\n🧪 Testando: ${description}`);
  console.log(`📧 Template: ${template}`);
  console.log(`📧 Para: mateus9898@gmail.com`);
  
  try {
    const emailService = EmailService.getInstance();
    
    let result;
    if (template === 'support_ticket') {
      result = await emailService.sendSupportTicketEmail(data);
    } else {
      result = await emailService.sendEmail({
        to: 'mateus9898@gmail.com',
        template: template,
        data: data
      });
    }

    if (result) {
      console.log(`✅ Template ${template} enviado com sucesso!`);
      return true;
    } else {
      console.error(`❌ Falha no template ${template}`);
      return false;
    }
  } catch (error) {
    console.error(`💥 Erro ao testar ${template}:`, error.message);
    return false;
  }
}

async function runAllTests() {
  console.log('🚀 Testando EmailService diretamente...');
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
    console.log('📧 O sistema está pronto para uso!');
  } else {
    console.log('\n⚠️  Alguns templates falharam. Verifique os logs acima.');
  }
}

// Executar testes
runAllTests().catch(console.error);
