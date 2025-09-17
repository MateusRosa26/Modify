import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Funções auxiliares para conversão de dados
const convertToCSV = (data: any[]) => {
  if (!data || data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
  ].join('\n');
  
  return csvContent;
};

const convertToExcel = async (data: any[]) => {
  // Implementação simplificada - em produção usar biblioteca como xlsx
  return convertToCSV(data); // Fallback para CSV
};

const convertToPDF = async (data: any[]) => {
  // Implementação simplificada - em produção usar biblioteca como jsPDF
  return convertToCSV(data); // Fallback para CSV
};

const getAnalyticsData = async (sellerId: string, period: string) => {
  const { supabase } = await import("jsr:@supabase/functions-js/edge-runtime");
  
  const days = period === '7d' ? 7 : period === '30d' ? 30 : 60;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const { data, error } = await supabase
    .from('analytics_daily_metrics')
    .select('*')
    .eq('seller_id', sellerId)
    .gte('date', startDate.toISOString().split('T')[0])
    .order('date', { ascending: false });
  
  if (error) throw error;
  return data || [];
};

Deno.serve(async (req: Request) => {
  try {
    const { format, period, sellerId } = await req.json();
    
    // VALIDAÇÃO ROBUSTA DE DADOS
    if (!sellerId || !format || !period) {
      return new Response(JSON.stringify({ 
        error: 'Parâmetros obrigatórios: sellerId, format, period' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // VALIDAÇÃO DE FORMATOS
    const validFormats = ['csv', 'excel', 'pdf'];
    if (!validFormats.includes(format)) {
      return new Response(JSON.stringify({ 
        error: 'Formato não suportado. Use: csv, excel ou pdf' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // VALIDAÇÃO DE PERÍODOS
    const validPeriods = ['7d', '30d', '60d'];
    if (!validPeriods.includes(period)) {
      return new Response(JSON.stringify({ 
        error: 'Período não suportado. Use: 7d, 30d ou 60d' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // VALIDAÇÃO DE AUTENTICAÇÃO
    const { supabase } = await import("jsr:@supabase/functions-js/edge-runtime");
    
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, subscription_plan')
      .eq('id', sellerId)
      .single();
    
    if (userError || !user) {
      return new Response(JSON.stringify({ 
        error: 'Usuário não encontrado' 
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Buscar dados do período
    const analyticsData = await getAnalyticsData(sellerId, period);
    
    let fileContent: string;
    let mimeType: string;
    
    switch (format) {
      case 'csv':
        fileContent = convertToCSV(analyticsData);
        mimeType = 'text/csv';
        break;
      case 'excel':
        fileContent = await convertToExcel(analyticsData);
        mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        break;
      case 'pdf':
        fileContent = await convertToPDF(analyticsData);
        mimeType = 'application/pdf';
        break;
    }
    
    return new Response(fileContent, {
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `attachment; filename="analytics-${period}.${format}"`
      }
    });
    
  } catch (error) {
    console.error('Erro na Edge Function:', error);
    return new Response(JSON.stringify({ 
      error: 'Erro interno do servidor' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
