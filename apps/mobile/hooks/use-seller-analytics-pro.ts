import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

// Declaração global para __DEV__ (React Native)
declare const __DEV__: boolean;

// Interface para analytics PRO do vendedor
export interface SellerAnalyticsPro {
  // Herança do FREE (todas as métricas básicas)
  product_views: number;      // Visitas no produto
  store_views: number;        // Visitas na loja
  sales_count: number;        // Vendas realizadas
  sales_revenue: number;      // Receita total
  order_reviews: number;      // ✅ ADICIONADO: Pedidos (revisões de carrinho)
  conversion_rate: number;    // Taxa de conversão
  avg_ticket: number;         // Ticket Médio
  customer_rating: number;    // Avaliação Média (90 dias)
  pending_balance: number;    // Saldo a Receber

  // Analytics avançadas
  cart_abandonment: number;   // % de carrinhos abandonados
  repeat_customers: number;   // % de clientes que compraram mais de uma vez
  churn_rate: number;         // % de clientes que não voltaram a comprar após x tempo
  
  // Produtos top (performance individual rankeada)
  top_products: Array<{
    product_id: string;
    name: string;
    views: number;
    sales: number;
    revenue: number;
    conversion_rate: number;
    rank: number;
  }>;
  
  // Taxa de conversão por produto
  product_conversion_rates: Array<{
    product_id: string;
    name: string;
    views: number;
    sales: number;
    conversion_rate: number;
  }>;
  
  // Horários de pico (otimização temporal)
  peak_hours: Array<{
    hour: number;
    views: number;
    sales: number;
    conversion_rate: number;
  }>;
  
  // Funil de vendas completo (5 etapas - COMO UMA PENEIRA)
  sales_funnel: {
    store_views: number;           // 3.000 (100% - base inicial)
    product_views: number;         // 2.000 (66% dos 3.000)
    cart_adds: number;             // 1.500 (50% dos 3.000)
    order_reviews: number;         // 1.200 (40% dos 3.000)
    sales_completed: number;       // 900 (30% dos 3.000)
    
    funnel_percentages: {
      store_to_product: number;    // 66% (2.000/3.000)
      product_to_cart: number;     // 50% (1.500/3.000)
      cart_to_review: number;      // 40% (1.200/3.000)
      review_to_sale: number;      // 30% (900/3.000)
    };
  };
  
  // Análise de ticket médio por categoria
  category_performance: Array<{
    category: string;
    avg_ticket: number;
    revenue: number;
    sales_count: number;
    upsell_potential: number;
  }>;
  
  // Receita recorrente de clientes fiéis
  loyal_customers_revenue: number;
  loyal_customers_percentage: number;
  
  // Comparativo de períodos
  period_comparison: {
    current_period: {
      product_views: number;
      store_views: number;
      sales_count: number;
      sales_revenue: number;
      conversion_rate: number;
      avg_ticket: number;
      customer_rating: number;
      pending_balance: number;
    };
    previous_period: {
      product_views: number;
      store_views: number;
      sales_count: number;
      sales_revenue: number;
      conversion_rate: number;
      avg_ticket: number;
      customer_rating: number;
      pending_balance: number;
    };
    growth_percentage: number;
    period_type: 'week' | 'month' | 'quarter';
  };
  
  // % de devoluções/troca
  return_rate: number;
  return_analysis: Array<{
    product_id: string;
    name: string;
    return_rate: number;
    return_count: number;
    total_sales: number;
  }>;
  
  // Insights automáticos
  insights: Array<{
    id: string;
    type: 'recommendation' | 'alert' | 'trend' | 'opportunity';
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    category: string;
    is_actionable: boolean;
    action_url?: string;
  }>;
  
  // Períodos customizados
  custom_period_data?: {
    start_date: string;
    end_date: string;
    data: {
      product_views: number;
      store_views: number;
      sales_count: number;
      sales_revenue: number;
      conversion_rate: number;
      avg_ticket: number;
      customer_rating: number;
      pending_balance: number;
    };
  };
  
  // Exportação de dados
  export_data: {
    csv_url?: string;
    excel_url?: string;
    pdf_url?: string;
    last_exported: string;
  };
}

// Hook para analytics PRO do vendedor
export const useSellerAnalyticsPro = (period: '7d' | '30d' | '60d' | '90d' = '30d') => {
  return useQuery({
    queryKey: ["seller", "analytics-pro", period],
    queryFn: async (): Promise<SellerAnalyticsPro> => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (__DEV__) {
        console.log("📊 Buscando analytics PRO do vendedor para período:", period);
        console.log("📊 User ID:", user.id);
      }
      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      // Buscar seller_profile.id correspondente ao user.id
      const { data: sellerProfile, error: profileError } = await supabase
        .from('seller_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (profileError || !sellerProfile) {
        throw new Error("Perfil do vendedor não encontrado");
      }

      const sellerId = user.id; // Para analytics tables (user_id - como está sendo salvo)
      const sellerProfileId = sellerProfile.id; // Para products JOINs

      if (__DEV__) {
        console.log("📊 User ID:", user.id);
        console.log("📊 Seller Profile ID:", sellerProfileId);
      }

      try {
        // Determinar período
        const days = period === '7d' ? 7 : period === '30d' ? 30 : period === '60d' ? 60 : 90;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0); // Zerar horas para comparação correta


        if (__DEV__) {
          console.log("📊 Período calculado:", period, "dias:", days);
          console.log("📊 Data de início:", startDate.toISOString().split('T')[0]);
        }

        // Buscar dados dos últimos 90 dias (inclui período + avaliação)
        const ratingStartDate = new Date();
        ratingStartDate.setDate(ratingStartDate.getDate() - 90);
        ratingStartDate.setHours(0, 0, 0, 0);

        
        // ✅ CORRIGIDO: Usar exatamente a mesma consulta do Analytics FREE
        const { data: allMetrics, error: metricsError } = await supabase
          .from('analytics_daily_metrics')
          .select('*')
          .eq('seller_id', sellerId)
          .gte('date', ratingStartDate.toISOString().split('T')[0])
          .order('date', { ascending: false });

        if (__DEV__) {
          console.log("📊 Analytics PRO - Total de métricas encontradas:", allMetrics?.length || 0);
          console.log("📊 Analytics PRO - Dados brutos:", allMetrics);
        }

        // Separar dados do período e dados de avaliação - MESMA LÓGICA DO FREE
        const dailyMetrics = allMetrics?.filter(day => {
          const dayDate = new Date(day.date);
          dayDate.setHours(0, 0, 0, 0);
          const isInPeriod = dayDate >= startDate;
          
          if (__DEV__) {
            console.log(`📊 Analytics PRO - Filtro de data: ${day.date} >= ${startDate.toISOString().split('T')[0]} = ${isInPeriod}`);
          }
          
          return isInPeriod;
        }) || [];
        
        const ratingMetrics = allMetrics?.filter(day => 
          day.customer_rating && day.customer_rating > 0
        ) || [];

        if (__DEV__) {
          console.log("📊 Total de métricas encontradas:", allMetrics?.length || 0);
          console.log("📊 Métricas do período:", dailyMetrics.length);
          console.log("📊 Dados do período:", dailyMetrics);
        }

        if (metricsError) {
          if (__DEV__) {
            console.error("❌ Erro ao buscar métricas:", metricsError);
          }
          throw metricsError;
        }

        // Agregar dados do período (métricas FREE) - MESMA LÓGICA DO FREE
        const aggregated = dailyMetrics?.reduce((acc, day) => ({
          product_views: acc.product_views + (day.product_views || 0),
          store_views: acc.store_views + (day.store_views || 0),
          cart_adds: acc.cart_adds + (day.cart_adds || 0), // ✅ ADICIONADO: cart_adds
          sales_count: acc.sales_count + (day.sales_count || 0), // ⚠️ Será sobrescrito com dados reais
          sales_revenue: acc.sales_revenue + (day.sales_revenue || 0), // ⚠️ Será sobrescrito com dados reais
          order_reviews: acc.order_reviews + (day.order_reviews || 0), // ✅ ADICIONADO: order_reviews
          pending_balance: day.pending_balance || acc.pending_balance  // Último valor
        }), {
          product_views: 0,
          store_views: 0,
          cart_adds: 0, // ✅ ADICIONADO: cart_adds
          sales_count: 0,
          sales_revenue: 0,
          order_reviews: 0, // ✅ ADICIONADO: order_reviews
          pending_balance: 0
        }) || {
          product_views: 0,
          store_views: 0,
          cart_adds: 0, // ✅ ADICIONADO: cart_adds
          sales_count: 0,
          sales_revenue: 0,
          order_reviews: 0, // ✅ ADICIONADO: order_reviews
          pending_balance: 0
        };

        // ✅ CORREÇÃO CRÍTICA: Usar dados reais de orders + order_items em vez de analytics_daily_metrics
        // analytics_daily_metrics pode ter dados incorretos/duplicados
        // Buscar pedidos do período primeiro
        const { data: periodOrdersForSales, error: periodOrdersForSalesError } = await supabase
          .from('orders')
          .select('id')
          .eq('seller_id', sellerProfileId)
          .in('status', ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'])
          .gte('created_at', startDate.toISOString());

        if (periodOrdersForSalesError) {
          if (__DEV__) {
            console.error('❌ Erro ao buscar pedidos do período para vendas:', periodOrdersForSalesError);
          }
        }

        // Buscar itens dos pedidos do período
        const orderIds = periodOrdersForSales?.map(o => o.id) || [];
        
        // ✅ SEMPRE buscar dados reais, mesmo se não houver pedidos (para garantir que seja 0, não dados incorretos)
        let realSalesCount = 0;
        let realSalesRevenue = 0;

        if (orderIds.length > 0) {
          const { data: realSalesData, error: realSalesError } = await supabase
            .from('order_items')
            .select('id, total_price, quantity')
            .in('order_id', orderIds);

          if (realSalesError) {
            if (__DEV__) {
              console.error('❌ Erro ao buscar itens dos pedidos:', realSalesError);
            }
          } else {
            // ✅ Calcular dados reais
            realSalesCount = realSalesData?.length || 0;
            realSalesRevenue = realSalesData?.reduce((sum, item) => {
              return sum + parseFloat(item.total_price || '0');
            }, 0) || 0;
          }
        }

        // ✅ SEMPRE sobrescrever com dados reais (mesmo que seja 0)
        aggregated.sales_count = realSalesCount;
        aggregated.sales_revenue = realSalesRevenue;

        if (__DEV__) {
          const oldSalesCount = dailyMetrics?.reduce((sum, day) => sum + (day.sales_count || 0), 0) || 0;
          const oldSalesRevenue = dailyMetrics?.reduce((sum, day) => sum + parseFloat(day.sales_revenue || '0'), 0) || 0;
          
          console.log('✅ Vendas reais calculadas:', {
            sales_count: aggregated.sales_count,
            sales_revenue: aggregated.sales_revenue,
            items: realSalesCount,
            orders: orderIds.length
          });
          console.log('⚠️ Dados antigos (analytics_daily_metrics) - IGNORADOS:', {
            sales_count_old: oldSalesCount,
            sales_revenue_old: oldSalesRevenue,
            diferenca_vendas: oldSalesCount - realSalesCount,
            diferenca_receita: oldSalesRevenue - realSalesRevenue
          });
        }

        if (__DEV__) {
          console.log("📊 Analytics PRO - Dados filtrados para período:", dailyMetrics);
          console.log("📊 Analytics PRO - Dados agregados:", aggregated);
          console.log("📊 Analytics PRO - Sales Count:", aggregated.sales_count);
          console.log("📊 Analytics PRO - Sales Revenue:", aggregated.sales_revenue);
          
          // Debug detalhado para identificar discrepâncias
          console.log("🔍 DEBUG - Período selecionado:", period, "dias:", days);
          console.log("🔍 DEBUG - Data de início:", startDate.toISOString().split('T')[0]);
          console.log("🔍 DEBUG - Seller ID:", sellerId);
          console.log("🔍 DEBUG - Total de registros encontrados:", allMetrics?.length || 0);
          console.log("🔍 DEBUG - Registros do período:", dailyMetrics.length);
          
          // Mostrar cada registro individualmente
          dailyMetrics.forEach((day, index) => {
            console.log(`🔍 DEBUG - Dia ${index + 1}: ${day.date} - Sales: ${day.sales_count}, Revenue: ${day.sales_revenue}`);
          });
        }

        // Calcular métricas derivadas (FREE)
        const totalViews = aggregated.product_views + aggregated.store_views;
        const conversion_rate = totalViews > 0 ? (aggregated.sales_count / totalViews) * 100 : 0;
        const avg_ticket = aggregated.sales_count > 0 ? aggregated.sales_revenue / aggregated.sales_count : 0;
        
        // Calcular média de avaliação (sempre dos últimos 90 dias, independente do período)
        const ratingDays = ratingMetrics?.filter(day => day.customer_rating > 0).length || 1;
        const avg_customer_rating = ratingDays > 0 
          ? ratingMetrics.reduce((sum, day) => sum + day.customer_rating, 0) / ratingDays 
          : 0;

        // ===== ANALYTICS AVANÇADAS =====

        // 1. CART ABANDONMENT
        const { data: cartEvents } = await supabase
          .from('analytics_events')
          .select('*')
          .eq('seller_id', sellerId)
          .eq('event_type', 'cart_add')
          .gte('created_at', startDate.toISOString());

        const { data: saleEvents } = await supabase
          .from('analytics_events')
          .select('*')
          .eq('seller_id', sellerId)
          .eq('event_type', 'sale')
          .gte('created_at', startDate.toISOString());

        const cart_abandonment = cartEvents && cartEvents.length > 0 
          ? ((cartEvents.length - saleEvents.length) / cartEvents.length) * 100 
          : 0;

        // 2. REPEAT CUSTOMERS
        const { data: allSales } = await supabase
          .from('analytics_events')
          .select('event_data')
          .eq('seller_id', sellerId)
          .eq('event_type', 'sale')
          .gte('created_at', startDate.toISOString());

        const customerCounts: { [key: string]: number } = {};
        allSales?.forEach(sale => {
          const userId = sale.event_data?.user_id;
          if (userId) {
            customerCounts[userId] = (customerCounts[userId] || 0) + 1;
          }
        });

        const totalCustomers = Object.keys(customerCounts).length;
        const repeatCustomers = Object.values(customerCounts).filter(count => count > 1).length;
        const repeat_customers = totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0;

        // 3. CHURN RATE (clientes que não compraram nos últimos 30 dias)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        thirtyDaysAgo.setHours(0, 0, 0, 0);

        
        const { data: recentSales } = await supabase
          .from('analytics_events')
          .select('event_data')
          .eq('seller_id', sellerId)
          .eq('event_type', 'sale')
          .gte('created_at', thirtyDaysAgo.toISOString());

        const recentCustomerIds = new Set(recentSales?.map(sale => sale.event_data?.user_id).filter(Boolean) || []);
        const churnedCustomers = Object.keys(customerCounts).filter(customerId => !recentCustomerIds.has(customerId));
        const churn_rate = totalCustomers > 0 ? (churnedCustomers.length / totalCustomers) * 100 : 0;

        // ===== PRODUTOS TOP (CORRIGIDO) =====
        // ✅ CORREÇÃO: Usar order_items para vendas (dados reais) e analytics_events apenas para views

        // Buscar visualizações de produtos (analytics_events)
        const { data: productViewEvents } = await supabase
          .from('analytics_events')
          .select('product_id, event_data, created_at')
          .eq('seller_id', sellerId)
          .eq('event_type', 'product_view')
          .gte('created_at', startDate.toISOString());

        // ✅ Buscar vendas reais de produtos (order_items - fonte de verdade)
        const { data: productSalesData, error: productSalesError } = await supabase
          .from('order_items')
          .select(`
            id,
            product_id,
            total_price,
            quantity,
            orders!inner(
              id,
              seller_id,
              created_at,
              status
            ),
            products!inner(
              id,
              name,
              created_at
            )
          `)
          .eq('orders.seller_id', sellerProfileId)
          .in('orders.status', ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'])
          .gte('orders.created_at', startDate.toISOString());

        if (productSalesError) {
          if (__DEV__) {
            console.error('❌ Erro ao buscar vendas de produtos:', productSalesError);
          }
        }

        // Buscar produtos do vendedor
        const { data: products } = await supabase
          .from('products')
          .select('id, name, created_at')
          .eq('seller_id', sellerProfileId);

        // Agregar métricas por produto
        const productAggregated: { [key: string]: any } = {};
        
        // Inicializar produtos
        products?.forEach(product => {
          productAggregated[product.id] = {
            product_id: product.id,
            name: product.name,
            views: 0,
            sales: 0,
            revenue: 0,
            conversion_rate: 0,
            created_at: product.created_at
          };
        });

        // Processar visualizações (analytics_events)
        productViewEvents?.forEach(event => {
          const productId = event.product_id || event.event_data?.product_id;
          if (productId && productAggregated[productId]) {
            productAggregated[productId].views += 1;
          }
        });

        // ✅ Processar vendas reais (order_items)
        productSalesData?.forEach((item: any) => {
          const productId = item.product_id || item.products?.id;
          if (productId && productAggregated[productId]) {
            const itemTotal = parseFloat(item.total_price || '0');
            const itemQuantity = parseInt(item.quantity || '1');
            
            productAggregated[productId].sales += itemQuantity;
            productAggregated[productId].revenue += itemTotal;
          }
        });

        if (__DEV__) {
          console.log('📊 Top Produtos - Vendas reais:', {
            totalItems: productSalesData?.length || 0,
            products: Object.keys(productAggregated).length
          });
        }

        // Calcular conversão e ranking
        const top_products = Object.values(productAggregated)
          .map((product: any) => {
            const daysSinceCreation = Math.max(1, Math.ceil((Date.now() - new Date(product.created_at).getTime()) / (1000 * 60 * 60 * 24)));
            const score = (product.sales * product.revenue) / daysSinceCreation;
            const conversion_rate = product.views > 0 ? (product.sales / product.views) * 100 : 0;
            
            return {
              ...product,
              conversion_rate: Math.round(conversion_rate * 100) / 100,
              score
            };
          })
          .sort((a: any, b: any) => b.score - a.score)
          .map((product: any, index) => ({
            product_id: product.product_id,
            name: product.name,
            views: product.views,
            sales: product.sales,
            revenue: product.revenue,
            conversion_rate: product.conversion_rate,
            rank: index + 1
          }));

        // Taxa de conversão por produto
        const product_conversion_rates = top_products.map(product => ({
          product_id: product.product_id,
          name: product.name,
          views: product.views,
          sales: product.sales,
          conversion_rate: product.conversion_rate
        }));

        // ===== HORÁRIOS DE PICO =====

        // Buscar eventos por hora
        const { data: hourlyEvents } = await supabase
          .from('analytics_events')
          .select('event_type, created_at, event_data')
          .eq('seller_id', sellerId)
          .in('event_type', ['product_view', 'store_view', 'sale'])
          .gte('created_at', startDate.toISOString());

        // Agrupar por hora
        const hourlyData: { [key: number]: { views: number; sales: number; } } = {};
        hourlyEvents?.forEach(event => {
          const hour = new Date(event.created_at).getHours();
          if (!hourlyData[hour]) {
            hourlyData[hour] = { views: 0, sales: 0 };
          }
          if (event.event_type === 'product_view' || event.event_type === 'store_view') {
            hourlyData[hour].views++;
          } else if (event.event_type === 'sale') {
            hourlyData[hour].sales++;
          }
        });

        const peak_hours = Object.entries(hourlyData)
          .map(([hour, data]) => ({
            hour: parseInt(hour),
            views: data.views,
            sales: data.sales,
            conversion_rate: data.views > 0 ? (data.sales / data.views) * 100 : 0
          }))
          .sort((a, b) => b.views - a.views);

        // ===== FUNIL DE VENDAS (COMO UMA PENEIRA) =====
        // ✅ CORRIGIDO: Usar dados agregados em vez de eventos brutos

        const funnelCounts = {
          store_views: aggregated.store_views,
          product_views: aggregated.product_views,
          cart_adds: aggregated.cart_adds, // ✅ CORRIGIDO: Usar cart_adds dos dados agregados
          order_reviews: aggregated.order_reviews,
          sales_completed: aggregated.sales_count // ✅ CORRIGIDO: Usar sales_count dos dados agregados
        };

        if (__DEV__) {
          console.log("📊 Funil de Vendas - Dados agregados:", funnelCounts);
          console.log("📊 Funil de Vendas - Sales Completed:", funnelCounts.sales_completed);
        }

        const sales_funnel = {
          ...funnelCounts,
          funnel_percentages: {
            store_to_product: funnelCounts.store_views > 0 ? (funnelCounts.product_views / funnelCounts.store_views) * 100 : 0,
            product_to_cart: funnelCounts.store_views > 0 ? (funnelCounts.cart_adds / funnelCounts.store_views) * 100 : 0,
            cart_to_review: funnelCounts.store_views > 0 ? (funnelCounts.order_reviews / funnelCounts.store_views) * 100 : 0,
            review_to_sale: funnelCounts.store_views > 0 ? (funnelCounts.sales_completed / funnelCounts.store_views) * 100 : 0
          }
        };

        // ===== ANÁLISE POR CATEGORIA (CORRIGIDO) =====
        // ✅ CORREÇÃO: Usar order_items como fonte de verdade em vez de analytics_events

        // Buscar itens de pedidos do período
        const { data: orderItems, error: orderItemsError } = await supabase
          .from('order_items')
          .select(`
            id,
            order_id,
            product_id,
            total_price,
            quantity,
            orders!inner(
              id,
              seller_id,
              created_at,
              status
            ),
            products!inner(
              id,
              category_id,
              product_categories(name)
            )
          `)
          .eq('orders.seller_id', sellerProfileId)
          .in('orders.status', ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'])
          .gte('orders.created_at', startDate.toISOString());

        if (orderItemsError) {
          if (__DEV__) {
            console.error('❌ Erro ao buscar order_items para categoria:', orderItemsError);
          }
        }

        const categoryAggregated: { [key: string]: { revenue: number; sales: number; } } = {};

        // Processar itens (não pedidos) - cada item conta como uma venda
        orderItems?.forEach((item: any) => {
          const categoryName = item.products?.product_categories?.name || 'Sem categoria';
          const itemTotal = parseFloat(item.total_price || '0');
          const itemQuantity = parseInt(item.quantity || '1');
          
          if (!categoryAggregated[categoryName]) {
            categoryAggregated[categoryName] = { revenue: 0, sales: 0 };
          }
          
          // ✅ Contar itens (sales) e somar receita
          categoryAggregated[categoryName].revenue += itemTotal;
          categoryAggregated[categoryName].sales += itemQuantity;
        });

        if (__DEV__) {
          console.log('📊 Vendas por categoria - Total de itens:', orderItems?.length || 0);
          console.log('📊 Vendas por categoria - Agregado:', categoryAggregated);
        }

        const category_performance = Object.entries(categoryAggregated)
          .map(([category, data]) => {
            const avg_ticket = data.sales > 0 ? data.revenue / data.sales : 0;
            const upsell_potential = avg_ticket > 0 ? ((avg_ticket - avg_ticket) / avg_ticket) * 100 : 0; // Placeholder
            return {
              category,
              avg_ticket: Math.round(avg_ticket * 100) / 100,
              revenue: Math.round(data.revenue * 100) / 100,
              sales_count: data.sales, // ✅ Número de itens vendidos
              upsell_potential: Math.round(upsell_potential * 100) / 100
            };
          })
          .filter(cat => cat.sales_count > 0) // ✅ Filtrar categorias sem vendas
          .sort((a, b) => b.revenue - a.revenue);

        // ===== RECEITA RECORRENTE (CLIENTES FIÉIS) - CORRIGIDO =====
        // ✅ CORREÇÃO: Usar orders como fonte de verdade e implementar lógica correta de 6 meses

        const periodEndDate = new Date();
        
        // ✅ Buscar pedidos do período (para calcular receita total do período)
        const { data: periodOrders, error: periodOrdersError } = await supabase
          .from('orders')
          .select('id, user_id, total_amount, created_at, order_date')
          .eq('seller_id', sellerProfileId)
          .in('status', ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'])
          .gte('created_at', startDate.toISOString())
          .lte('created_at', periodEndDate.toISOString())
          .order('created_at', { ascending: true });

        if (periodOrdersError) {
          if (__DEV__) {
            console.error('❌ Erro ao buscar pedidos do período:', periodOrdersError);
          }
        }

        // ✅ Buscar TODOS os pedidos (para calcular primeira compra de cada cliente)
        const { data: allOrders, error: allOrdersError } = await supabase
          .from('orders')
          .select('id, user_id, total_amount, created_at, order_date')
          .eq('seller_id', sellerProfileId)
          .in('status', ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'])
          .order('created_at', { ascending: true });

        if (allOrdersError) {
          if (__DEV__) {
            console.error('❌ Erro ao buscar todos os pedidos:', allOrdersError);
          }
        }

        // ✅ Calcular primeira compra de cada cliente (usando allOrders)
        const firstPurchases: { [userId: string]: Date } = {};
        allOrders?.forEach(order => {
          const purchaseDate = new Date(order.order_date || order.created_at);
          const userId = order.user_id;
          
          if (!firstPurchases[userId] || purchaseDate < firstPurchases[userId]) {
            firstPurchases[userId] = purchaseDate;
          }
        });

        // ✅ Agrupar pedidos do período por cliente
        const customerPeriodOrders: { [userId: string]: Array<{ date: Date; amount: number }> } = {};
        periodOrders?.forEach(order => {
          const userId = order.user_id;
          const purchaseDate = new Date(order.order_date || order.created_at);
          const total = parseFloat(order.total_amount || '0');
          
          if (!customerPeriodOrders[userId]) {
            customerPeriodOrders[userId] = [];
          }
          customerPeriodOrders[userId].push({
            date: purchaseDate,
            amount: total
          });
        });

        // ✅ Calcular receita fiel do período
        let loyal_customers_revenue = 0;
        let total_revenue = 0;
        const loyalCustomers = new Set<string>();

        Object.entries(customerPeriodOrders).forEach(([userId, orders]) => {
          const firstPurchaseDate = firstPurchases[userId];
          
          orders.forEach(order => {
            total_revenue += order.amount;
            
            // ✅ Calcular diferença em dias (mais preciso que meses)
            const daysDiff = (order.date.getTime() - firstPurchaseDate.getTime()) / (1000 * 60 * 60 * 24);
            const monthsDiff = daysDiff / 30.44; // Média de dias por mês
            
            // ✅ Primeira compra NÃO conta como fiel (daysDiff <= 0 ou muito próximo de 0)
            // ✅ Só conta se foi dentro de 6 meses da primeira compra E não é a primeira compra
            if (daysDiff > 0.1 && monthsDiff <= 6) { // 0.1 dias = ~2.4 horas de margem
              loyal_customers_revenue += order.amount;
              loyalCustomers.add(userId);
            }
          });
        });

        // ✅ Calcular porcentagem sobre receita do período
        // Usar total_revenue calculado aqui, não aggregated.sales_revenue (que vem de analytics_daily_metrics)
        const loyal_customers_percentage = total_revenue > 0 
          ? (loyal_customers_revenue / total_revenue) * 100 
          : 0;

        if (__DEV__) {
          console.log('📊 Clientes Fiéis - Dados:', {
            totalCustomers: Object.keys(customerPeriodOrders).length,
            loyalCustomers: loyalCustomers.size,
            loyalRevenue: loyal_customers_revenue,
            loyalPercentage: loyal_customers_percentage,
            totalRevenue: total_revenue,
            periodOrders: periodOrders?.length || 0,
            allOrders: allOrders?.length || 0
          });
        }

        // ===== COMPARATIVO DE PERÍODOS =====

        const previousStartDate = new Date(startDate);
        previousStartDate.setDate(previousStartDate.getDate() - days);
        previousStartDate.setHours(0, 0, 0, 0);

        
        const { data: previousMetrics } = await supabase
          .from('analytics_daily_metrics')
          .select('*')
          .eq('seller_id', sellerId)
          .gte('date', previousStartDate.toISOString().split('T')[0])
          .lt('date', startDate.toISOString().split('T')[0]);

        const previousAggregated = previousMetrics?.reduce((acc, day) => ({
          product_views: acc.product_views + (day.product_views || 0),
          store_views: acc.store_views + (day.store_views || 0),
          sales_count: acc.sales_count + (day.sales_count || 0),
          sales_revenue: acc.sales_revenue + (day.sales_revenue || 0),
          conversion_rate: 0,
          avg_ticket: 0,
          customer_rating: 0,
          pending_balance: 0
        }), {
          product_views: 0,
          store_views: 0,
          sales_count: 0,
          sales_revenue: 0,
          conversion_rate: 0,
          avg_ticket: 0,
          customer_rating: 0,
          pending_balance: 0
        }) || {
          product_views: 0,
          store_views: 0,
          sales_count: 0,
          sales_revenue: 0,
          conversion_rate: 0,
          avg_ticket: 0,
          customer_rating: 0,
          pending_balance: 0
        };

        const previousTotalViews = previousAggregated.product_views + previousAggregated.store_views;
        previousAggregated.conversion_rate = previousTotalViews > 0 ? (previousAggregated.sales_count / previousTotalViews) * 100 : 0;
        previousAggregated.avg_ticket = previousAggregated.sales_count > 0 ? previousAggregated.sales_revenue / previousAggregated.sales_count : 0;

        const currentPeriod = {
          product_views: aggregated.product_views,
          store_views: aggregated.store_views,
          sales_count: aggregated.sales_count,
          sales_revenue: aggregated.sales_revenue,
          conversion_rate: Math.round(conversion_rate * 100) / 100,
          avg_ticket: Math.round(avg_ticket * 100) / 100,
          customer_rating: Math.round(avg_customer_rating * 100) / 100,
          pending_balance: aggregated.pending_balance
        };

        const growth_percentage = previousAggregated.sales_revenue > 0 
          ? ((aggregated.sales_revenue - previousAggregated.sales_revenue) / previousAggregated.sales_revenue) * 100 
          : 0;

        // ===== DEVOLUÇÕES (PLACEHOLDER) =====

        const return_rate = 0; // TODO: Implementar quando tivermos dados de devolução
        const return_analysis: any[] = []; // TODO: Implementar quando tivermos dados de devolução

        // ===== INSIGHTS AUTOMÁTICOS =====

        const insights = [];
        
        if (conversion_rate < 2) {
          insights.push({
            id: 'low_conversion',
            type: 'alert' as const,
            title: 'Taxa de conversão baixa',
            description: `Sua taxa de conversão está em ${conversion_rate.toFixed(1)}%, abaixo da média recomendada de 2%.`,
            priority: 'high' as const,
            category: 'conversion',
            is_actionable: true,
            action_url: '/seller-dashboard/products'
          });
        }

        if (cart_abandonment > 70) {
          insights.push({
            id: 'high_abandonment',
            type: 'alert' as const,
            title: 'Muitos carrinhos abandonados',
            description: `${cart_abandonment.toFixed(1)}% dos carrinhos são abandonados. Considere adicionar frete grátis ou desconto.`,
            priority: 'high' as const,
            category: 'conversion',
            is_actionable: true,
            action_url: '/seller-dashboard/products'
          });
        }

        if (churn_rate > 30) {
          insights.push({
            id: 'high_churn',
            type: 'alert' as const,
            title: 'Alto índice de churn',
            description: `${churn_rate.toFixed(1)}% dos clientes não voltaram a comprar. Foque na retenção.`,
            priority: 'critical' as const,
            category: 'retention',
            is_actionable: true,
            action_url: '/seller-dashboard/products'
          });
        }

        if (sales_funnel.funnel_percentages.store_to_product < 50) {
          insights.push({
            id: 'low_product_views',
            type: 'recommendation' as const,
            title: 'Produtos não chamam atenção',
            description: `Apenas ${sales_funnel.funnel_percentages.store_to_product.toFixed(1)}% dos visitantes clicam em produtos. Melhore imagens e títulos.`,
            priority: 'medium' as const,
            category: 'funnel',
            is_actionable: true,
            action_url: '/seller-dashboard/products'
          });
        }

        if (sales_funnel.funnel_percentages.product_to_cart < 40) {
          insights.push({
            id: 'low_cart_adds',
            type: 'recommendation' as const,
            title: 'Página do produto não convence',
            description: `Apenas ${sales_funnel.funnel_percentages.product_to_cart.toFixed(1)}% dos que veem produtos adicionam ao carrinho. Melhore descrições e reviews.`,
            priority: 'medium' as const,
            category: 'funnel',
            is_actionable: true,
            action_url: '/seller-dashboard/products'
          });
        }

        if (sales_funnel.funnel_percentages.cart_to_review < 30) {
          insights.push({
            id: 'low_order_reviews',
            type: 'recommendation' as const,
            title: 'Carrinho não motiva compra',
            description: `Apenas ${sales_funnel.funnel_percentages.cart_to_review.toFixed(1)}% dos carrinhos chegam à revisão. Adicione frete grátis ou desconto.`,
            priority: 'medium' as const,
            category: 'funnel',
            is_actionable: true,
            action_url: '/seller-dashboard/products'
          });
        }

        if (sales_funnel.funnel_percentages.review_to_sale < 20) {
          insights.push({
            id: 'low_sales_completion',
            type: 'alert' as const,
            title: 'Checkout muito complexo',
            description: `Apenas ${sales_funnel.funnel_percentages.review_to_sale.toFixed(1)}% das revisões viram vendas. Simplifique o checkout.`,
            priority: 'high' as const,
            category: 'funnel',
            is_actionable: true,
            action_url: '/seller-dashboard/products'
          });
        }

        // ===== EXPORTAÇÃO DE DADOS (PLACEHOLDER) =====

        const export_data = {
          csv_url: undefined, // TODO: Implementar geração de CSV
          excel_url: undefined, // TODO: Implementar geração de Excel
          pdf_url: undefined, // TODO: Implementar geração de PDF
          last_exported: new Date().toISOString()
        };

        // ===== RESULTADO FINAL =====

        const result: SellerAnalyticsPro = {
          // Métricas FREE
          product_views: aggregated.product_views,
          store_views: aggregated.store_views,
          sales_count: aggregated.sales_count,
          sales_revenue: aggregated.sales_revenue,
          order_reviews: aggregated.order_reviews, // ✅ ADICIONADO: order_reviews
          conversion_rate: Math.round(conversion_rate * 100) / 100,
          avg_ticket: Math.round(avg_ticket * 100) / 100,
          customer_rating: Math.round(avg_customer_rating * 100) / 100,
          pending_balance: aggregated.pending_balance,

          // Analytics avançadas
          cart_abandonment: Math.round(cart_abandonment * 100) / 100,
          repeat_customers: Math.round(repeat_customers * 100) / 100,
          churn_rate: Math.round(churn_rate * 100) / 100,

          // Produtos top
          top_products: top_products.slice(0, 10), // Top 10 produtos
          product_conversion_rates: product_conversion_rates.slice(0, 20), // Top 20 produtos

          // Horários de pico
          peak_hours: peak_hours.slice(0, 24), // Todas as 24 horas

          // Funil de vendas
          sales_funnel: {
            ...sales_funnel,
            funnel_percentages: {
              store_to_product: Math.round(sales_funnel.funnel_percentages.store_to_product * 100) / 100,
              product_to_cart: Math.round(sales_funnel.funnel_percentages.product_to_cart * 100) / 100,
              cart_to_review: Math.round(sales_funnel.funnel_percentages.cart_to_review * 100) / 100,
              review_to_sale: Math.round(sales_funnel.funnel_percentages.review_to_sale * 100) / 100
            }
          },

          // Análise por categoria
          category_performance: category_performance.slice(0, 10), // Top 10 categorias

          // Receita recorrente
          loyal_customers_revenue: Math.round(loyal_customers_revenue * 100) / 100,
          loyal_customers_percentage: Math.round(loyal_customers_percentage * 100) / 100,

          // Comparativo de períodos
          period_comparison: {
            current_period: currentPeriod,
            previous_period: previousAggregated,
            growth_percentage: Math.round(growth_percentage * 100) / 100,
            period_type: days <= 7 ? 'week' : days <= 30 ? 'month' : 'quarter'
          },

          // Devoluções
          return_rate: Math.round(return_rate * 100) / 100,
          return_analysis: return_analysis,

          // Insights automáticos
          insights: insights,

          // Períodos customizados (placeholder)
          custom_period_data: undefined,

          // Exportação
          export_data: export_data
        };

        if (__DEV__) {
          console.log("✅ Analytics PRO calculadas:", result);
          console.log("✅ Dados de categoria:", result.category_performance);
          console.log("✅ Top produtos:", result.top_products);
        }

        return result;

      } catch (error) {
        if (__DEV__) {
          console.error("❌ Erro ao calcular analytics PRO:", error);
        }
        
        // Retornar dados vazios em caso de erro (não mockados)
        return {
          product_views: 0,
          store_views: 0,
          sales_count: 0,
          sales_revenue: 0,
          order_reviews: 0, // ✅ ADICIONADO: order_reviews
          conversion_rate: 0,
          avg_ticket: 0,
          customer_rating: 0,
          pending_balance: 0,
          cart_abandonment: 0,
          repeat_customers: 0,
          churn_rate: 0,
          top_products: [],
          product_conversion_rates: [],
          peak_hours: [],
          sales_funnel: {
            store_views: 0,
            product_views: 0,
            cart_adds: 0,
            order_reviews: 0,
            sales_completed: 0,
            funnel_percentages: {
              store_to_product: 0,
              product_to_cart: 0,
              cart_to_review: 0,
              review_to_sale: 0
            }
          },
          category_performance: [],
          loyal_customers_revenue: 0,
          loyal_customers_percentage: 0,
          period_comparison: {
            current_period: {
              product_views: 0,
              store_views: 0,
              sales_count: 0,
              sales_revenue: 0,
              conversion_rate: 0,
              avg_ticket: 0,
              customer_rating: 0,
              pending_balance: 0
            },
            previous_period: {
              product_views: 0,
              store_views: 0,
              sales_count: 0,
              sales_revenue: 0,
              conversion_rate: 0,
              avg_ticket: 0,
              customer_rating: 0,
              pending_balance: 0
            },
            growth_percentage: 0,
            period_type: 'month' as const
          },
          return_rate: 0,
          return_analysis: [],
          insights: [],
          export_data: {
            last_exported: new Date().toISOString()
          }
        };
      }
    },
    staleTime: 30 * 1000, // ✅ CORRIGIDO: 30 segundos de cache (dados quase em tempo real)
    gcTime: 2 * 60 * 1000, // ✅ CORRIGIDO: 2 minutos no cache (mais curto)
    retry: 2,
    refetchOnWindowFocus: true, // ✅ CORRIGIDO: Refetch ao focar na tela
    refetchOnMount: true, // ✅ CORRIGIDO: Refetch ao montar para dados frescos
    refetchInterval: 5 * 60 * 1000 // ✅ ADICIONADO: Refetch automático a cada 5 minutos
  });
};
