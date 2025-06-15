const http = require('http');

async function testEndpoint(url, name) {
  return new Promise((resolve) => {
    const request = http.get(url, (res) => {
      console.log(`✅ ${name}: Status ${res.statusCode}`);
      resolve(true);
    });
    
    request.on('error', (err) => {
      console.log(`❌ ${name}: ${err.message}`);
      resolve(false);
    });
    
    request.setTimeout(5000, () => {
      console.log(`⏰ ${name}: Timeout`);
      request.destroy();
      resolve(false);
    });
  });
}

async function runTests() {
  console.log('🧪 Testando serviços...\n');
  
  const backendOk = await testEndpoint('http://localhost:3333/health', 'Backend (3333)');
  const webOk = await testEndpoint('http://localhost:3001', 'Web App (3001)');
  const webOk2 = await testEndpoint('http://localhost:3002', 'Web App (3002)');
  const webOk3 = await testEndpoint('http://localhost:3003', 'Web App (3003)');
  const webOk4 = await testEndpoint('http://localhost:3004', 'Web App (3004)');
  const webOk5 = await testEndpoint('http://localhost:3005', 'Web App (3005)');
  
  console.log('\n📊 Resumo:');
  console.log(`Backend: ${backendOk ? '✅ Online' : '❌ Offline'}`);
  console.log(`Web App: ${(webOk || webOk2 || webOk3 || webOk4 || webOk5) ? '✅ Online' : '❌ Offline'}`);
  
  if (backendOk) {
    console.log('\n🎯 URLs para testar:');
    console.log('• Backend API: http://localhost:3333/api');
    console.log('• Health Check: http://localhost:3333/health');
  }
  
  if (webOk || webOk2 || webOk3 || webOk4 || webOk5) {
    console.log('• Web App: Verifique qual porta está ativa acima');
    console.log('• Páginas: /welcome, /login, /signup, /dashboard');
  }
}

runTests(); 