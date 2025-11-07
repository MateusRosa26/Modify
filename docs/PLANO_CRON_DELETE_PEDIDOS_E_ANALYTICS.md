# 🗑️ PLANO: CRON PARA DELETAR PEDIDOS PENDING_PAYMENT E AJUSTAR ANALYTICS

## 📋 **VISÃO GERAL**

Este documento descreve o plano completo para implementar duas funcionalidades críticas:

1. **Cron Job Automático**: Deletar pedidos com status `PENDING_PAYMENT` que estejam há 2+ dias sem confirmação de pagamento
2. **Ajuste de Analytics**: Garantir que as analytics só computem pedidos com status `PAYMENT_CONFIRMED`

---

## 🎯 **OBJETIVO 1: CRON PARA DELETAR PEDIDOS PENDING_PAYMENT**

### **Contexto Atual**

- **Status do Pedido**: Quando um pedido é criado no checkout, ele recebe o status `PENDING_PAYMENT`
- **Problema**: Pedidos que não são pagos ficam indefinidamente no banco de dados
- **Solução**: Criar um cron job que rode diariamente e delete pedidos `PENDING_PAYMENT` com mais de 2 dias

### **Análise do Banco de Dados**

#### **Tabela `orders`:**
```sql
-- Campos relevantes identificados:
- id (UUID)
- status (VARCHAR) -- Valores: 'PENDING_PAYMENT', 'PAYMENT_CONFIRMED', etc.
- created_at (TIMESTAMPTZ) -- Data de criação do pedido
- updated_at (TIMESTAMPTZ) -- Última atualização
- user_id (UUID) -- Referência ao usuário
- seller_id (UUID) -- Referência ao vendedor
```

#### **Tabela `order_items`:**
```sql
-- Relacionamento com orders via order_id
-- IMPORTANTE: Ao deletar um pedido, os itens devem ser deletados também (CASCADE)
```

### **Estratégia de Implementação**

#### **Opção 1: Edge Function + pg_cron (RECOMENDADO)**
- Criar uma Edge Function no Supabase que deleta os pedidos
- Configurar um cron job usando `pg_cron` que chama a Edge Function diariamente
- **Vantagens**: 
  - Mais seguro (usa Service Role Key)
  - Pode adicionar logs e notificações
  - Fácil de monitorar e debugar

#### **Opção 2: Função SQL + pg_cron (ALTERNATIVA)**
- Criar uma função SQL que deleta os pedidos diretamente
- Configurar um cron job que executa a função SQL
- **Vantagens**: 
  - Mais simples
  - Execução mais rápida
- **Desvantagens**: 
  - Menos flexível para logs
  - Mais difícil de monitorar

### **Plano de Implementação - Opção 1 (Recomendada)**

#### **STEP 1: Criar Edge Function `delete-pending-orders`**

**Localização**: `supabase/functions/delete-pending-orders/index.ts`

**Funcionalidade**:
- Buscar todos os pedidos com `status = 'PENDING_PAYMENT'`
- Filtrar pedidos onde `created_at < NOW() - INTERVAL '2 days'`
- Deletar os pedidos encontrados (os `order_items` serão deletados automaticamente via CASCADE)
- Registrar logs da operação
- Retornar estatísticas (quantos pedidos foram deletados)

**Código Proposto**:
```typescript
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async (req: Request) => {
  try {
    // Criar cliente Supabase com Service Role Key
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Calcular data limite (2 dias atrás)
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    const cutoffDate = twoDaysAgo.toISOString();

    console.log(`🔍 Buscando pedidos PENDING_PAYMENT criados antes de: ${cutoffDate}`);

    // 1. Buscar pedidos elegíveis para deleção
    const { data: ordersToDelete, error: fetchError } = await supabase
      .from('orders')
      .select('id, order_number, user_id, seller_id, total_amount, created_at')
      .eq('status', 'PENDING_PAYMENT')
      .lt('created_at', cutoffDate);

    if (fetchError) {
      throw new Error(`Erro ao buscar pedidos: ${fetchError.message}`);
    }

    if (!ordersToDelete || ordersToDelete.length === 0) {
      return new Response(JSON.stringify({
        success: true,
        message: 'Nenhum pedido encontrado para deleção',
        deleted_count: 0,
        cutoff_date: cutoffDate
      }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      });
    }

    console.log(`📋 Encontrados ${ordersToDelete.length} pedidos para deletar`);

    // 2. Deletar pedidos (order_items serão deletados automaticamente via CASCADE)
    const orderIds = ordersToDelete.map(order => order.id);
    
    const { error: deleteError } = await supabase
      .from('orders')
      .delete()
      .in('id', orderIds);

    if (deleteError) {
      throw new Error(`Erro ao deletar pedidos: ${deleteError.message}`);
    }

    console.log(`✅ ${orderIds.length} pedidos deletados com sucesso`);

    // 3. Calcular estatísticas
    const totalAmount = ordersToDelete.reduce((sum, order) => sum + (order.total_amount || 0), 0);
    const uniqueUsers = new Set(ordersToDelete.map(order => order.user_id)).size;
    const uniqueSellers = new Set(ordersToDelete.map(order => order.seller_id)).size;

    return new Response(JSON.stringify({
      success: true,
      message: `Pedidos deletados com sucesso`,
      deleted_count: orderIds.length,
      cutoff_date: cutoffDate,
      statistics: {
        total_amount_deleted: totalAmount,
        unique_users_affected: uniqueUsers,
        unique_sellers_affected: uniqueSellers,
        order_ids: orderIds
      }
    }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200
    });

  } catch (error) {
    console.error('❌ Erro na função delete-pending-orders:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500
    });
  }
});
```

#### **STEP 2: Configurar Cron Job no Supabase**

**Método 1: Via Migração SQL**

Criar arquivo: `supabase/migrations/YYYYMMDDHHMMSS_setup_delete_pending_orders_cron.sql`

```sql
-- Verificar se pg_cron está habilitado
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Remover job existente se houver (para evitar duplicatas)
SELECT cron.unschedule('delete-pending-orders-daily')
WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'delete-pending-orders-daily'
);

-- Criar cron job que executa diariamente às 03:00 (3h da manhã)
-- Nota: Substituir YOUR_PROJECT_REF e YOUR_SERVICE_ROLE_KEY pelos valores reais
SELECT cron.schedule(
  'delete-pending-orders-daily',
  '0 3 * * *', -- Executa todo dia às 03:00
  $$
  SELECT net.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/delete-pending-orders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer YOUR_SERVICE_ROLE_KEY'
    ),
    body := '{}'::jsonb
  );
  $$
);
```

**Método 2: Via SQL Editor do Supabase (Manual)**

1. Acessar SQL Editor no Dashboard do Supabase
2. Executar o SQL acima (substituindo os valores)
3. Verificar se o job foi criado: `SELECT * FROM cron.job WHERE jobname = 'delete-pending-orders-daily';`

#### **STEP 3: Testar a Função Manualmente**

**Antes de ativar o cron**, testar a Edge Function manualmente:

1. **Via Dashboard do Supabase**:
   - Ir em Edge Functions → `delete-pending-orders`
   - Clicar em "Invoke" com body vazio `{}`
   - Verificar logs e resposta

2. **Via SQL (testar cron manualmente)**:
```sql
-- Executar o job manualmente uma vez
SELECT cron.run_job('delete-pending-orders-daily');
```

#### **STEP 4: Monitoramento e Logs**

**Verificar execuções do cron**:
```sql
-- Ver histórico de execuções
SELECT 
  jobid,
  jobname,
  start_time,
  end_time,
  status,
  return_message
FROM cron.job_run_details
WHERE jobname = 'delete-pending-orders-daily'
ORDER BY start_time DESC
LIMIT 10;
```

**Verificar pedidos PENDING_PAYMENT antigos** (antes de rodar):
```sql
-- Ver quantos pedidos seriam deletados
SELECT 
  COUNT(*) as total_pending_old,
  SUM(total_amount) as total_amount,
  MIN(created_at) as oldest_order,
  MAX(created_at) as newest_order
FROM orders
WHERE status = 'PENDING_PAYMENT'
  AND created_at < NOW() - INTERVAL '2 days';
```

---

## 🎯 **OBJETIVO 2: AJUSTAR ANALYTICS PARA SÓ COMPUTAR PAYMENT_CONFIRMED**

### **Contexto Atual**

#### **Sistema de Analytics Identificado:**

1. **Tabela `analytics_events`**: Armazena eventos brutos
   - Eventos relevantes: `order_review`, `sale`
   - Campo `event_data` (JSONB) contém dados do pedido

2. **Tabela `analytics_daily_metrics`**: Métricas agregadas diárias
   - Campos: `sales_count`, `sales_revenue`, `order_reviews`
   - Agregadas a partir de `analytics_events`

3. **Edge Function `analytics-aggregation`**: Agrega eventos diariamente
   - Executa às 02:00 via cron
   - Processa eventos do dia anterior

#### **Problema Identificado:**

Atualmente, o sistema de analytics pode estar computando:
- Eventos `sale` que foram disparados antes da confirmação do pagamento
- Pedidos que ainda estão em `PENDING_PAYMENT`
- Métricas baseadas em pedidos não confirmados

#### **Solução Proposta:**

Garantir que as analytics só computem pedidos com `status = 'PAYMENT_CONFIRMED'` ou superior.

### **Análise do Fluxo Atual**

#### **Fluxo de Criação de Pedido:**
1. Usuário faz checkout → Pedido criado com `status = 'PENDING_PAYMENT'`
2. Evento `order_review` é disparado (revisão do pedido)
3. Pagamento processado → **AQUI DEVERIA** atualizar para `PAYMENT_CONFIRMED`
4. Evento `sale` é disparado → **PROBLEMA**: Pode ser disparado antes da confirmação

#### **Onde os Eventos são Disparados:**

**`apps/mobile/hooks/checkout/use-checkout.ts`**:
- Linha 129: `trackOrderReview` é chamado (OK - é apenas revisão)
- Linha 119: `trackSale` é chamado via `useAnalyticsUnified` (PROBLEMA POTENCIAL)

**`apps/mobile/hooks/use-checkout.ts`**:
- Linha 88: `trackSale` é chamado após simular pagamento (PROBLEMA: não verifica status)

### **Estratégia de Implementação**

#### **Abordagem 1: Filtrar na Agregação (RECOMENDADO)**
- Modificar a Edge Function `analytics-aggregation` para verificar o status do pedido antes de agregar
- Só agregar eventos `sale` se o pedido correspondente tiver `status = 'PAYMENT_CONFIRMED'` ou superior
- **Vantagem**: Não precisa mudar onde os eventos são disparados

#### **Abordagem 2: Filtrar na Query de Analytics**
- Modificar os hooks `useSellerAnalytics` e `useSellerAnalyticsPro` para filtrar apenas pedidos confirmados
- **Vantagem**: Mais simples, não precisa modificar Edge Function
- **Desvantagem**: Pode ter dados inconsistentes na tabela `analytics_daily_metrics`

#### **Abordagem 3: Validar ao Disparar Evento (PREVENTIVO)**
- Modificar `trackSale` para só disparar se o pedido estiver com `PAYMENT_CONFIRMED`
- **Vantagem**: Previne dados incorretos desde a origem
- **Desvantagem**: Requer mudanças em múltiplos lugares

### **Plano de Implementação - Abordagem 1 + 3 (Híbrida)**

#### **STEP 1: Modificar Edge Function `analytics-aggregation`**

**Localização**: `supabase/functions/analytics-aggregation/index.ts`

**Mudanças Necessárias**:

1. Ao processar eventos `sale`, verificar o status do pedido na tabela `orders`
2. Só agregar se `status IN ('PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED')`
3. Ignorar eventos `sale` de pedidos que ainda estão `PENDING_PAYMENT`

**Código Proposto (trecho relevante)**:

```typescript
// No processamento de eventos 'sale'
case 'sale':
  // Verificar status do pedido antes de agregar
  const orderId = event.event_data?.order_id;
  
  if (orderId) {
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, status')
      .eq('id', orderId)
      .single();
    
    if (orderError || !order) {
      console.warn(`⚠️ Pedido ${orderId} não encontrado, ignorando evento sale`);
      continue; // Pular este evento
    }
    
    // Só agregar se o pedido estiver confirmado ou em status superior
    const confirmedStatuses = [
      'PAYMENT_CONFIRMED',
      'IN_PRODUCTION',
      'READY_TO_SHIP',
      'SHIPPED',
      'DELIVERED',
      'COMPLETED'
    ];
    
    if (!confirmedStatuses.includes(order.status)) {
      console.warn(`⚠️ Pedido ${orderId} com status ${order.status}, ignorando evento sale`);
      continue; // Pular este evento
    }
  }
  
  // Se passou na validação, agregar normalmente
  acc[sellerId].sales_count++;
  acc[sellerId].sales_revenue += event.event_data?.total || 0;
  break;
```

#### **STEP 2: Modificar Hook `trackSale` para Validar Status**

**Localização**: `apps/mobile/hooks/use-analytics.ts` ou `apps/mobile/hooks/use-analytics-unified.ts`

**Mudanças Necessárias**:

1. Antes de disparar evento `sale`, verificar se o pedido está com `PAYMENT_CONFIRMED`
2. Se não estiver, aguardar ou não disparar o evento
3. Adicionar validação no método `trackSale`

**Código Proposto**:

```typescript
const trackSale = useCallback(async (
  orderId: string, 
  total: number, 
  sellerId: string, 
  additionalData?: SafeEventData
) => {
  // Validar parâmetros
  if (total < 0) {
    throw new Error("Total não pode ser negativo");
  }
  if (!orderId || orderId.trim() === '') {
    throw new Error("Order ID é obrigatório");
  }
  if (!sellerId || sellerId.trim() === '') {
    throw new Error("Seller ID é obrigatório");
  }

  // ✅ NOVO: Verificar status do pedido antes de disparar evento
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, status')
    .eq('id', orderId)
    .single();

  if (orderError || !order) {
    console.warn(`⚠️ Pedido ${orderId} não encontrado, não será rastreado`);
    return; // Não disparar evento se pedido não existe
  }

  // ✅ NOVO: Só disparar se o pedido estiver confirmado
  const confirmedStatuses = [
    'PAYMENT_CONFIRMED',
    'IN_PRODUCTION',
    'READY_TO_SHIP',
    'SHIPPED',
    'DELIVERED',
    'COMPLETED'
  ];

  if (!confirmedStatuses.includes(order.status)) {
    console.warn(`⚠️ Pedido ${orderId} com status ${order.status}, evento sale não será rastreado. Aguardando confirmação de pagamento.`);
    return; // Não disparar evento se pedido não está confirmado
  }

  if (__DEV__) {
    console.log("💰 Tracking sale:", orderId, "seller:", sellerId, "total:", total);
  }

  if (!shouldTrackEvent('sale', orderId, sellerId)) {
    return;
  }

  try {
    return trackEvent.mutate({
      event_type: 'sale',
      seller_id: sellerId,
      event_data: {
        order_id: orderId,
        total,
        ...additionalData
      }
    });
  } catch (error) {
    console.warn('⚠️ Error tracking sale:', error);
    return;
  }
}, [trackEvent]);
```

#### **STEP 3: Garantir Atualização de Status ao Confirmar Pagamento**

**Localização**: Onde o pagamento é confirmado (webhook do Mercado Pago ou callback)

**Verificar se existe**:
- Webhook handler para confirmação de pagamento
- Função que atualiza status de `PENDING_PAYMENT` para `PAYMENT_CONFIRMED`

**Se não existir, criar**:

```typescript
// Exemplo: Webhook handler para confirmação de pagamento
// Localização sugerida: supabase/functions/mercado-pago-webhook/index.ts

// Quando pagamento for confirmado:
await supabase
  .from('orders')
  .update({
    status: 'PAYMENT_CONFIRMED',
    payment_status: 'PAID',
    updated_at: new Date().toISOString()
  })
  .eq('id', orderId);

// Depois, disparar evento sale (agora que está confirmado)
await trackSale(orderId, totalAmount, sellerId, {...});
```

#### **STEP 4: Ajustar Queries de Analytics para Filtrar por Status**

**Localização**: `apps/mobile/hooks/use-seller-analytics.ts` e `apps/mobile/hooks/use-seller-analytics-pro.ts`

**Mudanças Necessárias**:

1. Ao buscar métricas, garantir que `sales_count` e `sales_revenue` só considerem pedidos confirmados
2. Opcional: Adicionar validação adicional nas queries

**Código Proposto (validação adicional)**:

```typescript
// No hook useSellerAnalytics, após buscar analytics_daily_metrics
// Validar que os dados estão corretos (opcional, mas recomendado)

// Verificar se há inconsistências (pedidos PENDING_PAYMENT sendo contados)
// Isso pode ser feito em uma função de validação separada
```

#### **STEP 5: Criar Função de Limpeza/Correção de Dados Históricos**

**Criar Edge Function**: `supabase/functions/fix-analytics-historical-data/index.ts`

**Funcionalidade**:
- Buscar todos os eventos `sale` na tabela `analytics_events`
- Verificar status do pedido correspondente
- Se pedido estiver `PENDING_PAYMENT`, marcar evento como inválido ou deletar
- Re-agregar métricas afetadas

**Uso**: Executar uma vez para corrigir dados históricos, depois não será mais necessário.

---

## 📊 **RESUMO DAS IMPLEMENTAÇÕES**

### **Cron para Deletar Pedidos PENDING_PAYMENT:**

1. ✅ Criar Edge Function `delete-pending-orders`
2. ✅ Configurar cron job diário (03:00)
3. ✅ Testar manualmente antes de ativar
4. ✅ Configurar monitoramento e logs

### **Ajuste de Analytics:**

1. ✅ Modificar Edge Function `analytics-aggregation` para validar status
2. ✅ Modificar `trackSale` para só disparar em pedidos confirmados
3. ✅ Garantir atualização de status ao confirmar pagamento
4. ✅ Ajustar queries de analytics (validação adicional)
5. ✅ Criar função de correção de dados históricos (opcional)

---

## ⚠️ **CONSIDERAÇÕES IMPORTANTES**

### **Segurança:**
- Usar Service Role Key apenas nas Edge Functions (nunca no frontend)
- Validar permissões antes de deletar pedidos
- Considerar notificar usuários antes de deletar (opcional)

### **Performance:**
- O cron deve rodar em horário de baixo tráfego (03:00)
- Adicionar índices na tabela `orders` se necessário:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_orders_status_created_at 
  ON orders(status, created_at) 
  WHERE status = 'PENDING_PAYMENT';
  ```

### **Backup e Recuperação:**
- Considerar criar uma tabela `deleted_orders_archive` antes de deletar (opcional)
- Manter logs detalhados das deleções

### **Notificações (Opcional):**
- Notificar usuários 24h antes de deletar pedidos pendentes
- Enviar email lembrando de finalizar pagamento

---

## 🧪 **TESTES RECOMENDADOS**

### **Teste 1: Cron de Deleção**
1. Criar pedido de teste com `PENDING_PAYMENT` e data antiga
2. Executar função manualmente
3. Verificar se pedido foi deletado
4. Verificar se `order_items` foram deletados (CASCADE)

### **Teste 2: Analytics com Pedidos Confirmados**
1. Criar pedido e confirmar pagamento
2. Verificar se evento `sale` foi disparado
3. Verificar se métricas foram atualizadas
4. Criar pedido e NÃO confirmar pagamento
5. Verificar se evento `sale` NÃO foi disparado

### **Teste 3: Correção de Dados Históricos**
1. Identificar eventos `sale` de pedidos `PENDING_PAYMENT`
2. Executar função de correção
3. Verificar se métricas foram recalculadas corretamente

---

## 📝 **PRÓXIMOS PASSOS APÓS REVISÃO**

1. Revisar este documento
2. Aprovar estratégia de implementação
3. Implementar seguindo os steps documentados
4. Testar cada funcionalidade isoladamente
5. Monitorar logs e performance após deploy

---

## 🔗 **ARQUIVOS QUE SERÃO MODIFICADOS/CRIADOS**

### **Novos Arquivos:**
- `supabase/functions/delete-pending-orders/index.ts`
- `supabase/migrations/YYYYMMDDHHMMSS_setup_delete_pending_orders_cron.sql`
- `supabase/functions/fix-analytics-historical-data/index.ts` (opcional)

### **Arquivos Modificados:**
- `supabase/functions/analytics-aggregation/index.ts`
- `apps/mobile/hooks/use-analytics.ts` ou `use-analytics-unified.ts`
- Webhook handler de pagamento (se existir)

---

**Documento criado em**: 2025-01-XX  
**Status**: 📋 Aguardando Revisão  
**Próximo passo**: Revisar e aprovar antes de implementar

