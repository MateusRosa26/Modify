# 📊 PLANEJAMENTO DETALHADO - IMPLEMENTAÇÃO FASE 1 (SUPABASE)
## 🎯 **ESTRATÉGIA: IMPLEMENTAÇÃO INCREMENTAL E ISOLADA**

---

## 🚀 **PRINCÍPIOS DE IMPLEMENTAÇÃO**

### **1. ISOLAMENTO TOTAL**
✅ Cada tarefa é **completamente independente**
✅ **Zero impacto** nas funcionalidades existentes
✅ **Rollback fácil** se algo der errado
✅ **Teste individual** de cada componente

### **2. COMPLETUDE POR TAREFA**
✅ Cada tarefa entrega um **resultado funcional**
✅ **Validação completa** antes de prosseguir
✅ **Documentação** de cada etapa
✅ **Testes** de cada funcionalidade

### **3. SIMPLICIDADE MÁXIMA**
✅ **Uma responsabilidade** por tarefa
✅ **Código limpo** e bem documentado
✅ **Padrões existentes** do projeto
✅ **Reutilização** de código existente

---

## 📅 **CRONOGRAMA DETALHADO - 7 FASES**

---

## **FASE 1: CRIAR ESTRUTURA DE PASTAS (15 min)**

### **Objetivo**: Organizar arquivos de analytics no frontend
### **Ação**:
- Criar `apps/mobile/hooks/analytics/`
- Criar `apps/mobile/services/analytics/`
- Manter estrutura existente intacta

### **Validação**:
- ✅ Pastas criadas
- ✅ Estrutura existente inalterada

---

## **FASE 2: CRIAR PRIMEIRA TABELA - analytics_events (45 min)**

### **Objetivo**: Tabela de eventos no Supabase
### **Ação**:
- Criar tabela `analytics_events` no Supabase via SQL
- Configurar RLS (Row Level Security)
- Criar índices para performance
- **NÃO criar outras tabelas** ainda

### **Validação**:
- ✅ Tabela criada no Supabase
- ✅ RLS funcionando
- ✅ Índices criados
- ✅ **NÃO criou outras tabelas**

---

## **FASE 3: CRIAR SEGUNDA TABELA - analytics_daily_metrics (45 min)**

### **Objetivo**: Tabela de métricas diárias
### **Ação**:
- Criar tabela `analytics_daily_metrics` no Supabase via SQL
- Configurar constraint UNIQUE(seller_id, date)
- Configurar RLS
- **NÃO criar terceira tabela** ainda

### **Validação**:
- ✅ Tabela criada
- ✅ Constraint UNIQUE funcionando
- ✅ RLS funcionando
- ✅ **NÃO criou terceira tabela**

---

## **FASE 4: CRIAR TERCEIRA TABELA - analytics_product_metrics (45 min)**

### **Objetivo**: Tabela de métricas por produto
### **Ação**:
- Criar tabela `analytics_product_metrics` no Supabase via SQL
- Configurar constraint UNIQUE(seller_id, product_id, date)
- Configurar RLS

### **Validação**:
- ✅ Tabela criada
- ✅ Constraint UNIQUE funcionando
- ✅ RLS funcionando

---

## **FASE 5: CRIAR HOOK useAnalytics (60 min)**

### **Objetivo**: Hook para captura de eventos
### **Ação**:
- Criar `apps/mobile/hooks/analytics/useAnalytics.ts`
- Implementar métodos de tracking
- Configurar Supabase client
- **NÃO integrar** aos componentes ainda

### **Validação**:
- ✅ Hook criado
- ✅ Métodos funcionando
- ✅ Supabase client configurado
- ✅ **NÃO integrado** aos componentes

---

## **FASE 6: CRIAR SERVICE DE ANALYTICS (90 min)**

### **Objetivo**: Service para comunicação com Supabase
### **Ação**:
- Criar `apps/mobile/services/analytics/analyticsService.ts`
- Implementar métodos de API
- Configurar queries do Supabase
- **NÃO integrar** ao sistema ainda

### **Validação**:
- ✅ Service criado
- ✅ Métodos funcionando
- ✅ Queries configuradas
- ✅ **NÃO integrado** ao sistema

---

## **FASE 7: CRIAR EDGE FUNCTIONS (120 min)**

### **Objetivo**: Jobs de agregação e limpeza
### **Ação**:
- Criar Edge Function `analytics-aggregation` no Supabase
- Criar Edge Function `analytics-cleanup` no Supabase
- Configurar cron jobs (02:00 e 03:00)
- **NÃO executar** jobs ainda

### **Validação**:
- ✅ Edge Functions criadas
- ✅ Lógica funcionando
- ✅ Cron jobs configurados
- ✅ **NÃO executando** ainda

---

## 🛡️ **ESTRATÉGIAS DE PROTEÇÃO**

### **1. BACKUP ANTES DE CADA TAREFA**
- ✅ Backup do Supabase antes de cada mudança
- ✅ Commit do código antes de cada mudança
- ✅ Tag de versão estável

### **2. TESTES DE REGRESSÃO**
- ✅ Testar funcionalidades existentes após cada mudança
- ✅ Verificar se app inicia
- ✅ Verificar se funcionalidades existentes funcionam

### **3. ROLLBACK PLANEJADO**
- ✅ Cada mudança pode ser revertida facilmente
- ✅ Código pode voltar ao estado anterior
- ✅ Supabase pode ser restaurado

---

## 📊 **MÉTRICAS DE SUCESSO**

### **Por Tarefa:**
- ✅ **Funcionalidade**: Tarefa entrega resultado esperado
- ✅ **Isolamento**: Não afeta sistema existente
- ✅ **Teste**: Funciona corretamente
- ✅ **Documentação**: Bem documentada

### **Por Fase:**
- ✅ **Progresso**: Tarefa da fase concluída
- ✅ **Qualidade**: Código limpo e funcional
- ✅ **Estabilidade**: Sistema estável

### **Final:**
- ✅ **Sistema Completo**: Analytics funcionando
- ✅ **Zero Impacto**: Sistema existente inalterado
- ✅ **Pronto para Fase 2**: Base sólida para próxima fase

---

## 🚨 **PLANOS DE CONTINGÊNCIA**

### **Se uma tarefa falhar:**
1. **Parar** imediatamente
2. **Analisar** o problema
3. **Reverter** se necessário
4. **Corrigir** e tentar novamente
5. **Documentar** o problema

### **Se sistema quebrar:**
1. **Reverter** para commit anterior
2. **Restaurar** backup do Supabase
3. **Analisar** o que causou o problema
4. **Corrigir** antes de prosseguir

---

## 📋 **DETALHAMENTO DAS TAREFAS**

### **FASE 1: ESTRUTURA DE PASTAS**
```bash
apps/mobile/
├── hooks/
│   └── analytics/
│       └── useAnalytics.ts
└── services/
    └── analytics/
        └── analyticsService.ts
```

### **FASE 2: TABELA analytics_events**
```sql
CREATE TABLE public.analytics_events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID REFERENCES auth.users(id) NOT NULL,
  event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('product_view', 'store_view', 'cart_add', 'sale')),
  product_id UUID REFERENCES public.products(id),
  event_data JSONB DEFAULT '{}',
  user_agent TEXT,
  ip_address INET,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **FASE 3: TABELA analytics_daily_metrics**
```sql
CREATE TABLE public.analytics_daily_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID REFERENCES auth.users(id) NOT NULL,
  date DATE NOT NULL,
  product_views INTEGER DEFAULT 0,
  store_views INTEGER DEFAULT 0,
  cart_adds INTEGER DEFAULT 0,
  sales_count INTEGER DEFAULT 0,
  sales_revenue DECIMAL(10,2) DEFAULT 0,
  conversion_rate DECIMAL(5,2) DEFAULT 0,
  avg_ticket DECIMAL(10,2) DEFAULT 0,
  customer_rating DECIMAL(3,2) DEFAULT 0,
  pending_balance DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(seller_id, date)
);
```

### **FASE 4: TABELA analytics_product_metrics**
```sql
CREATE TABLE public.analytics_product_metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID REFERENCES auth.users(id) NOT NULL,
  product_id UUID REFERENCES public.products(id) NOT NULL,
  date DATE NOT NULL,
  views INTEGER DEFAULT 0,
  sales INTEGER DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0,
  conversion_rate DECIMAL(5,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(seller_id, product_id, date)
);
```

### **FASE 5: HOOK useAnalytics**
```typescript
export const useAnalytics = () => {
  const trackEvent = async (eventType: string, data: any) => {
    // Implementação
  };
  
  const trackProductView = (productId: string) => {
    // Implementação
  };
  
  // Outros métodos...
};
```

### **FASE 6: SERVICE analyticsService**
```typescript
export const analyticsService = {
  trackEvent: async (eventData: any) => {
    // Implementação
  },
  
  getDailyMetrics: async (sellerId: string, period: string) => {
    // Implementação
  },
  
  // Outros métodos...
};
```

### **FASE 7: EDGE FUNCTIONS**
```typescript
// analytics-aggregation
Deno.serve(async (req: Request) => {
  // Lógica de agregação diária
});

// analytics-cleanup
Deno.serve(async (req: Request) => {
  // Lógica de limpeza de dados antigos
});
```

---

**Documento criado em:** 2025-01-04  
**Última atualização:** 2025-01-04  
**Versão:** 1.0  
**Status:** Para revisão e aprovação
