import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async (req: Request) => {
  try {
    // 1. VALIDAÇÃO DE SEGURANÇA - Verificar método HTTP
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Método não permitido. Use POST.' 
      }), {
        status: 405,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 2. VALIDAÇÃO DE SEGURANÇA - Verificar headers de autorização
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Token de autorização necessário' 
      }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 3. VALIDAÇÃO DE SEGURANÇA - Verificar Content-Type
    const contentType = req.headers.get('Content-Type');
    if (!contentType || !contentType.includes('application/json')) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Content-Type deve ser application/json' 
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { supabase } = await import("jsr:@supabase/functions-js/edge-runtime");
    
    console.log("🧹 Iniciando limpeza de dados antigos");
    
    // 1. Limpar eventos com mais de 7 dias em lotes para performance
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    let eventsDeleted = 0;
    let batchSize = 1000;
    let hasMoreEvents = true;
    
    while (hasMoreEvents) {
      // Buscar IDs de eventos antigos em lotes
      const { data: oldEvents, error: selectError } = await supabase
        .from('analytics_events')
        .select('id')
        .lt('created_at', sevenDaysAgo.toISOString())
        .limit(batchSize);
      
      if (selectError) {
        console.error("❌ Erro ao buscar eventos antigos:", selectError);
        throw selectError;
      }
      
      if (!oldEvents || oldEvents.length === 0) {
        hasMoreEvents = false;
        break;
      }
      
      // Deletar lote de eventos
      const eventIds = oldEvents.map(event => event.id);
      const { error: deleteError } = await supabase
        .from('analytics_events')
        .delete()
        .in('id', eventIds);
      
      if (deleteError) {
        console.error("❌ Erro ao deletar lote de eventos:", deleteError);
        throw deleteError;
      }
      
      eventsDeleted += eventIds.length;
      console.log(`✅ Deletados ${eventIds.length} eventos (total: ${eventsDeleted})`);
      
      // Se retornou menos que o batch size, não há mais eventos
      if (oldEvents.length < batchSize) {
        hasMoreEvents = false;
      }
    }
    
    console.log(`✅ Total de eventos antigos limpos: ${eventsDeleted}`);
    
    // 2. Limpar insights antigos (mais de 30 dias)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const { error: insightsError } = await supabase
      .from('analytics_insights')
      .delete()
      .lt('created_at', thirtyDaysAgo.toISOString());
    
    if (insightsError) {
      console.error("❌ Erro ao limpar insights antigos:", insightsError);
      throw insightsError;
    }
    
    console.log("✅ Insights antigos limpos");
    
    // 3. Limpar métricas de produtos antigas (mais de 90 dias)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const { error: productMetricsError } = await supabase
      .from('analytics_product_metrics')
      .delete()
      .lt('date', ninetyDaysAgo.toISOString().split('T')[0]);
    
    if (productMetricsError) {
      console.error("❌ Erro ao limpar métricas de produtos antigas:", productMetricsError);
      throw productMetricsError;
    }
    
    console.log("✅ Métricas de produtos antigas limpas");
    
    return new Response(JSON.stringify({ 
      success: true,
      events_deleted: eventsDeleted,
      insights_cleaned: !insightsError,
      product_metrics_cleaned: !productMetricsError,
      cleaned_at: new Date().toISOString()
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error("❌ Erro na limpeza:", error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
