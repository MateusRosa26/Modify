-- =====================================================
-- 🧪 FUNÇÕES SQL PARA TESTE DE CRON E LIMPEZA AUTOMÁTICA
-- =====================================================
-- OBJETIVO: Criar funções auxiliares para testar PG_CRON
-- USO: Executar via script de teste
-- =====================================================

-- 1. FUNÇÃO PARA VERIFICAR EXTENSÕES INSTALADAS
CREATE OR REPLACE FUNCTION get_extensions()
RETURNS TABLE(extname TEXT, extversion TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    e.extname::TEXT,
    e.extversion::TEXT
  FROM pg_extension e
  ORDER BY e.extname;
END;
$$ LANGUAGE plpgsql;

-- 2. FUNÇÃO PARA VERIFICAR FUNÇÕES DISPONÍVEIS
CREATE OR REPLACE FUNCTION get_functions()
RETURNS TABLE(proname TEXT, proargnames TEXT[], proargtypes TEXT[]) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.proname::TEXT,
    p.proargnames,
    ARRAY(SELECT format_type(unnest(p.proargtypes), NULL))::TEXT[]
  FROM pg_proc p
  WHERE p.proname LIKE '%reservation%' OR p.proname LIKE '%expire%'
  ORDER BY p.proname;
END;
$$ LANGUAGE plpgsql;

-- 3. FUNÇÃO PARA VERIFICAR JOBS CRON EXISTENTES
CREATE OR REPLACE FUNCTION get_cron_jobs()
RETURNS TABLE(
  jobid BIGINT,
  jobname TEXT,
  schedule TEXT,
  command TEXT,
  nodename TEXT,
  nodeport INTEGER,
  database TEXT,
  username TEXT,
  active BOOLEAN,
  jobid_old BIGINT
) AS $$
BEGIN
  -- Verificar se pg_cron está disponível
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    RAISE EXCEPTION 'Extensão pg_cron não está instalada';
  END IF;
  
  RETURN QUERY
  SELECT 
    j.jobid,
    j.jobname::TEXT,
    j.schedule::TEXT,
    j.command::TEXT,
    j.nodename::TEXT,
    j.nodeport,
    j.database::TEXT,
    j.username::TEXT,
    j.active,
    j.jobid_old
  FROM cron.job j
  ORDER BY j.jobname;
END;
$$ LANGUAGE plpgsql;

-- 4. FUNÇÃO PARA CRIAR JOB DE TESTE
CREATE OR REPLACE FUNCTION create_test_cron_job(
  job_name TEXT,
  schedule TEXT,
  command TEXT
)
RETURNS TEXT AS $$
DECLARE
  result TEXT;
BEGIN
  -- Verificar se pg_cron está disponível
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    RAISE EXCEPTION 'Extensão pg_cron não está instalada';
  END IF;
  
  -- Criar job de teste
  PERFORM cron.schedule(job_name, schedule, command);
  
  result := 'Job criado: ' || job_name || ' com schedule: ' || schedule;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- 5. FUNÇÃO PARA REMOVER JOB DE TESTE
CREATE OR REPLACE FUNCTION remove_cron_job(job_name TEXT)
RETURNS TEXT AS $$
DECLARE
  result TEXT;
BEGIN
  -- Verificar se pg_cron está disponível
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    RAISE EXCEPTION 'Extensão pg_cron não está instalada';
  END IF;
  
  -- Remover job
  PERFORM cron.unschedule(job_name);
  
  result := 'Job removido: ' || job_name;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- 6. FUNÇÃO PARA EXECUTAR SQL DIRETO (PARA TESTES)
CREATE OR REPLACE FUNCTION exec_sql(query TEXT)
RETURNS TABLE(result TEXT) AS $$
BEGIN
  -- Esta função é apenas para testes e deve ser removida em produção
  RETURN QUERY EXECUTE query;
END;
$$ LANGUAGE plpgsql;

-- 7. FUNÇÃO PARA VERIFICAR ESTADO DAS RESERVAS
CREATE OR REPLACE FUNCTION get_reservation_status()
RETURNS TABLE(
  total_reservations BIGINT,
  active_reservations BIGINT,
  expired_reservations BIGINT,
  expired_today BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) as total_reservations,
    COUNT(*) FILTER (WHERE status = 'ACTIVE' AND expires_at > NOW()) as active_reservations,
    COUNT(*) FILTER (WHERE status = 'ACTIVE' AND expires_at <= NOW()) as expired_reservations,
    COUNT(*) FILTER (WHERE status = 'ACTIVE' AND expires_at <= NOW() AND expires_at >= CURRENT_DATE) as expired_today
  FROM stock_ledger;
END;
$$ LANGUAGE plpgsql;

-- 8. FUNÇÃO PARA SIMULAR RESERVA DE TESTE
CREATE OR REPLACE FUNCTION create_test_reservation(
  inventory_id_param UUID,
  user_id_param UUID,
  quantity_param INTEGER DEFAULT 1
)
RETURNS UUID AS $$
DECLARE
  reservation_id UUID;
  expires_at TIMESTAMPTZ;
BEGIN
  -- Criar reserva que expira em 1 minuto para teste
  expires_at := NOW() + INTERVAL '1 minute';
  
  INSERT INTO stock_ledger (
    id,
    inventory_id,
    user_id,
    quantity,
    transaction_type,
    status,
    expires_at,
    created_at
  ) VALUES (
    gen_random_uuid(),
    inventory_id_param,
    user_id_param,
    quantity_param,
    'reservation',
    'ACTIVE',
    expires_at,
    NOW()
  ) RETURNING id INTO reservation_id;
  
  RETURN reservation_id;
END;
$$ LANGUAGE plpgsql;

-- 9. FUNÇÃO PARA LIMPAR RESERVAS DE TESTE
CREATE OR REPLACE FUNCTION cleanup_test_reservations()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  -- Remover reservas de teste (que expiraram há menos de 1 hora)
  DELETE FROM stock_ledger 
  WHERE transaction_type = 'reservation' 
    AND created_at > NOW() - INTERVAL '1 hour'
    AND expires_at < NOW() - INTERVAL '30 seconds';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- 10. FUNÇÃO PARA CRIAR JOB DE LIMPEZA AUTOMÁTICA
CREATE OR REPLACE FUNCTION setup_auto_cleanup_job()
RETURNS TEXT AS $$
DECLARE
  result TEXT;
BEGIN
  -- Verificar se pg_cron está disponível
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    RAISE EXCEPTION 'Extensão pg_cron não está instalada';
  END IF;
  
  -- Remover job existente se houver
  BEGIN
    PERFORM cron.unschedule('auto-cleanup-reservations');
  EXCEPTION
    WHEN OTHERS THEN
      -- Job não existe, continuar
  END;
  
  -- Criar novo job
  PERFORM cron.schedule(
    'auto-cleanup-reservations',
    '*/5 * * * *', -- A cada 5 minutos
    'SELECT expire_reservations();'
  );
  
  result := 'Job de limpeza automática criado: auto-cleanup-reservations (executa a cada 5 minutos)';
  
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 📝 COMENTÁRIOS DAS FUNÇÕES
-- =====================================================

COMMENT ON FUNCTION get_extensions() IS 'Lista todas as extensões PostgreSQL instaladas';
COMMENT ON FUNCTION get_functions() IS 'Lista funções relacionadas a reservas e expiração';
COMMENT ON FUNCTION get_cron_jobs() IS 'Lista todos os jobs CRON configurados';
COMMENT ON FUNCTION create_test_cron_job(TEXT, TEXT, TEXT) IS 'Cria um job CRON de teste';
COMMENT ON FUNCTION remove_cron_job(TEXT) IS 'Remove um job CRON específico';
COMMENT ON FUNCTION exec_sql(TEXT) IS 'Executa SQL direto (APENAS PARA TESTES)';
COMMENT ON FUNCTION get_reservation_status() IS 'Retorna estatísticas das reservas';
COMMENT ON FUNCTION create_test_reservation(UUID, UUID, INTEGER) IS 'Cria uma reserva de teste que expira em 1 minuto';
COMMENT ON FUNCTION cleanup_test_reservations() IS 'Remove reservas de teste antigas';
COMMENT ON FUNCTION setup_auto_cleanup_job() IS 'Configura job automático de limpeza de reservas';

-- =====================================================
-- ✅ VERIFICAÇÃO FINAL
-- =====================================================

-- Verificar se todas as funções foram criadas
SELECT 
  'Funções de teste criadas com sucesso!' as status,
  COUNT(*) as total_functions
FROM pg_proc 
WHERE proname IN (
  'get_extensions',
  'get_functions', 
  'get_cron_jobs',
  'create_test_cron_job',
  'remove_cron_job',
  'exec_sql',
  'get_reservation_status',
  'create_test_reservation',
  'cleanup_test_reservations',
  'setup_auto_cleanup_job'
);
