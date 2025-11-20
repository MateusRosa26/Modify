# 📊 COMPARAÇÃO: DADOS REAIS vs DADOS QUE DEVEM APARECER

## ✅ DADOS REAIS NO BANCO (FONTE DE VERDADE)

### **TODOS OS TEMPOS:**
- **Total de pedidos**: 9 pedidos
- **Total de itens vendidos**: **11 itens**
- **Receita total**: **R$ 2.589,90**

### **ÚLTIMOS 30 DIAS:**
- **Total de pedidos**: 6 pedidos
- **Total de itens vendidos**: **8 itens**
- **Receita total**: **R$ 1.852,90**

---

## ❌ O QUE ESTÁ APARECENDO (ERRADO)

### **Total de Vendas:**
- ❌ **80+ vendas** (de `analytics_daily_metrics`)

### **Receita Total:**
- ❌ **R$ 22.202,00** (de `analytics_daily_metrics`)

---

## ✅ O QUE DEVE APARECER (CORRETO)

### **Período: 30 dias (padrão)**

#### **Total de Vendas:**
- ✅ **8 itens** (não 80+)

#### **Receita Total:**
- ✅ **R$ 1.852,90** (não R$ 22.202,00)

#### **Vendas por Categoria:**
- ✅ Blusas e Camisas: **4 itens**, R$ 756,00 (50%)
- ✅ Vestidos: **3 itens**, R$ 897,00 (37.5%)
- ✅ Casacos e Jaquetas: **1 item**, R$ 199,90 (12.5%)

#### **Top Produtos:**
- ✅ **#1**: Vestido Upcycling Floral - **3 vendas**, R$ 897,00
- ✅ **#2**: Blusa Vintage Anos 90 - **4 vendas**, R$ 756,00
- ✅ **#3**: Jaqueta Denim Vintage - **1 venda**, R$ 199,90

---

## 🔍 ANÁLISE DA DISCREPÂNCIA

### **Por que analytics_daily_metrics mostra 81 vendas?**

**Dados reais**: 8 itens (30 dias)
**analytics_daily_metrics**: 81 vendas (30 dias)

**Diferença**: 73 vendas a mais! ❌

**Possíveis causas**:
1. Eventos duplicados em `analytics_events`
2. Agregação incorreta na edge function
3. Dados de teste não limpos
4. Problemas no tracking de eventos

**Solução**: ✅ **JÁ IMPLEMENTADA** - Usar `order_items` diretamente

---

## ✅ CORREÇÃO IMPLEMENTADA

### **Código Corrigido (linhas 278-333)**

```typescript
// ✅ SEMPRE buscar dados reais de order_items
const { data: periodOrdersForSales } = await supabase
  .from('orders')
  .select('id')
  .eq('seller_id', sellerProfileId)
  .in('status', [...])
  .gte('created_at', startDate.toISOString());

const orderIds = periodOrdersForSales?.map(o => o.id) || [];

if (orderIds.length > 0) {
  const { data: realSalesData } = await supabase
    .from('order_items')
    .select('id, total_price, quantity')
    .in('order_id', orderIds);

  // Calcular dados reais
  realSalesCount = realSalesData?.length || 0; // 8 itens ✅
  realSalesRevenue = realSalesData?.reduce(...) || 0; // R$ 1.852,90 ✅
}

// ✅ SEMPRE sobrescrever (mesmo que seja 0)
aggregated.sales_count = realSalesCount; // 8 ✅
aggregated.sales_revenue = realSalesRevenue; // R$ 1.852,90 ✅
```

---

## 📊 VALIDAÇÃO FINAL

### **Query SQL de Validação:**

```sql
-- Dados reais (30 dias)
SELECT 
  COUNT(oi.id) as total_itens,        -- Resultado: 8 ✅
  SUM(oi.total_price) as receita      -- Resultado: R$ 1.852,90 ✅
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
WHERE o.seller_id = '006c918b-31c2-4fe4-9a43-f605cbe8a6b8'
  AND o.status IN ('PAYMENT_CONFIRMED', ...)
  AND o.created_at >= NOW() - INTERVAL '30 days';
```

### **Resultado Esperado:**
- ✅ **8 itens**
- ✅ **R$ 1.852,90**

---

## 🎯 CHECKLIST DE VALIDAÇÃO

- [x] Código corrigido para usar `order_items`
- [x] Dados reais validados no banco
- [x] Query SQL testada e funcionando
- [ ] **AGUARDANDO**: Teste no app para confirmar que aparece 8 vendas

---

## ⚠️ POSSÍVEL PROBLEMA

Se ainda estiver aparecendo 80 vendas, pode ser:

1. **Cache do React Query**: O cache pode estar mostrando dados antigos
   - **Solução**: Limpar cache ou aguardar refetch

2. **Período diferente**: Pode estar usando período diferente de 30 dias
   - **Solução**: Verificar qual período está selecionado no frontend

3. **Outro lugar usando analytics_daily_metrics**: Pode haver outro componente usando os dados antigos
   - **Solução**: Verificar se há outros hooks ou componentes usando esses dados

---

**Status**: ✅ **CÓDIGO CORRIGIDO - AGUARDANDO TESTE NO APP**

