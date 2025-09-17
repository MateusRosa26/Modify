-- =====================================================
-- FASE 8.3: CROSS-DEVICE TRACKING
-- Tabela de correlações de dispositivos
-- =====================================================

-- Criar tabela de correlações de dispositivos
CREATE TABLE public.device_correlations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  device_fingerprint TEXT NOT NULL,
  correlation_strength INTEGER NOT NULL CHECK (correlation_strength >= 0 AND correlation_strength <= 100),
  first_seen TIMESTAMPTZ NOT NULL,
  last_seen TIMESTAMPTZ NOT NULL,
  device_count INTEGER DEFAULT 1 CHECK (device_count >= 1),
  is_primary BOOLEAN DEFAULT FALSE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraint para evitar duplicatas
  UNIQUE(user_id, device_fingerprint)
);

-- Criar índices para performance
CREATE INDEX idx_device_correlations_user_id ON public.device_correlations(user_id);
CREATE INDEX idx_device_correlations_device_fingerprint ON public.device_correlations(device_fingerprint);
CREATE INDEX idx_device_correlations_correlation_strength ON public.device_correlations(correlation_strength);
CREATE INDEX idx_device_correlations_last_seen ON public.device_correlations(last_seen);
CREATE INDEX idx_device_correlations_is_primary ON public.device_correlations(is_primary);

-- Criar índice composto para consultas frequentes
CREATE INDEX idx_device_correlations_user_last_seen ON public.device_correlations(user_id, last_seen DESC);

-- RLS (Row Level Security)
ALTER TABLE public.device_correlations ENABLE ROW LEVEL SECURITY;

-- Política para usuários verem apenas suas próprias correlações
CREATE POLICY "users_view_own_correlations" ON public.device_correlations
  FOR SELECT USING (auth.uid() = user_id);

-- Política para usuários inserirem suas próprias correlações
CREATE POLICY "users_insert_own_correlations" ON public.device_correlations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Política para usuários atualizarem suas próprias correlações
CREATE POLICY "users_update_own_correlations" ON public.device_correlations
  FOR UPDATE USING (auth.uid() = user_id);

-- Política para usuários deletarem suas próprias correlações
CREATE POLICY "users_delete_own_correlations" ON public.device_correlations
  FOR DELETE USING (auth.uid() = user_id);

-- Política para sistema inserir correlações (Edge Functions)
CREATE POLICY "system_insert_correlations" ON public.device_correlations
  FOR INSERT WITH CHECK (true);

-- Política para sistema atualizar correlações (Edge Functions)
CREATE POLICY "system_update_correlations" ON public.device_correlations
  FOR UPDATE WITH CHECK (true);

-- Adicionar comentários para documentação
COMMENT ON TABLE public.device_correlations IS 'Correlações entre usuários e dispositivos para cross-device tracking';
COMMENT ON COLUMN public.device_correlations.user_id IS 'ID do usuário autenticado';
COMMENT ON COLUMN public.device_correlations.device_fingerprint IS 'Fingerprint único do dispositivo';
COMMENT ON COLUMN public.device_correlations.correlation_strength IS 'Força da correlação (0-100%)';
COMMENT ON COLUMN public.device_correlations.first_seen IS 'Primeira vez que o dispositivo foi visto';
COMMENT ON COLUMN public.device_correlations.last_seen IS 'Última vez que o dispositivo foi visto';
COMMENT ON COLUMN public.device_correlations.device_count IS 'Número total de dispositivos do usuário';
COMMENT ON COLUMN public.device_correlations.is_primary IS 'Se é o dispositivo primário do usuário';
COMMENT ON COLUMN public.device_correlations.metadata IS 'Metadados adicionais do dispositivo';

-- Criar função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_device_correlations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Criar trigger para updated_at
CREATE TRIGGER trigger_update_device_correlations_updated_at
  BEFORE UPDATE ON public.device_correlations
  FOR EACH ROW
  EXECUTE FUNCTION update_device_correlations_updated_at();

-- Criar função para limpar correlações antigas (mais de 30 dias)
CREATE OR REPLACE FUNCTION cleanup_old_device_correlations()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.device_correlations
  WHERE last_seen < NOW() - INTERVAL '30 days';
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Criar função para obter estatísticas de correlações
CREATE OR REPLACE FUNCTION get_device_correlation_stats(user_id_param UUID)
RETURNS TABLE (
  total_devices INTEGER,
  primary_device TEXT,
  last_seen_device TEXT,
  avg_correlation_strength NUMERIC,
  oldest_device TIMESTAMPTZ,
  newest_device TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*)::INTEGER as total_devices,
    (SELECT device_fingerprint FROM public.device_correlations 
     WHERE user_id = user_id_param AND is_primary = TRUE LIMIT 1) as primary_device,
    (SELECT device_fingerprint FROM public.device_correlations 
     WHERE user_id = user_id_param ORDER BY last_seen DESC LIMIT 1) as last_seen_device,
    AVG(correlation_strength)::NUMERIC as avg_correlation_strength,
    MIN(first_seen) as oldest_device,
    MAX(last_seen) as newest_device
  FROM public.device_correlations
  WHERE user_id = user_id_param;
END;
$$ LANGUAGE plpgsql;

-- Verificar se a tabela foi criada corretamente
SELECT table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'device_correlations'
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Verificar se os índices foram criados
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'device_correlations'
AND schemaname = 'public';

-- Verificar se as políticas RLS foram criadas
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'device_correlations'
AND schemaname = 'public';
