# 🔍 ANÁLISE DE DISCREPÂNCIA - DADOS REAIS vs EXIBIDOS

## 📊 DADOS REAIS NO BANCO (FONTE DE VERDADE)

### **Total de Vendas (TODOS OS TEMPOS)**
- **Total de pedidos**: 9 pedidos
- **Total de itens vendidos**: 11 itens
- **Receita total**: R$ 2.589,90
- **Primeira venda**: 2025-07-31
- **Última venda**: 2025-11-19

### **Vendas por Categoria (TODOS OS TEMPOS)**
| Categoria | Itens | Receita | Ticket Médio |
|-----------|-------|---------|--------------|
| **Vestidos** | 5 itens | R$ 1.445,00 | R$ 289,00 |
| **Blusas e Camisas** | 5 itens | R$ 945,00 | R$ 189,00 |
| **Casacos e Jaquetas** | 1 item | R$ 199,90 | R$ 199,90 |
| **TOTAL** | **11 itens** | **R$ 2.589,90** | - |

### **Detalhamento dos Produtos Vendidos**
1. **Vestido Upcycling Floral** (Vestidos) - 5 vendas
   - 2025-07-31: R$ 249,00
   - 2025-09-05: R$ 299,00
   - 2025-11-14: R$ 299,00 (2x)
   - 2025-11-19: R$ 299,00

2. **Blusa Vintage Anos 90** (Blusas e Camisas) - 5 vendas
   - 2025-08-05: R$ 189,00
   - 2025-11-02: R$ 189,00
   - 2025-11-06: R$ 189,00
   - 2025-11-14: R$ 189,00
   - 2025-11-19: R$ 189,00

3. **Jaqueta Denim Vintage** (Casacos e Jaquetas) - 1 venda
   - 2025-11-02: R$ 199,90

---

## ⚠️ PROBLEMA IDENTIFICADO

### **Analytics Daily Metrics vs Orders Reais**

**Analytics Daily Metrics** (acumulado):
- **Total de vendas**: 83 vendas (sales_count)
- **Receita total**: R$ 22.501,98

**Orders Reais**:
- **Total de pedidos**: 9 pedidos
- **Total de itens**: 11 itens
- **Receita total**: R$ 2.589,90

### **Discrepância Enorme!**

A diferença é de **72 vendas** e **R$ 19.912,08**!

**Possíveis causas**:
1. `analytics_events` está contando eventos duplicados ou incorretos
2. `analytics_daily_metrics` está agregando dados de outros vendedores ou períodos incorretos
3. Há eventos de teste ou dados antigos que não foram limpos
4. O `seller_id` em `analytics_daily_metrics` pode estar incorreto

---

## 🔍 ANÁLISE DO CÓDIGO ATUAL

### **O que o código está fazendo:**

1. **Vendas por Categoria**:
   - ✅ Usa `order_items` (correto)
   - ✅ Filtra por período (30 dias por padrão)
   - ⚠️ **PROBLEMA**: Só mostra vendas do período, não todas

2. **Total de Vendas**:
   - ❌ Usa `analytics_daily_metrics.sales_count` (INCORRETO - mostra 83)
   - ✅ Deveria usar `orders` + `order_items` (mostraria 11 itens)

---

## ✅ DADOS CORRETOS QUE DEVERIAM APARECER

### **Se o período for 30 dias (padrão):**
- **Vendas por categoria**:
  - Vestidos: 3 itens, R$ 897,00
  - Blusas e Camisas: 4 itens, R$ 756,00
  - Casacos e Jaquetas: 1 item, R$ 199,90
  - **Total**: 8 itens, R$ 1.852,90

### **Se o período for TODOS OS TEMPOS:**
- **Vendas por categoria**:
  - Vestidos: 5 itens, R$ 1.445,00
  - Blusas e Camisas: 5 itens, R$ 945,00
  - Casacos e Jaquetas: 1 item, R$ 199,90
  - **Total**: 11 itens, R$ 2.589,90

---

## 🎯 CORREÇÕES NECESSÁRIAS

1. **Total de Vendas (`sales_count`)**:
   - ❌ Atualmente: Usa `analytics_daily_metrics.sales_count` (83 vendas - ERRADO)
   - ✅ Deveria: Usar `COUNT(order_items)` de `orders` (11 itens - CORRETO)

2. **Receita Total (`sales_revenue`)**:
   - ❌ Atualmente: Usa `analytics_daily_metrics.sales_revenue` (R$ 22.501,98 - ERRADO)
   - ✅ Deveria: Usar `SUM(order_items.total_price)` de `orders` (R$ 2.589,90 - CORRETO)

3. **Vendas por Categoria**:
   - ✅ Código atual está correto (usa `order_items`)
   - ⚠️ Mas pode estar mostrando apenas período de 30 dias quando usuário espera ver todas

---

## 📝 PRÓXIMOS PASSOS

1. Verificar qual período está sendo usado no frontend
2. Corrigir `sales_count` e `sales_revenue` para usar `orders` em vez de `analytics_daily_metrics`
3. Verificar se há dados incorretos em `analytics_daily_metrics` que precisam ser limpos

