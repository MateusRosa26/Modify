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
    
    // Agregar eventos do dia anterior
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split('T')[0];
    
    console.log(`📊 Agregando eventos para ${dateStr}`);
    
    // 1. Buscar todos os eventos do dia anterior com paginação para performance
    const { data: events, error: eventsError } = await supabase
      .from('analytics_events')
      .select('seller_id, event_type, event_data, created_at')
      .gte('created_at', `${dateStr} 00:00:00`)
      .lt('created_at', `${dateStr} 23:59:59`)
      .order('created_at', { ascending: true })
      .limit(10000); // Limite de segurança para evitar sobrecarga
    
    if (eventsError) {
      console.error("❌ Erro ao buscar eventos:", eventsError);
      throw eventsError;
    }
    
    console.log(`📈 Encontrados ${events?.length || 0} eventos para agregar`);
    
    // 2. Agregar por vendedor
    const aggregated = events?.reduce((acc, event) => {
      const sellerId = event.seller_id;
      if (!acc[sellerId]) {
        acc[sellerId] = {
          seller_id: sellerId,
          date: dateStr,
          product_views: 0,
          store_views: 0,
          cart_adds: 0,
          order_reviews: 0,
          sales_count: 0,
          sales_revenue: 0,
          conversion_rate: 0,
          avg_ticket: 0,
          customer_rating: 0,
          pending_balance: 0
        };
      }
      
      switch (event.event_type) {
        case 'product_view':
          acc[sellerId].product_views++;
          break;
        case 'store_view':
          acc[sellerId].store_views++;
          break;
        case 'cart_add':
          acc[sellerId].cart_adds++;
          break;
        case 'order_review':
          acc[sellerId].order_reviews++;
          break;
        case 'sale':
          acc[sellerId].sales_count++;
          acc[sellerId].sales_revenue += event.event_data?.total || 0;
          break;
      }
      
      return acc;
    }, {}) || {};
    
    // 3. Calcular métricas derivadas
    Object.values(aggregated).forEach((day: any) => {
      const totalViews = day.product_views + day.store_views;
      day.conversion_rate = totalViews > 0 ? (day.sales_count / totalViews) * 100 : 0;
      day.avg_ticket = day.sales_count > 0 ? day.sales_revenue / day.sales_count : 0;
    });
    
    // 4. Salvar dados agregados em lotes para performance
    const dailyMetrics = Object.values(aggregated);
    if (dailyMetrics.length > 0) {
      // Processar em lotes de 100 para evitar timeout
      const batchSize = 100;
      for (let i = 0; i < dailyMetrics.length; i += batchSize) {
        const batch = dailyMetrics.slice(i, i + batchSize);
        const { error: upsertError } = await supabase
          .from('analytics_daily_metrics')
          .upsert(batch, { onConflict: 'seller_id,date' });
        
        if (upsertError) {
          console.error(`❌ Erro ao salvar lote ${Math.floor(i/batchSize) + 1}:`, upsertError);
          throw upsertError;
        }
        
        console.log(`✅ Lote ${Math.floor(i/batchSize) + 1} processado (${batch.length} registros)`);
      }
    }
    
    console.log(`✅ Agregadas métricas para ${dailyMetrics.length} vendedores`);
    
    return new Response(JSON.stringify({ 
      success: true, 
      processed: events?.length || 0,
      aggregated: dailyMetrics.length,
      date: dateStr
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error("❌ Erro na agregação:", error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
