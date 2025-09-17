-- Configurar cron jobs para analytics
-- Este arquivo configura os jobs automáticos para agregação e limpeza de dados

-- Habilitar extensão pg_cron se não estiver habilitada
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Job 1: Agregação diária de analytics (executa às 02:00 todos os dias)
-- Agrega eventos do dia anterior em métricas diárias
SELECT cron.schedule(
  'analytics-daily-aggregation',
  '0 2 * * *', -- 02:00 todos os dias
  $$
  SELECT net.http_post(
    url := 'https://your-project-ref.supabase.co/functions/v1/analytics-aggregation',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer your-service-role-key"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);

-- Job 2: Limpeza de dados antigos (executa às 03:00 todos os dias)
-- Remove eventos antigos e dados desnecessários
SELECT cron.schedule(
  'analytics-cleanup',
  '0 3 * * *', -- 03:00 todos os dias
  $$
  SELECT net.http_post(
    url := 'https://your-project-ref.supabase.co/functions/v1/analytics-cleanup',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer your-service-role-key"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);

-- Verificar jobs criados
SELECT * FROM cron.job;

-- Comentários sobre os jobs:
-- 1. analytics-daily-aggregation: Agrega eventos do dia anterior em métricas diárias
--    - Executa às 02:00 todos os dias
--    - Processa eventos de product_view, store_view, cart_add, order_review, sale
--    - Salva dados agregados em analytics_daily_metrics
--
-- 2. analytics-cleanup: Remove dados antigos para manter performance
--    - Executa às 03:00 todos os dias (1h após agregação)
--    - Remove eventos com mais de 7 dias
--    - Remove insights com mais de 30 dias
--    - Remove métricas de produtos com mais de 90 dias
--
-- IMPORTANTE: Substitua 'your-project-ref' e 'your-service-role-key' pelos valores reais
-- do seu projeto Supabase antes de executar esta migração.

