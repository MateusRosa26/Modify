-- =====================================================
-- FASE 8.3: TABELAS AUXILIARES PARA CROSS-DEVICE TRACKING
-- Tabelas necessárias para funcionamento completo
-- =====================================================

-- 1. Verificar se tabela user_consent existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'user_consent' AND table_schema = 'public') THEN
        -- Criar tabela user_consent
        CREATE TABLE public.user_consent (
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

        -- RLS
        ALTER TABLE public.user_consent ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "users_view_own_consent" ON public.user_consent
            FOR SELECT USING (auth.uid() = user_id);
        CREATE POLICY "users_update_own_consent" ON public.user_consent
            FOR UPDATE USING (auth.uid() = user_id);
        CREATE POLICY "users_insert_own_consent" ON public.user_consent
            FOR INSERT WITH CHECK (auth.uid() = user_id);

        -- Índices
        CREATE INDEX idx_user_consent_user_id ON public.user_consent(user_id);
        CREATE INDEX idx_user_consent_analytics ON public.user_consent(analytics_consent);
        CREATE INDEX idx_user_consent_data_merge ON public.user_consent(data_merge_consent);

        -- Comentários
        COMMENT ON TABLE public.user_consent IS 'Consentimentos do usuário para coleta de dados';
        COMMENT ON COLUMN public.user_consent.analytics_consent IS 'Consentimento para coleta de analytics';
        COMMENT ON COLUMN public.user_consent.data_merge_consent IS 'Consentimento para merge de dados entre dispositivos';
        COMMENT ON COLUMN public.user_consent.marketing_consent IS 'Consentimento para marketing';
    END IF;
END $$;

-- 2. Verificar se tabela rate_limits existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'rate_limits' AND table_schema = 'public') THEN
        -- Criar tabela rate_limits
        CREATE TABLE public.rate_limits (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            key TEXT NOT NULL UNIQUE,
            count INTEGER DEFAULT 0,
            reset_time TIMESTAMPTZ NOT NULL,
            created_at TIMESTAMPTZ DEFAULT NOW(),
            updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        -- Índices
        CREATE INDEX idx_rate_limits_key ON public.rate_limits(key);
        CREATE INDEX idx_rate_limits_reset_time ON public.rate_limits(reset_time);

        -- Comentários
        COMMENT ON TABLE public.rate_limits IS 'Controle de rate limiting para APIs';
        COMMENT ON COLUMN public.rate_limits.key IS 'Chave única para identificação do limite';
        COMMENT ON COLUMN public.rate_limits.count IS 'Número de requests no período';
        COMMENT ON COLUMN public.rate_limits.reset_time IS 'Tempo para reset do contador';
    END IF;
END $$;

-- 3. Verificar se tabela audit_logs existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'audit_logs' AND table_schema = 'public') THEN
        -- Criar tabela audit_logs
        CREATE TABLE public.audit_logs (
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

        -- Índices
        CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
        CREATE INDEX idx_audit_logs_action ON public.audit_logs(action);
        CREATE INDEX idx_audit_logs_resource_type ON public.audit_logs(resource_type);
        CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);

        -- Comentários
        COMMENT ON TABLE public.audit_logs IS 'Logs de auditoria para conformidade legal';
        COMMENT ON COLUMN public.audit_logs.action IS 'Ação realizada pelo usuário';
        COMMENT ON COLUMN public.audit_logs.resource_type IS 'Tipo de recurso afetado';
        COMMENT ON COLUMN public.audit_logs.resource_id IS 'ID do recurso afetado';
        COMMENT ON COLUMN public.audit_logs.details IS 'Detalhes adicionais da ação';
    END IF;
END $$;

-- 4. Verificar se tabela device_correlations existe (já criada na migração anterior)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'device_correlations' AND table_schema = 'public') THEN
        -- A tabela device_correlations deve ter sido criada na migração anterior
        -- Se não existir, criar aqui como fallback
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
            UNIQUE(user_id, device_fingerprint)
        );

        -- RLS
        ALTER TABLE public.device_correlations ENABLE ROW LEVEL SECURITY;
        CREATE POLICY "users_view_own_correlations" ON public.device_correlations
            FOR SELECT USING (auth.uid() = user_id);
        CREATE POLICY "users_insert_own_correlations" ON public.device_correlations
            FOR INSERT WITH CHECK (auth.uid() = user_id);
        CREATE POLICY "users_update_own_correlations" ON public.device_correlations
            FOR UPDATE USING (auth.uid() = user_id);
        CREATE POLICY "users_delete_own_correlations" ON public.device_correlations
            FOR DELETE USING (auth.uid() = user_id);
        CREATE POLICY "system_insert_correlations" ON public.device_correlations
            FOR INSERT WITH CHECK (true);
        CREATE POLICY "system_update_correlations" ON public.device_correlations
            FOR UPDATE WITH CHECK (true);

        -- Índices
        CREATE INDEX idx_device_correlations_user_id ON public.device_correlations(user_id);
        CREATE INDEX idx_device_correlations_device_fingerprint ON public.device_correlations(device_fingerprint);
        CREATE INDEX idx_device_correlations_correlation_strength ON public.device_correlations(correlation_strength);
        CREATE INDEX idx_device_correlations_last_seen ON public.device_correlations(last_seen);
        CREATE INDEX idx_device_correlations_is_primary ON public.device_correlations(is_primary);
        CREATE INDEX idx_device_correlations_user_last_seen ON public.device_correlations(user_id, last_seen DESC);
    END IF;
END $$;

-- 5. Verificar se tabela analytics_events tem os campos necessários
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'analytics_events' AND column_name = 'device_fingerprint' AND table_schema = 'public') THEN
        -- Adicionar campos de consentimento na tabela analytics_events
        ALTER TABLE public.analytics_events 
        ADD COLUMN session_id UUID,
        ADD COLUMN consent_given BOOLEAN DEFAULT FALSE,
        ADD COLUMN consent_timestamp TIMESTAMPTZ,
        ADD COLUMN device_fingerprint TEXT;

        -- Criar índices para performance
        CREATE INDEX idx_analytics_events_session_id ON public.analytics_events(session_id);
        CREATE INDEX idx_analytics_events_consent ON public.analytics_events(consent_given);
        CREATE INDEX idx_analytics_events_device_fingerprint ON public.analytics_events(device_fingerprint);

        -- Adicionar comentários para documentação
        COMMENT ON COLUMN public.analytics_events.session_id IS 'ID único da sessão para rastreamento de usuários anônimos';
        COMMENT ON COLUMN public.analytics_events.consent_given IS 'Indica se o usuário deu consentimento para coleta de dados';
        COMMENT ON COLUMN public.analytics_events.consent_timestamp IS 'Timestamp do momento em que o consentimento foi dado';
        COMMENT ON COLUMN public.analytics_events.device_fingerprint IS 'Fingerprint único do dispositivo para cross-device tracking';
    END IF;
END $$;

-- 6. Verificar se todas as tabelas foram criadas corretamente
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name IN ('user_consent', 'rate_limits', 'audit_logs', 'device_correlations', 'analytics_events')
AND table_schema = 'public'
ORDER BY table_name, ordinal_position;

-- 7. Verificar se os índices foram criados
SELECT 
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE tablename IN ('user_consent', 'rate_limits', 'audit_logs', 'device_correlations', 'analytics_events')
AND schemaname = 'public'
ORDER BY tablename, indexname;
