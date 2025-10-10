// Teste simples de conexão
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ubbihsxoyvkprmtaqile.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM';

const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  console.log('🧪 Teste simples de conexão');
  
  const { data, error } = await supabase
    .from('users')
    .select('id, email, user_type, mp_connected')
    .eq('user_type', 'SELLER');
  
  if (error) {
    console.log('❌ Erro:', error);
  } else {
    console.log('✅ Dados:', data);
    console.log('📊 Total:', data.length);
  }
}

test();
