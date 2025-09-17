-- =====================================================
-- FASE 8.3: TABELAS PARA CROSS-DEVICE TRACKING
-- Migração corrigida e otimizada
-- =====================================================

-- 1. Tabela user_consent
CREATE TABLE IF NOT EXISTS public.user_consent (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    analytics_consent BOOLEAN DEFAULT FALSE,
    data_merge_consent BOOLEAN DEFAULT FALSE,
    marketing_consent BOOLEAN DEFAULT FALSE,
    consent_timestamp TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- RLS para user_consent
ALTER TABLE public.user_consent ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para user_consent (com verificação de existência)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_consent' AND policyname = 'users_view_own_consent') THEN
        CREATE POLICY "users_view_own_consent" ON public.user_consent
            FOR SELECT USING (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_consent' AND policyname = 'users_update_own_consent') THEN
        CREATE POLICY "users_update_own_consent" ON public.user_consent
            FOR UPDATE USING (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_consent' AND policyname = 'users_insert_own_consent') THEN
        CREATE POLICY "users_insert_own_consent" ON public.user_consent
            FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
END $$;

-- Índices para user_consent
CREATE INDEX IF NOT EXISTS idx_user_consent_user_id ON public.user_consent(user_id);
CREATE INDEX IF NOT EXISTS idx_user_consent_analytics ON public.user_consent(analytics_consent);
CREATE INDEX IF NOT EXISTS idx_user_consent_data_merge ON public.user_consent(data_merge_consent);

-- Comentários para user_consent
COMMENT ON TABLE public.user_consent IS 'Consentimentos do usuário para coleta de dados';
COMMENT ON COLUMN public.user_consent.analytics_consent IS 'Consentimento para coleta de analytics';
COMMENT ON COLUMN public.user_consent.data_merge_consent IS 'Consentimento para merge de dados entre dispositivos';
COMMENT ON COLUMN public.user_consent.marketing_consent IS 'Consentimento para marketing';

-- 2. Tabela rate_limits
CREATE TABLE IF NOT EXISTS public.rate_limits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    count INTEGER DEFAULT 0,
    reset_time TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS para rate_limits
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Índices para rate_limits
CREATE INDEX IF NOT EXISTS idx_rate_limits_key ON public.rate_limits(key);
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_time ON public.rate_limits(reset_time);

-- Comentários para rate_limits
COMMENT ON TABLE public.rate_limits IS 'Controle de rate limiting para APIs';
COMMENT ON COLUMN public.rate_limits.key IS 'Chave única para identificação do limite';
COMMENT ON COLUMN public.rate_limits.count IS 'Número de requests no período';
COMMENT ON COLUMN public.rate_limits.reset_time IS 'Tempo para reset do contador';

-- 3. Tabela audit_logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    details JSONB DEFAULT '{}',
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS para audit_logs
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Índices para audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON public.audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);

-- Comentários para audit_logs
COMMENT ON TABLE public.audit_logs IS 'Logs de auditoria para conformidade legal';
COMMENT ON COLUMN public.audit_logs.action IS 'Ação realizada pelo usuário';
COMMENT ON COLUMN public.audit_logs.resource_type IS 'Tipo de recurso afetado';
COMMENT ON COLUMN public.audit_logs.resource_id IS 'ID do recurso afetado';
COMMENT ON COLUMN public.audit_logs.details IS 'Detalhes adicionais da ação';

-- 4. Tabela device_correlations
CREATE TABLE IF NOT EXISTS public.device_correlations (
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
    UNIQUE(user_id, device_fingerprint)
);

-- RLS para device_correlations
ALTER TABLE public.device_correlations ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para device_correlations (com verificação de existência)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'device_correlations' AND policyname = 'users_view_own_correlations') THEN
        CREATE POLICY "users_view_own_correlations" ON public.device_correlations
            FOR SELECT USING (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'device_correlations' AND policyname = 'users_insert_own_correlations') THEN
        CREATE POLICY "users_insert_own_correlations" ON public.device_correlations
            FOR INSERT WITH CHECK (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'device_correlations' AND policyname = 'users_update_own_correlations') THEN
        CREATE POLICY "users_update_own_correlations" ON public.device_correlations
            FOR UPDATE USING (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'device_correlations' AND policyname = 'users_delete_own_correlations') THEN
        CREATE POLICY "users_delete_own_correlations" ON public.device_correlations
            FOR DELETE USING (auth.uid() = user_id);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'device_correlations' AND policyname = 'system_insert_correlations') THEN
        CREATE POLICY "system_insert_correlations" ON public.device_correlations
            FOR INSERT WITH CHECK (true);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'device_correlations' AND policyname = 'system_update_correlations') THEN
        CREATE POLICY "system_update_correlations" ON public.device_correlations
            FOR UPDATE WITH CHECK (true);
    END IF;
END $$;

-- Índices para device_correlations
CREATE INDEX IF NOT EXISTS idx_device_correlations_user_id ON public.device_correlations(user_id);
CREATE INDEX IF NOT EXISTS idx_device_correlations_device_fingerprint ON public.device_correlations(device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_device_correlations_correlation_strength ON public.device_correlations(correlation_strength);
CREATE INDEX IF NOT EXISTS idx_device_correlations_last_seen ON public.device_correlations(last_seen);
CREATE INDEX IF NOT EXISTS idx_device_correlations_is_primary ON public.device_correlations(is_primary);
CREATE INDEX IF NOT EXISTS idx_device_correlations_user_last_seen ON public.device_correlations(user_id, last_seen DESC);

-- Comentários para device_correlations
COMMENT ON TABLE public.device_correlations IS 'Correlações entre usuários e dispositivos para cross-device tracking';
COMMENT ON COLUMN public.device_correlations.device_fingerprint IS 'Fingerprint único do dispositivo';
COMMENT ON COLUMN public.device_correlations.correlation_strength IS 'Força da correlação entre usuário e dispositivo (0-100%)';
COMMENT ON COLUMN public.device_correlations.device_count IS 'Quantidade de vezes que este fingerprint foi visto com este user_id';

-- 5. Verificar se todas as tabelas foram criadas corretamente
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name IN ('user_consent', 'rate_limits', 'audit_logs', 'device_correlations')
AND table_schema = 'public'
ORDER BY table_name, ordinal_position;

-- 6. Verificar se os índices foram criados
SELECT 
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename IN ('user_consent', 'rate_limits', 'audit_logs', 'device_correlations')
AND schemaname = 'public'
ORDER BY tablename, indexname;
