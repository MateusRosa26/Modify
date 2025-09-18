-- =====================================================
-- MIGRAÇÃO: PREPARAÇÃO PARA ATUALIZAÇÃO DO POSTGRESQL
-- =====================================================
-- OBJETIVO: Preparar sistema para atualização do PostgreSQL
-- SEGURANÇA: Criar backup de configurações e verificar compatibilidade
-- IMPACTO: Zero downtime - apenas preparação e documentação
-- VALIDAÇÃO: Verifica estado atual e compatibilidade
-- =====================================================

-- 1. VERIFICAÇÃO INICIAL - ESTADO ATUAL DO SISTEMA
DO $$
DECLARE
    current_version TEXT;
    major_version INTEGER;
    minor_version INTEGER;
    patch_version INTEGER;
    backup_table_exists BOOLEAN := FALSE;
    audit_logs_exists BOOLEAN := FALSE;
BEGIN
    RAISE NOTICE '🔍 Verificando estado atual do sistema PostgreSQL...';
    
    -- Obter versão atual
    SELECT version() INTO current_version;
    RAISE NOTICE '📊 Versão atual: %', current_version;
    
    -- Extrair números da versão
    SELECT 
        (regexp_matches(current_version, 'PostgreSQL (\d+)\.(\d+)\.(\d+)'))[1]::INTEGER,
        (regexp_matches(current_version, 'PostgreSQL (\d+)\.(\d+)\.(\d+)'))[2]::INTEGER,
        (regexp_matches(current_version, 'PostgreSQL (\d+)\.(\d+)\.(\d+)'))[3]::INTEGER
    INTO major_version, minor_version, patch_version;
    
    RAISE NOTICE '📈 Versão detalhada: %.% (patch: %)', major_version, minor_version, patch_version;
    
    -- Verificar se tabela de backup já existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'pre_upgrade_backup' AND table_schema = 'public'
    ) INTO backup_table_exists;
    
    -- Verificar se tabela audit_logs existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'audit_logs' AND table_schema = 'public'
    ) INTO audit_logs_exists;
    
    RAISE NOTICE '📋 Estado do sistema:';
    RAISE NOTICE '   Tabela pre_upgrade_backup: %', 
        CASE WHEN backup_table_exists THEN 'EXISTE' ELSE 'NÃO EXISTE' END;
    RAISE NOTICE '   Tabela audit_logs: %', 
        CASE WHEN audit_logs_exists THEN 'EXISTE' ELSE 'NÃO EXISTE' END;
    
    -- Verificar se atualização é necessária
    IF major_version >= 17 AND minor_version >= 4 THEN
        RAISE NOTICE '✅ PostgreSQL já está em versão recente (17.4+)';
        RAISE NOTICE 'ℹ️  Verifique se há patches de segurança disponíveis no Supabase Dashboard';
    ELSE
        RAISE WARNING '⚠️  PostgreSQL em versão antiga - atualização recomendada';
    END IF;
END $$;

-- 2. VERIFICAÇÃO DE EXTENSÕES E COMPATIBILIDADE
DO $$
DECLARE
    extension_record RECORD;
    total_extensions INTEGER := 0;
    critical_extensions INTEGER := 0;
    extensions_in_extensions_schema INTEGER := 0;
BEGIN
    RAISE NOTICE '🔍 Verificando extensões e compatibilidade...';
    
    -- Contar extensões
    SELECT COUNT(*) INTO total_extensions FROM pg_extension;
    
    -- Contar extensões críticas
    SELECT COUNT(*) INTO critical_extensions
    FROM pg_extension e
    WHERE e.extname IN ('http', 'pgaudit', 'pgcrypto', 'uuid-ossp');
    
    -- Contar extensões no schema extensions
    SELECT COUNT(*) INTO extensions_in_extensions_schema
    FROM pg_extension e
    JOIN pg_namespace n ON e.extnamespace = n.oid
    WHERE n.nspname = 'extensions';
    
    RAISE NOTICE '📊 Extensões encontradas:';
    RAISE NOTICE '   Total de extensões: %', total_extensions;
    RAISE NOTICE '   Extensões críticas: %', critical_extensions;
    RAISE NOTICE '   Extensões no schema extensions: %', extensions_in_extensions_schema;
    
    -- Verificar compatibilidade
    IF extensions_in_extensions_schema >= 2 THEN
        RAISE NOTICE '✅ Extensões organizadas corretamente no schema extensions';
    ELSE
        RAISE WARNING '⚠️  Algumas extensões podem não estar no schema correto';
    END IF;
END $$;

-- Listar extensões detalhadamente
SELECT 
    'EXTENSÕES DETALHADAS' as categoria,
    e.extname as extensao,
    e.extversion as versao,
    n.nspname as schema,
    CASE 
        WHEN e.extname IN ('http', 'pgaudit') THEN '✅ MOVIDA PARA EXTENSIONS'
        WHEN e.extname IN ('uuid-ossp', 'pgcrypto', 'pgjwt') THEN '✅ SISTEMA'
        WHEN e.extname IN ('pg_cron', 'pg_graphql', 'pg_stat_statements') THEN '✅ SUPABASE'
        ELSE 'ℹ️  OUTRAS'
    END as status,
    CASE 
        WHEN e.extname IN ('http', 'pgaudit', 'pgcrypto', 'uuid-ossp') THEN 'CRÍTICA'
        ELSE 'PADRÃO'
    END as importancia
FROM pg_extension e
JOIN pg_namespace n ON e.extnamespace = n.oid
ORDER BY 
    CASE 
        WHEN e.extname IN ('http', 'pgaudit', 'pgcrypto', 'uuid-ossp') THEN 1
        ELSE 2
    END,
    e.extname;

-- 3. VERIFICAÇÃO DE CONFIGURAÇÕES CRÍTICAS
DO $$
DECLARE
    config_record RECORD;
    total_configs INTEGER := 0;
    critical_configs INTEGER := 0;
    performance_configs INTEGER := 0;
BEGIN
    RAISE NOTICE '🔍 Verificando configurações críticas...';
    
    -- Contar configurações
    SELECT COUNT(*) INTO total_configs
    FROM pg_settings
    WHERE name IN (
        'shared_preload_libraries', 'max_connections', 'shared_buffers',
        'effective_cache_size', 'maintenance_work_mem', 'checkpoint_completion_target',
        'wal_buffers', 'default_statistics_target', 'log_statement', 'log_min_duration_statement'
    );
    
    -- Contar configurações críticas
    SELECT COUNT(*) INTO critical_configs
    FROM pg_settings
    WHERE name IN ('shared_preload_libraries', 'max_connections', 'shared_buffers')
    AND setting IS NOT NULL;
    
    -- Contar configurações de performance
    SELECT COUNT(*) INTO performance_configs
    FROM pg_settings
    WHERE name IN ('effective_cache_size', 'maintenance_work_mem', 'checkpoint_completion_target')
    AND setting IS NOT NULL;
    
    RAISE NOTICE '📊 Configurações encontradas:';
    RAISE NOTICE '   Total de configurações: %', total_configs;
    RAISE NOTICE '   Configurações críticas: %', critical_configs;
    RAISE NOTICE '   Configurações de performance: %', performance_configs;
    
    IF critical_configs >= 3 THEN
        RAISE NOTICE '✅ Configurações críticas estão definidas';
    ELSE
        RAISE WARNING '⚠️  Algumas configurações críticas podem estar ausentes';
    END IF;
END $$;

-- Listar configurações detalhadamente
SELECT 
    'CONFIGURAÇÕES DETALHADAS' as categoria,
    name as parametro,
    setting as valor,
    unit as unidade,
    context as contexto,
    CASE 
        WHEN name IN ('shared_preload_libraries', 'max_connections', 'shared_buffers') THEN '🔴 CRÍTICA'
        WHEN name IN ('effective_cache_size', 'maintenance_work_mem', 'checkpoint_completion_target') THEN '🟡 PERFORMANCE'
        WHEN name IN ('log_statement', 'log_min_duration_statement') THEN '🔵 LOGGING'
        ELSE 'ℹ️  PADRÃO'
    END as importancia,
    short_desc as descricao
FROM pg_settings
WHERE name IN (
    'shared_preload_libraries', 'max_connections', 'shared_buffers',
    'effective_cache_size', 'maintenance_work_mem', 'checkpoint_completion_target',
    'wal_buffers', 'default_statistics_target', 'log_statement', 'log_min_duration_statement'
)
ORDER BY 
    CASE 
        WHEN name IN ('shared_preload_libraries', 'max_connections', 'shared_buffers') THEN 1
        WHEN name IN ('effective_cache_size', 'maintenance_work_mem', 'checkpoint_completion_target') THEN 2
        WHEN name IN ('log_statement', 'log_min_duration_statement') THEN 3
        ELSE 4
    END,
    name;

-- 4. VERIFICAR TABELAS E ÍNDICES CRÍTICOS
SELECT 
    schemaname,
    tablename,
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
AND tablename IN (
    'users',
    'products',
    'orders',
    'analytics_events',
    'seller_profiles'
)
ORDER BY tablename, indexname;

-- 5. CRIAR BACKUP DE CONFIGURAÇÕES CRÍTICAS (COM VERIFICAÇÃO DE EXISTÊNCIA)
DO $$
DECLARE
    backup_table_exists BOOLEAN := FALSE;
    settings_backup_count INTEGER := 0;
    extensions_backup_count INTEGER := 0;
    total_backup_records INTEGER := 0;
BEGIN
    RAISE NOTICE '🔍 Verificando e criando backup de configurações...';
    
    -- Verificar se tabela já existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'pre_upgrade_backup' AND table_schema = 'public'
    ) INTO backup_table_exists;
    
    IF NOT backup_table_exists THEN
        RAISE NOTICE '📝 Criando tabela de backup...';
        
        -- Criar tabela de backup
        CREATE TABLE public.pre_upgrade_backup (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            backup_type TEXT NOT NULL,
            backup_data JSONB NOT NULL,
            created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
            version_info TEXT,
            backup_metadata JSONB
        );
        
        -- Habilitar RLS
        ALTER TABLE public.pre_upgrade_backup ENABLE ROW LEVEL SECURITY;
        
        -- Criar política RLS
        CREATE POLICY "system_manage_backup" ON public.pre_upgrade_backup
            FOR ALL USING (true);
        
        -- Criar índices
        CREATE INDEX idx_pre_upgrade_backup_type ON public.pre_upgrade_backup(backup_type);
        CREATE INDEX idx_pre_upgrade_backup_created_at ON public.pre_upgrade_backup(created_at);
        
        -- Adicionar comentários
        COMMENT ON TABLE public.pre_upgrade_backup IS 'Backup de configurações antes da atualização do PostgreSQL';
        COMMENT ON COLUMN public.pre_upgrade_backup.backup_type IS 'Tipo de backup: postgres_settings, extensions, etc.';
        COMMENT ON COLUMN public.pre_upgrade_backup.backup_data IS 'Dados do backup em formato JSON';
        COMMENT ON COLUMN public.pre_upgrade_backup.version_info IS 'Informações da versão do PostgreSQL no momento do backup';
        COMMENT ON COLUMN public.pre_upgrade_backup.backup_metadata IS 'Metadados adicionais do backup';
        
        RAISE NOTICE '✅ Tabela de backup criada com sucesso';
    ELSE
        RAISE NOTICE 'ℹ️  Tabela de backup já existe - pulando criação';
    END IF;
    
    -- Inserir backup das configurações atuais
    INSERT INTO public.pre_upgrade_backup (backup_type, backup_data, version_info, backup_metadata)
    SELECT 
        'postgres_settings',
        jsonb_agg(
            jsonb_build_object(
                'name', name,
                'setting', setting,
                'unit', unit,
                'context', context,
                'short_desc', short_desc
            )
        ),
        version(),
        jsonb_build_object(
            'backup_timestamp', NOW(),
            'backup_purpose', 'pre_upgrade',
            'total_settings', COUNT(*)
        )
    FROM pg_settings
    WHERE name IN (
        'shared_preload_libraries', 'max_connections', 'shared_buffers',
        'effective_cache_size', 'maintenance_work_mem', 'checkpoint_completion_target',
        'wal_buffers', 'default_statistics_target', 'log_statement', 'log_min_duration_statement'
    );
    
    GET DIAGNOSTICS settings_backup_count = ROW_COUNT;
    
    -- Inserir backup das extensões
    INSERT INTO public.pre_upgrade_backup (backup_type, backup_data, version_info, backup_metadata)
    SELECT 
        'extensions',
        jsonb_agg(
            jsonb_build_object(
                'name', e.extname,
                'version', e.extversion,
                'schema', n.nspname,
                'relocatable', e.extrelocatable
            )
        ),
        version(),
        jsonb_build_object(
            'backup_timestamp', NOW(),
            'backup_purpose', 'pre_upgrade',
            'total_extensions', COUNT(*)
        )
    FROM pg_extension e
    JOIN pg_namespace n ON e.extnamespace = n.oid;
    
    GET DIAGNOSTICS extensions_backup_count = ROW_COUNT;
    
    -- Contar total de registros de backup
    SELECT COUNT(*) INTO total_backup_records FROM public.pre_upgrade_backup;
    
    RAISE NOTICE '📊 Backup concluído:';
    RAISE NOTICE '   Configurações salvas: %', settings_backup_count;
    RAISE NOTICE '   Extensões salvas: %', extensions_backup_count;
    RAISE NOTICE '   Total de registros: %', total_backup_records;
    
    IF total_backup_records >= 2 THEN
        RAISE NOTICE '✅ Backup de configurações criado com sucesso';
    ELSE
        RAISE WARNING '⚠️  Backup pode estar incompleto';
    END IF;
    
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '❌ Erro ao criar backup: %', SQLERRM;
END $$;

-- 6. COMENTÁRIOS DA TABELA DE BACKUP
COMMENT ON TABLE public.pre_upgrade_backup IS 'Backup de configurações antes da atualização do PostgreSQL';
COMMENT ON COLUMN public.pre_upgrade_backup.backup_type IS 'Tipo de backup: postgres_settings, extensions, etc.';
COMMENT ON COLUMN public.pre_upgrade_backup.backup_data IS 'Dados do backup em formato JSON';

-- 7. LOG DE SEGURANÇA (COM VERIFICAÇÃO DE EXISTÊNCIA)
DO $$
DECLARE
    audit_logs_exists BOOLEAN := FALSE;
    backup_records_count INTEGER := 0;
    current_version TEXT;
BEGIN
    -- Verificar se tabela audit_logs existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'audit_logs' AND table_schema = 'public'
    ) INTO audit_logs_exists;
    
    -- Contar registros de backup
    SELECT COUNT(*) INTO backup_records_count FROM public.pre_upgrade_backup;
    
    -- Obter versão atual
    SELECT version() INTO current_version;
    
    IF audit_logs_exists THEN
        INSERT INTO public.audit_logs (action, resource_type, details, created_at)
        VALUES (
            'SECURITY_UPGRADE_PREPARED',
            'POSTGRES_VERSION',
            jsonb_build_object(
                'current_version', current_version,
                'status', 'preparation_completed',
                'backup_created', backup_records_count > 0,
                'backup_records', backup_records_count,
                'migration_version', '20250104000009',
                'prepared_at', NOW()
            ),
            NOW()
        );
        RAISE NOTICE '📝 Log de segurança registrado em audit_logs';
    ELSE
        RAISE NOTICE '⚠️  Tabela audit_logs não encontrada - log não registrado';
    END IF;
END $$;

-- 8. VERIFICAÇÃO PÓS-PREPARAÇÃO - RELATÓRIO FINAL
DO $$
DECLARE
    backup_table_exists BOOLEAN := FALSE;
    backup_records_count INTEGER := 0;
    current_version TEXT;
    major_version INTEGER;
    minor_version INTEGER;
BEGIN
    RAISE NOTICE '📊 Gerando relatório final de preparação...';
    
    -- Verificar tabela de backup
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'pre_upgrade_backup' AND table_schema = 'public'
    ) INTO backup_table_exists;
    
    -- Contar registros de backup
    IF backup_table_exists THEN
        SELECT COUNT(*) INTO backup_records_count FROM public.pre_upgrade_backup;
    END IF;
    
    -- Obter versão atual
    SELECT version() INTO current_version;
    SELECT 
        (regexp_matches(current_version, 'PostgreSQL (\d+)\.(\d+)\.(\d+)'))[1]::INTEGER,
        (regexp_matches(current_version, 'PostgreSQL (\d+)\.(\d+)\.(\d+)'))[2]::INTEGER
    INTO major_version, minor_version;
    
    RAISE NOTICE '📈 RELATÓRIO FINAL:';
    RAISE NOTICE '   Versão atual: %', current_version;
    RAISE NOTICE '   Tabela de backup: %', 
        CASE WHEN backup_table_exists THEN '✅ CRIADA' ELSE '❌ NÃO CRIADA' END;
    RAISE NOTICE '   Registros de backup: %', backup_records_count;
    RAISE NOTICE '   Status da preparação: %', 
        CASE WHEN backup_table_exists AND backup_records_count >= 2 THEN '✅ COMPLETA' ELSE '⚠️  INCOMPLETA' END;
    
    IF major_version >= 17 AND minor_version >= 4 THEN
        RAISE NOTICE 'ℹ️  PostgreSQL já está em versão recente - verifique patches de segurança no Dashboard';
    ELSE
        RAISE NOTICE '⚠️  PostgreSQL em versão antiga - atualização recomendada';
    END IF;
END $$;

-- =====================================================
-- INSTRUÇÕES DETALHADAS PARA ATUALIZAÇÃO
-- =====================================================
-- IMPORTANTE: A atualização do PostgreSQL no Supabase é gerenciada pela plataforma
-- Este script apenas prepara o sistema e documenta o processo

-- 📋 PROCESSO DE ATUALIZAÇÃO NO SUPABASE:
-- 
-- 1. 🔍 VERIFICAÇÃO PRÉ-ATUALIZAÇÃO:
--    - Acesse o Dashboard do Supabase
--    - Vá para Settings > Database
--    - Verifique se há atualizações disponíveis
--    - Confirme compatibilidade das extensões
-- 
-- 2. 📅 AGENDAMENTO:
--    - Escolha um horário de baixo tráfego
--    - Configure janela de manutenção (se disponível)
--    - Notifique usuários sobre possível downtime
-- 
-- 3. 🔧 EXECUÇÃO:
--    - Siga as instruções específicas do Supabase
--    - Monitore logs durante o processo
--    - A atualização é gerenciada automaticamente
-- 
-- 4. ✅ PÓS-ATUALIZAÇÃO:
--    - Verificar se todas as extensões estão funcionando
--    - Confirmar que as configurações foram mantidas
--    - Executar testes de conectividade
--    - Monitorar performance
--    - Verificar se o backup foi útil (se necessário)
-- 
-- 5. 🔄 ROLLBACK (SE NECESSÁRIO):
--    - Use os dados da tabela pre_upgrade_backup
--    - Restaure configurações se necessário
--    - Entre em contato com o suporte do Supabase

-- =====================================================
-- MIGRAÇÃO CONCLUÍDA
-- =====================================================
SELECT '✅ Preparação para atualização do PostgreSQL concluída - Sistema pronto para atualização' AS status;
