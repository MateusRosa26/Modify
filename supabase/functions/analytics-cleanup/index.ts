import "jsr:@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async (req: Request) => {
  try {
    const { supabase } = await import("jsr:@supabase/functions-js/edge-runtime");
    
    console.log("🧹 Iniciando limpeza de dados antigos");
    
    // 1. Limpar eventos com mais de 7 dias
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { error: eventsError } = await supabase
      .from('analytics_events')
      .delete()
      .lt('created_at', sevenDaysAgo.toISOString());
    
    if (eventsError) {
      console.error("❌ Erro ao limpar eventos antigos:", eventsError);
      throw eventsError;
    }
    
    console.log("✅ Eventos antigos limpos");
    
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
      events_cleaned: !eventsError,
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
