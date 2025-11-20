# 🔍 ANÁLISE DETALHADA DO CÓDIGO - EXEMPLOS E COMPARAÇÕES

## 📋 COMPARAÇÃO: CÓDIGO ATUAL vs CÓDIGO CORRIGIDO

### **1. VENDAS POR CATEGORIA**

#### **❌ CÓDIGO ATUAL (Problemático)**

```typescript
// Linhas 515-547 de use-seller-analytics-pro.ts

// Buscar eventos de venda
const { data: salesEvents } = await supabase
  .from('analytics_events')
  .select('product_id, event_data, created_at')
  .eq('seller_id', sellerId)
  .eq('event_type', 'sale')
  .gte('created_at', startDate.toISOString());

// Processar eventos de venda
salesEvents?.forEach(event => {
  const productId = event.product_id || event.event_data?.product_id; // ❌ PROBLEMA AQUI
  if (productId) {
    const product = categoryProducts?.find(p => p.id === productId);
    if (product) {
      const categoryName = (product.product_categories as any)?.name || 'Sem categoria';
      if (categoryAggregated[categoryName]) {
        categoryAggregated[categoryName].revenue += parseFloat(event.event_data?.total || '0');
        categoryAggregated[categoryName].sales += 1;
      }
    }
  }
});
```

**Problemas Identificados**:
1. ❌ `event.product_id` é sempre `null` (verificado no banco)
2. ❌ `event.event_data?.product_id` pode não ser acessado corretamente se `event_data` for string
3. ❌ Usa apenas eventos do período, pode perder dados
4. ❌ Depende de `analytics_events` que pode ter dados incompletos

#### **✅ CÓDIGO CORRIGIDO (Opção A - Correção Rápida)**

```typescript
// Buscar eventos de venda
const { data: salesEvents } = await supabase
  .from('analytics_events')
  .select('product_id, event_data, created_at')
  .eq('seller_id', sellerId)
  .eq('event_type', 'sale')
  .gte('created_at', startDate.toISOString());

// Processar eventos de venda
salesEvents?.forEach(event => {
  // ✅ CORREÇÃO: Extrair product_id corretamente
  let productId: string | null = null;
  
  // Tentar product_id direto
  if (event.product_id) {
    productId = event.product_id;
  }
  // Tentar event_data como objeto
  else if (event.event_data && typeof event.event_data === 'object') {
    productId = event.event_data.product_id || null;
  }
  // Tentar event_data como string JSON
  else if (event.event_data && typeof event.event_data === 'string') {
    try {
      const parsed = JSON.parse(event.event_data);
      productId = parsed.product_id || null;
    } catch (e) {
      if (__DEV__) {
        console.warn('⚠️ Erro ao parsear event_data:', e);
      }
    }
  }
  
  if (productId) {
    const product = categoryProducts?.find(p => p.id === productId);
    if (product) {
      const categoryName = (product.product_categories as any)?.name || 'Sem categoria';
      if (categoryAggregated[categoryName]) {
        // ✅ CORREÇÃO: Extrair total corretamente
        const total = parseFloat(
          (event.event_data?.total || 
           event.event_data?.order_value || 
           '0') as string
        );
        categoryAggregated[categoryName].revenue += total;
        categoryAggregated[categoryName].sales += 1;
      }
    }
  } else {
    // ✅ Log para debug
    if (__DEV__) {
      console.warn('⚠️ Evento de venda sem product_id:', {
        eventId: event.id,
        eventData: event.event_data
      });
    }
  }
});
```

#### **✅ CÓDIGO CORRIGIDO (Opção B - Solução Recomendada)**

```typescript
// ===== ANÁLISE POR CATEGORIA (USANDO ORDERS) =====

// Buscar pedidos do vendedor no período
const { data: orders } = await supabase
  .from('orders')
  .select(`
    id,
    total_amount,
    created_at,
    order_items!inner(
      id,
      product_id,
      total_price,
      quantity,
      products!inner(
        id,
        category_id,
        product_categories!inner(
          id,
          name
        )
      )
    )
  `)
  .eq('seller_id', sellerProfileId) // ✅ Usar seller_profile_id
  .in('status', [
    'PAYMENT_CONFIRMED', 
    'IN_PRODUCTION', 
    'READY_TO_SHIP', 
    'SHIPPED', 
    'DELIVERED', 
    'COMPLETED'
  ])
  .gte('created_at', startDate.toISOString())
  .order('created_at', { ascending: false });

const categoryAggregated: { [key: string]: { revenue: number; sales: number; } } = {};

// Processar pedidos
orders?.forEach(order => {
  if (order.order_items && Array.isArray(order.order_items)) {
    order.order_items.forEach((item: any) => {
      const categoryName = item.products?.product_categories?.name || 'Sem categoria';
      
      if (!categoryAggregated[categoryName]) {
        categoryAggregated[categoryName] = { revenue: 0, sales: 0 };
      }
      
      const itemTotal = parseFloat(item.total_price || '0');
      const itemQuantity = parseInt(item.quantity || '1');
      
      categoryAggregated[categoryName].revenue += itemTotal;
      categoryAggregated[categoryName].sales += itemQuantity; // ✅ Contar quantidade, não apenas 1
    });
  }
});

const category_performance = Object.entries(categoryAggregated)
  .map(([category, data]) => {
    const avg_ticket = data.sales > 0 ? data.revenue / data.sales : 0;
    return {
      category,
      avg_ticket: Math.round(avg_ticket * 100) / 100,
      revenue: Math.round(data.revenue * 100) / 100,
      sales_count: data.sales,
      upsell_potential: 0 // TODO: Implementar cálculo real
    };
  })
  .filter(cat => cat.sales_count > 0) // ✅ Filtrar categorias sem vendas
  .sort((a, b) => b.revenue - a.revenue);
```

---

### **2. CLIENTES FIÉIS/RECORRENTES**

#### **❌ CÓDIGO ATUAL (Problemático)**

```typescript
// Linhas 329-347, 563-574 de use-seller-analytics-pro.ts

// 2. REPEAT CUSTOMERS
const { data: allSales } = await supabase
  .from('analytics_events')
  .select('event_data')
  .eq('seller_id', sellerId)
  .eq('event_type', 'sale')
  .gte('created_at', startDate.toISOString()); // ❌ Filtro de período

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

// ...

// RECEITA RECORRENTE
const loyal_customers_revenue = Object.entries(customerCounts)
  .filter(([_, count]) => count > 1) // ❌ Apenas conta se comprou mais de 1 vez no período
  .reduce((sum, [customerId, _]) => {
    const customerSales = allSales?.filter(sale => sale.event_data?.user_id === customerId) || [];
    return sum + customerSales.reduce((customerSum, sale) => 
      customerSum + (sale.event_data?.total || 0), 0);
  }, 0);

const loyal_customers_percentage = aggregated.sales_revenue > 0 
  ? (loyal_customers_revenue / aggregated.sales_revenue) * 100 
  : 0;
```

**Problemas Identificados**:
1. ❌ Usa apenas eventos do período selecionado
2. ❌ Não verifica se segunda compra foi dentro de 6 meses da primeira
3. ❌ Não considera histórico completo do cliente
4. ❌ Usa `analytics_events` em vez de `orders` (fonte de verdade)

#### **✅ CÓDIGO CORRIGIDO**

```typescript
// ===== CLIENTES FIÉIS/RECORRENTES (CORRIGIDO) =====

// ✅ Buscar TODOS os pedidos do vendedor (sem filtro de período para primeira compra)
const { data: allOrders } = await supabase
  .from('orders')
  .select('id, user_id, total_amount, created_at, order_date')
  .eq('seller_id', sellerProfileId) // ✅ Usar seller_profile_id
  .in('status', [
    'PAYMENT_CONFIRMED', 
    'IN_PRODUCTION', 
    'READY_TO_SHIP', 
    'SHIPPED', 
    'DELIVERED', 
    'COMPLETED'
  ])
  .order('created_at', { ascending: true });

// ✅ Calcular primeira compra de cada cliente
const firstPurchases: { [userId: string]: Date } = {};
const customerOrders: { [userId: string]: Array<{ date: Date; amount: number }> } = {};

allOrders?.forEach(order => {
  const purchaseDate = new Date(order.order_date || order.created_at);
  const userId = order.user_id;
  const total = parseFloat(order.total_amount || '0');
  
  // Registrar primeira compra
  if (!firstPurchases[userId] || purchaseDate < firstPurchases[userId]) {
    firstPurchases[userId] = purchaseDate;
  }
  
  // Registrar todas as compras do cliente
  if (!customerOrders[userId]) {
    customerOrders[userId] = [];
  }
  customerOrders[userId].push({
    date: purchaseDate,
    amount: total
  });
});

// ✅ Identificar clientes fiéis e calcular receita
let loyal_customers_revenue = 0;
let total_revenue = 0;
const loyalCustomers = new Set<string>();

Object.entries(customerOrders).forEach(([userId, orders]) => {
  const firstPurchaseDate = firstPurchases[userId];
  
  orders.forEach(order => {
    total_revenue += order.amount;
    
    // ✅ Cliente fiel: comprou de novo dentro de 6 meses da primeira compra
    if (order.date > firstPurchaseDate) {
      const monthsDiff = (order.date.getTime() - firstPurchaseDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
      
      if (monthsDiff <= 6) {
        loyal_customers_revenue += order.amount;
        loyalCustomers.add(userId);
      }
    }
  });
});

// ✅ Calcular porcentagem
const loyal_customers_percentage = total_revenue > 0 
  ? (loyal_customers_revenue / total_revenue) * 100 
  : 0;

// ✅ Calcular repeat_customers (clientes que compraram mais de uma vez)
const totalCustomers = Object.keys(customerOrders).length;
const repeatCustomers = Object.values(customerOrders)
  .filter(orders => orders.length > 1).length;
const repeat_customers = totalCustomers > 0 
  ? (repeatCustomers / totalCustomers) * 100 
  : 0;

if (__DEV__) {
  console.log('📊 Clientes Fiéis:', {
    totalCustomers,
    loyalCustomers: loyalCustomers.size,
    loyalRevenue: loyal_customers_revenue,
    loyalPercentage: loyal_customers_percentage,
    totalRevenue: total_revenue
  });
}
```

---

## 🔄 COMPARAÇÃO DE RESULTADOS ESPERADOS

### **Cenário de Teste:**
- **Cliente**: `bb08cba5-910b-43a1-bf83-3ceaa21d2211`
- **Total de pedidos**: 9 pedidos
- **Período**: Todos os pedidos

### **Resultado Atual (Incorreto):**
```
Total de vendas: 80 (de analytics_daily_metrics)
Vendas por categoria: 4 (de analytics_events - apenas eventos com product_id)
Clientes fiéis: ~20% (cálculo incorreto)
```

### **Resultado Esperado (Corrigido):**
```
Total de vendas: 9 pedidos (de orders)
Vendas por categoria: 9 itens distribuídos por categoria (de order_items)
Clientes fiéis: 100% (mesmo cliente, todas compras dentro de 6 meses)
```

---

## 📊 QUERIES SQL PARA VALIDAÇÃO

### **Query 1: Verificar vendas por categoria (correto)**
```sql
SELECT 
  COALESCE(pc.name, 'Sem categoria') as category,
  COUNT(DISTINCT o.id) as order_count,
  COUNT(oi.id) as item_count,
  SUM(oi.total_price) as total_revenue
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
JOIN products p ON oi.product_id = p.id
LEFT JOIN product_categories pc ON p.category_id = pc.id
WHERE o.seller_id = '006c918b-31c2-4fe4-9a43-f605cbe8a6b8' -- seller_profile_id
  AND o.status IN ('PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED')
GROUP BY pc.name
ORDER BY total_revenue DESC;
```

### **Query 2: Verificar clientes fiéis (correto)**
```sql
WITH first_purchases AS (
  SELECT 
    user_id,
    seller_id,
    MIN(COALESCE(order_date, created_at)) as first_purchase_date
  FROM orders
  WHERE seller_id = '006c918b-31c2-4fe4-9a43-f605cbe8a6b8'
    AND status IN ('PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED')
  GROUP BY user_id, seller_id
),
all_purchases AS (
  SELECT 
    o.user_id,
    o.seller_id,
    o.id as order_id,
    o.total_amount,
    COALESCE(o.order_date, o.created_at) as purchase_date,
    fp.first_purchase_date,
    CASE 
      WHEN COALESCE(o.order_date, o.created_at) > fp.first_purchase_date 
        AND COALESCE(o.order_date, o.created_at) <= fp.first_purchase_date + INTERVAL '6 months'
      THEN true
      ELSE false
    END as is_loyal
  FROM orders o
  JOIN first_purchases fp ON o.user_id = fp.user_id AND o.seller_id = fp.seller_id
  WHERE o.seller_id = '006c918b-31c2-4fe4-9a43-f605cbe8a6b8'
    AND o.status IN ('PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED')
)
SELECT 
  COUNT(DISTINCT user_id) as total_customers,
  COUNT(DISTINCT CASE WHEN is_loyal THEN user_id END) as loyal_customers,
  SUM(total_amount) as total_revenue,
  SUM(CASE WHEN is_loyal THEN total_amount ELSE 0 END) as loyal_revenue,
  ROUND(100.0 * SUM(CASE WHEN is_loyal THEN total_amount ELSE 0 END) / NULLIF(SUM(total_amount), 0), 2) as loyal_percentage
FROM all_purchases;
```

---

## ✅ CHECKLIST DE IMPLEMENTAÇÃO

### **Fase 1: Vendas por Categoria**
- [ ] Decidir entre Opção A (rápida) ou Opção B (recomendada)
- [ ] Implementar correção escolhida
- [ ] Adicionar logs de debug
- [ ] Testar com dados reais
- [ ] Validar resultados

### **Fase 2: Clientes Fiéis**
- [ ] Implementar código corrigido usando `orders`
- [ ] Testar lógica de 6 meses
- [ ] Validar cálculo de receita
- [ ] Adicionar logs de debug
- [ ] Testar com dados reais

### **Fase 3: Validação Geral**
- [ ] Comparar resultados antes/depois
- [ ] Verificar performance
- [ ] Adicionar testes unitários
- [ ] Documentar mudanças
- [ ] Deploy em produção

---

**Última atualização**: 2025-01-XX

