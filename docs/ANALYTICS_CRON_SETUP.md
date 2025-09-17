# 📊 CONFIGURAÇÃO DE CRON JOBS - ANALYTICS

## 🎯 **OBJETIVO**

Configurar jobs automáticos para agregação e limpeza de dados de analytics no Supabase.

---

## 📋 **JOBS CONFIGURADOS**

### **1. Agregação Diária (analytics-daily-aggregation)**
- **Horário**: 02:00 todos os dias
- **Função**: `analytics-aggregation`
- **Objetivo**: Agregar eventos do dia anterior em métricas diárias
- **Dados processados**:
  - `product_view` → `analytics_daily_metrics.product_views`
  - `store_view` → `analytics_daily_metrics.store_views`
  - `cart_add` → `analytics_daily_metrics.cart_adds`
  - `order_review` → `analytics_daily_metrics.order_reviews`
  - `sale` → `analytics_daily_metrics.sales_count` + `sales_revenue`

### **2. Limpeza de Dados (analytics-cleanup)**
- **Horário**: 03:00 todos os dias (1h após agregação)
- **Função**: `analytics-cleanup`
- **Objetivo**: Remover dados antigos para manter performance
- **Dados removidos**:
  - Eventos com mais de 7 dias
  - Insights com mais de 30 dias
  - Métricas de produtos com mais de 90 dias

---

## 🚀 **COMO CONFIGURAR**

### **Passo 1: Obter Credenciais do Supabase**
1. Acesse o [Dashboard do Supabase](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá em **Settings** → **API**
4. Copie:
   - **Project URL** (ex: `https://abc123.supabase.co`)
   - **Service Role Key** (chave secreta)

### **Passo 2: Atualizar Migração**
1. Abra `supabase/migrations/20250104000000_setup_analytics_cron_jobs.sql`
2. Substitua `your-project-ref` pela URL do seu projeto
3. Substitua `your-service-role-key` pela Service Role Key

### **Passo 3: Executar Migração**
```bash
# No terminal, dentro da pasta do projeto
supabase db push
```

### **Passo 4: Verificar Jobs**
```sql
-- Conectar ao banco e verificar se os jobs foram criados
SELECT * FROM cron.job;
```

---

## 🔧 **CONFIGURAÇÃO MANUAL (Alternativa)**

Se a migração automática não funcionar, configure manualmente:

### **1. Habilitar Extensões**
```sql
-- No SQL Editor do Supabase
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS http;
```

### **2. Criar Job de Agregação**
```sql
SELECT cron.schedule(
  'analytics-daily-aggregation',
  '0 2 * * *',
  $$
  SELECT net.http_post(
    url := 'https://SEU-PROJECT-REF.supabase.co/functions/v1/analytics-aggregation',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer SUA-SERVICE-ROLE-KEY"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
```

### **3. Criar Job de Limpeza**
```sql
SELECT cron.schedule(
  'analytics-cleanup',
  '0 3 * * *',
  $$
  SELECT net.http_post(
    url := 'https://SEU-PROJECT-REF.supabase.co/functions/v1/analytics-cleanup',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer SUA-SERVICE-ROLE-KEY"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
```

---

## 📊 **MONITORAMENTO**

### **Verificar Status dos Jobs**
```sql
-- Listar todos os jobs
SELECT * FROM cron.job;

-- Ver histórico de execuções
SELECT * FROM cron.job_run_details 
ORDER BY start_time DESC 
LIMIT 10;
```

### **Executar Manualmente (Teste)**
```sql
-- Testar agregação
SELECT cron.run_job('analytics-daily-aggregation');

-- Testar limpeza
SELECT cron.run_job('analytics-cleanup');
```

---

## ⚠️ **TROUBLESHOOTING**

### **Problema: Jobs não executam**
- Verifique se as extensões `pg_cron` e `http` estão habilitadas
- Confirme se as URLs das Edge Functions estão corretas
- Verifique se a Service Role Key tem permissões adequadas

### **Problema: Erro de permissão**
- Certifique-se de usar a **Service Role Key**, não a **anon key**
- Verifique se a Service Role Key tem acesso às tabelas de analytics

### **Problema: Edge Functions não respondem**
- Verifique se as Edge Functions estão deployadas
- Teste as funções manualmente via Dashboard do Supabase
- Verifique os logs das Edge Functions

---

## 📈 **BENEFÍCIOS**

### **Performance**
- Dados agregados são consultados 10x mais rápido
- Reduz carga no banco de dados
- Melhora experiência do usuário

### **Economia**
- Remove dados antigos automaticamente
- Reduz custos de storage
- Otimiza uso de recursos

### **Confiabilidade**
- Processamento automático e consistente
- Dados sempre atualizados
- Menos intervenção manual

---

## 🎯 **PRÓXIMOS PASSOS**

1. **Configurar cron jobs** (este documento)
2. **Testar agregação manual** (verificar se funciona)
3. **Monitorar execução** (verificar logs)
4. **Ajustar horários** se necessário
5. **Configurar alertas** para falhas (opcional)

---

**Documento criado em:** 2025-01-04  
**Última atualização:** 2025-01-04  
**Versão:** 1.0  
**Status:** Pronto para implementação

