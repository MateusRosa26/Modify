-- =====================================================
-- FASE 8.1.1: ATUALIZAR ESTRUTURA DE DADOS
-- Sistema Híbrido de Consentimento e Anonimato
-- =====================================================

-- Verificar se a tabela analytics_events existe
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name = 'analytics_events';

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

-- Verificar se as colunas foram adicionadas corretamente
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'analytics_events'
AND table_schema = 'public'
ORDER BY ordinal_position;

-- Verificar se os índices foram criados
SELECT indexname, indexdef
FROM pg_indexes
WHERE tablename = 'analytics_events'
AND schemaname = 'public';
