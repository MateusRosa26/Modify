# 📊 ANÁLISE DE INCONSISTÊNCIAS - ANALYTICS PRO DO VENDEDOR

## 🎯 RESUMO EXECUTIVO

Análise completa dos cálculos das analytics pro do vendedor identificando inconsistências críticas em:
1. **Vendas por Categoria** - Discrepância entre total de vendas (80) e vendas por categoria (4)
2. **Clientes Fiéis/Recorrentes** - Cálculo incorreto da receita de clientes fiéis

---

## 🔍 PROBLEMA 1: VENDAS POR CATEGORIA

### **Sintoma Reportado**
- Total de vendas: **80 vendas**
- Vendas por categoria: **apenas 4 vendas**

### **Causa Raiz Identificada**

#### **1.1. Product ID não está sendo capturado corretamente**

**Localização**: `apps/mobile/hooks/use-seller-analytics-pro.ts` (linhas 515-547)

**Problema**:
- Os eventos de venda em `analytics_events` têm `product_id = null` na coluna
- O `product_id` está armazenado dentro de `event_data->>'product_id'` (JSONB)
- O código tenta usar `event.product_id || event.event_data?.product_id`, mas a verificação pode falhar

**Evidência do Banco**:
```sql
-- Consulta realizada mostra:
SELECT product_id, event_data->>'product_id' as product_id_in_data
FROM analytics_events WHERE event_type = 'sale';
-- Resultado: product_id = null, product_id_in_data = '8a90db2b-1a75-4426-b527-7a000a01800e'
```

**Código Atual (Problemático)**:
```typescript
// Linha 535
const productId = event.product_id || event.event_data?.product_id;
if (productId) {
  const product = categoryProducts?.find(p => p.id === productId);
  // ...
}
```

**Problema**: Se `event.product_id` for `null` e `event.event_data?.product_id` não for acessado corretamente, nenhuma venda será contada.

#### **1.2. Fonte de dados incorreta**

**Problema**:
- O código usa apenas `analytics_events` para calcular vendas por categoria
- A tabela `orders` e `order_items` contém os dados reais e confiáveis das vendas
- `analytics_events` pode ter dados incompletos ou desatualizados

**Evidência**:
- `analytics_events`: Apenas 5 eventos de venda
- `analytics_daily_metrics`: Mostra `sales_count` agregado (pode ter 80 vendas somadas)
- `orders` + `order_items`: Fonte de verdade com todos os pedidos

#### **1.3. Filtro de período pode estar excluindo dados**

**Problema**:
- O código filtra eventos por `created_at >= startDate`
- Mas `analytics_daily_metrics` pode ter dados agregados de períodos diferentes
- Pode haver descompasso entre eventos individuais e métricas agregadas

---

## 🔍 PROBLEMA 2: CLIENTES FIÉIS/RECORRENTES

### **Sintoma Reportado**
- Todas as compras foram feitas pelo mesmo cliente de testes
- O valor de clientes fiéis é uma fração muito baixa do total
- Deveria ser 100% (ou próximo) já que é o mesmo cliente

### **Causa Raiz Identificada**

#### **2.1. Definição incorreta de cliente fiel**

**Localização**: `apps/mobile/hooks/use-seller-analytics-pro.ts` (linhas 329-347, 563-574)

**Definição Esperada** (conforme requisito):
> "Cliente que comprou de novo dentro de 6 meses da primeira compra"

**Definição Atual (Incorreta)**:
```typescript
// Linha 346
const repeatCustomers = Object.values(customerCounts).filter(count => count > 1).length;
```
- Apenas conta clientes que compraram mais de uma vez
- **NÃO verifica se foi dentro de 6 meses da primeira compra**
- **NÃO considera todas as compras do cliente, apenas as do período selecionado**

#### **2.2. Fonte de dados incorreta**

**Problema**:
- Usa apenas `analytics_events` com filtro de período
- Deveria usar `orders` que tem histórico completo
- Um cliente pode ter comprado há 7 meses (fora do período), mas a segunda compra dentro de 6 meses da primeira deveria contar como fiel

**Código Atual (Problemático)**:
```typescript
// Linha 330-335
const { data: allSales } = await supabase
  .from('analytics_events')
  .select('event_data')
  .eq('seller_id', sellerId)
  .eq('event_type', 'sale')
  .gte('created_at', startDate.toISOString()); // ❌ Filtro de período exclui histórico
```

#### **2.3. Cálculo de receita de clientes fiéis incorreto**

**Problema**:
```typescript
// Linha 565-570
const loyal_customers_revenue = Object.entries(customerCounts)
  .filter(([_, count]) => count > 1) // ❌ Apenas conta se comprou mais de 1 vez no período
  .reduce((sum, [customerId, _]) => {
    const customerSales = allSales?.filter(sale => sale.event_data?.user_id === customerId) || [];
    return sum + customerSales.reduce((customerSum, sale) => customerSum + (sale.event_data?.total || 0), 0);
  }, 0);
```

**Problemas**:
1. Soma apenas vendas do período selecionado
2. Não verifica se a segunda compra foi dentro de 6 meses da primeira
3. Se um cliente comprou 1 vez há 8 meses e 1 vez no período, não conta como fiel (deveria contar se a segunda foi dentro de 6 meses da primeira)

#### **2.4. Mapeamento de seller_id inconsistente**

**Problema**:
- `analytics_events.seller_id` = `user_id` (06608728-c005-42cc-855d-77795d77f2b9)
- `orders.seller_id` = `seller_profile_id` (006c918b-31c2-4fe4-9a43-f605cbe8a6b8)
- Isso pode causar problemas na correlação se tentarmos usar ambas as fontes

**Evidência**:
```sql
-- seller_profiles.id = 006c918b-31c2-4fe4-9a43-f605cbe8a6b8
-- seller_profiles.user_id = 06608728-c005-42cc-855d-77795d77f2b9
-- analytics_events.seller_id = 06608728-c005-42cc-855d-77795d77f2b9 (user_id) ✅
-- orders.seller_id = 006c918b-31c2-4fe4-9a43-f605cbe8a6b8 (seller_profile_id) ✅
```

---

## 📋 PLANOS DE CORREÇÃO

### **CORREÇÃO 1: VENDAS POR CATEGORIA**

#### **Opção A: Corrigir uso de analytics_events (Solução Rápida)**

**Ações**:
1. Corrigir extração do `product_id` de `event_data`
2. Garantir que `event_data?.product_id` seja sempre verificado
3. Adicionar logs para debug

**Código Sugerido**:
```typescript
// Processar eventos de venda
salesEvents?.forEach(event => {
  // ✅ CORREÇÃO: Extrair product_id corretamente de event_data
  const productId = event.product_id || 
                    event.event_data?.product_id || 
                    (typeof event.event_data === 'string' ? JSON.parse(event.event_data)?.product_id : null);
  
  if (productId) {
    const product = categoryProducts?.find(p => p.id === productId);
    if (product) {
      const categoryName = (product.product_categories as any)?.name || 'Sem categoria';
      if (categoryAggregated[categoryName]) {
        const total = parseFloat(event.event_data?.total || event.event_data?.order_value || '0');
        categoryAggregated[categoryName].revenue += total;
        categoryAggregated[categoryName].sales += 1;
      }
    }
  } else {
    // Log para debug
    if (__DEV__) {
      console.warn('⚠️ Evento de venda sem product_id:', event.id, event.event_data);
    }
  }
});
```

**Prós**: Solução rápida, mantém arquitetura atual
**Contras**: Ainda depende de `analytics_events` que pode ter dados incompletos

#### **Opção B: Usar orders + order_items (Solução Recomendada)**

**Ações**:
1. Substituir consulta de `analytics_events` por `orders` + `order_items`
2. Usar `seller_profile_id` para buscar pedidos
3. Agrupar por categoria via `products.category_id`

**Código Sugerido**:
```typescript
// ===== ANÁLISE POR CATEGORIA (CORRIGIDO) =====

// Buscar pedidos do vendedor no período
const { data: orders } = await supabase
  .from('orders')
  .select(`
    id,
    total_amount,
    order_items!inner(
      id,
      product_id,
      total_price,
      quantity,
      products!inner(
        id,
        category_id,
        product_categories!inner(name)
      )
    )
  `)
  .eq('seller_id', sellerProfileId) // ✅ Usar seller_profile_id
  .in('status', ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'])
  .gte('created_at', startDate.toISOString());

const categoryAggregated: { [key: string]: { revenue: number; sales: number; } } = {};

// Processar pedidos
orders?.forEach(order => {
  order.order_items?.forEach((item: any) => {
    const categoryName = item.products?.product_categories?.name || 'Sem categoria';
    
    if (!categoryAggregated[categoryName]) {
      categoryAggregated[categoryName] = { revenue: 0, sales: 0 };
    }
    
    categoryAggregated[categoryName].revenue += parseFloat(item.total_price || '0');
    categoryAggregated[categoryName].sales += parseInt(item.quantity || '1');
  });
});
```

**Prós**: 
- Usa fonte de verdade (orders)
- Dados sempre corretos e atualizados
- Não depende de eventos de analytics

**Contras**: 
- Requer mudança maior na arquitetura
- Pode ser mais lento se houver muitos pedidos

---

### **CORREÇÃO 2: CLIENTES FIÉIS/RECORRENTES**

#### **Solução Recomendada: Usar orders com lógica correta**

**Ações**:
1. Usar tabela `orders` em vez de `analytics_events`
2. Implementar lógica correta: "comprou de novo dentro de 6 meses da primeira compra"
3. Considerar TODAS as compras do cliente, não apenas do período
4. Calcular receita de clientes fiéis corretamente

**Código Sugerido**:
```typescript
// ===== RECEITA RECORRENTE (CORRIGIDO) =====

// Buscar TODOS os pedidos do vendedor (sem filtro de período para primeira compra)
const { data: allOrders } = await supabase
  .from('orders')
  .select('id, user_id, total_amount, created_at, order_date')
  .eq('seller_id', sellerProfileId) // ✅ Usar seller_profile_id
  .in('status', ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED']);

// Calcular primeira compra de cada cliente
const firstPurchases: { [userId: string]: Date } = {};
allOrders?.forEach(order => {
  const purchaseDate = new Date(order.order_date || order.created_at);
  const userId = order.user_id;
  
  if (!firstPurchases[userId] || purchaseDate < firstPurchases[userId]) {
    firstPurchases[userId] = purchaseDate;
  }
});

// Identificar clientes fiéis e calcular receita
let loyal_customers_revenue = 0;
let total_revenue = 0;

allOrders?.forEach(order => {
  const purchaseDate = new Date(order.order_date || order.created_at);
  const userId = order.user_id;
  const firstPurchaseDate = firstPurchases[userId];
  const total = parseFloat(order.total_amount || '0');
  
  total_revenue += total;
  
  // ✅ Cliente fiel: comprou de novo dentro de 6 meses da primeira compra
  if (purchaseDate > firstPurchaseDate) {
    const monthsDiff = (purchaseDate.getTime() - firstPurchaseDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
    if (monthsDiff <= 6) {
      loyal_customers_revenue += total;
    }
  }
});

const loyal_customers_percentage = total_revenue > 0 
  ? (loyal_customers_revenue / total_revenue) * 100 
  : 0;
```

**Prós**:
- Implementa corretamente a definição de cliente fiel
- Usa fonte de verdade (orders)
- Considera histórico completo do cliente

**Contras**:
- Requer consulta a todos os pedidos (pode ser lento para vendedores com muitos pedidos)
- Pode precisar de otimização com índices

---

## 🔧 CORREÇÕES ADICIONAIS RECOMENDADAS

### **1. Consistência de seller_id**

**Problema**: 
- `analytics_events` usa `user_id`
- `orders` usa `seller_profile_id`
- Código precisa mapear corretamente

**Solução**:
```typescript
// No início do hook, já temos:
const sellerId = user.id; // Para analytics tables (user_id)
const sellerProfileId = sellerProfile.id; // Para products/orders JOINs

// ✅ Manter essa separação clara e usar corretamente em cada consulta
```

### **2. Adicionar validação e logs**

**Sugestão**:
```typescript
if (__DEV__) {
  console.log('📊 Vendas por categoria - Total de eventos:', salesEvents?.length);
  console.log('📊 Vendas por categoria - Eventos com product_id:', 
    salesEvents?.filter(e => e.product_id || e.event_data?.product_id).length);
  console.log('📊 Vendas por categoria - Resultado:', category_performance);
}
```

### **3. Tratamento de erros**

**Sugestão**:
```typescript
if (!categoryProducts || categoryProducts.length === 0) {
  console.warn('⚠️ Nenhum produto encontrado para o vendedor');
  return []; // Retornar array vazio em vez de processar eventos sem produtos
}
```

---

## 📊 RESUMO DAS INCONSISTÊNCIAS

| Problema | Localização | Severidade | Solução Recomendada |
|----------|------------|------------|---------------------|
| Product ID não extraído corretamente | `use-seller-analytics-pro.ts:535` | 🔴 Alta | Opção B: Usar orders + order_items |
| Fonte de dados incorreta (analytics_events) | `use-seller-analytics-pro.ts:516-521` | 🔴 Alta | Opção B: Usar orders + order_items |
| Definição incorreta de cliente fiel | `use-seller-analytics-pro.ts:346` | 🔴 Alta | Implementar lógica de 6 meses |
| Filtro de período exclui histórico | `use-seller-analytics-pro.ts:335` | 🟡 Média | Remover filtro para primeira compra |
| Cálculo de receita incorreto | `use-seller-analytics-pro.ts:565-570` | 🔴 Alta | Recalcular usando orders |

---

## ✅ PRÓXIMOS PASSOS

1. **Revisar e aprovar planos de correção**
2. **Implementar Opção B para vendas por categoria** (recomendado)
3. **Implementar solução corrigida para clientes fiéis**
4. **Adicionar testes unitários** para validar cálculos
5. **Validar com dados reais** após implementação
6. **Monitorar performance** e otimizar se necessário

---

## 📝 NOTAS TÉCNICAS

- **Banco de dados**: Supabase (PostgreSQL)
- **Projeto ID**: `ubbihsxoyvkprmtaqile`
- **Seller ID analisado**: `06608728-c005-42cc-855d-77795d77f2b9` (user_id)
- **Seller Profile ID**: `006c918b-31c2-4fe4-9a43-f605cbe8a6b8`

---

**Data da Análise**: 2025-01-XX
**Analista**: AI Assistant
**Status**: ⏳ Aguardando aprovação para implementação

