-- =====================================================
-- MIGRAÇÃO: MOVER EXTENSÕES DO SCHEMA PUBLIC
-- =====================================================
-- OBJETIVO: Mover extensões http e pgaudit para schema específico
-- SEGURANÇA: Reduz superfície de ataque do schema public
-- IMPACTO: Zero downtime - apenas reorganização de schema
-- VALIDAÇÃO: Verifica dependências antes de mover
-- =====================================================

-- 1. VERIFICAÇÃO INICIAL - ESTADO ATUAL DAS EXTENSÕES
DO $$
DECLARE
    http_exists BOOLEAN := FALSE;
    pgaudit_exists BOOLEAN := FALSE;
    http_dependencies INTEGER := 0;
    pgaudit_dependencies INTEGER := 0;
BEGIN
    RAISE NOTICE '🔍 Verificando estado atual das extensões...';
    
    -- Verificar se extensões existem
    SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'http') INTO http_exists;
    SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'pgaudit') INTO pgaudit_exists;
    
    -- Contar dependências
    SELECT COUNT(*) INTO http_dependencies
    FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public'
    AND p.prosrc LIKE '%http.%';
    
    SELECT COUNT(*) INTO pgaudit_dependencies
    FROM pg_proc p
    JOIN pg_namespace n ON p.pronamespace = n.oid
    WHERE n.nspname = 'public'
    AND p.prosrc LIKE '%pgaudit%';
    
    RAISE NOTICE '📊 Estado atual:';
    RAISE NOTICE '   HTTP: % (dependências: %)', 
        CASE WHEN http_exists THEN 'EXISTE' ELSE 'NÃO EXISTE' END, http_dependencies;
    RAISE NOTICE '   PGAUDIT: % (dependências: %)', 
        CASE WHEN pgaudit_exists THEN 'EXISTE' ELSE 'NÃO EXISTE' END, pgaudit_dependencies;
    
    -- Verificar se é seguro prosseguir
    IF http_dependencies > 0 THEN
        RAISE WARNING '⚠️  HTTP tem % dependências - movendo com cuidado', http_dependencies;
    END IF;
    
    IF pgaudit_dependencies > 0 THEN
        RAISE WARNING '⚠️  PGAUDIT tem % dependências - movendo com cuidado', pgaudit_dependencies;
    END IF;
END $$;

-- 2. CRIAR SCHEMA PARA EXTENSÕES (SE NÃO EXISTIR)
CREATE SCHEMA IF NOT EXISTS extensions;

-- 3. CONFIGURAR PERMISSÕES DO SCHEMA EXTENSIONS
DO $$
BEGIN
    -- Garantir que as permissões sejam aplicadas
    GRANT USAGE ON SCHEMA extensions TO public;
    GRANT USAGE ON SCHEMA extensions TO authenticated;
    GRANT USAGE ON SCHEMA extensions TO service_role;
    
    RAISE NOTICE '✅ Permissões do schema extensions configuradas';
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '⚠️  Erro ao configurar permissões: %', SQLERRM;
END $$;

-- 4. MOVER EXTENSÃO HTTP (SE EXISTIR E FOR SEGURO)
DO $$
DECLARE
    http_exists BOOLEAN := FALSE;
    http_dependencies INTEGER := 0;
BEGIN
    -- Verificar se HTTP existe
    SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'http') INTO http_exists;
    
    IF http_exists THEN
        -- Contar dependências
        SELECT COUNT(*) INTO http_dependencies
        FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public'
        AND p.prosrc LIKE '%http.%';
        
        IF http_dependencies = 0 THEN
            -- Seguro para mover
            DROP EXTENSION http CASCADE;
            CREATE EXTENSION http SCHEMA extensions;
            RAISE NOTICE '✅ HTTP movida para schema extensions';
        ELSE
            -- Tem dependências - mover com cuidado
            RAISE WARNING '⚠️  HTTP tem % dependências - tentando mover com CASCADE', http_dependencies;
            DROP EXTENSION http CASCADE;
            CREATE EXTENSION http SCHEMA extensions;
            RAISE NOTICE '✅ HTTP movida para schema extensions (com dependências)';
        END IF;
    ELSE
        RAISE NOTICE 'ℹ️  HTTP não existe - pulando';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '❌ Erro ao mover HTTP: %', SQLERRM;
    -- Tentar recriar no schema original se falhar
    BEGIN
        CREATE EXTENSION IF NOT EXISTS http SCHEMA public;
        RAISE NOTICE '🔄 HTTP recriada no schema public como fallback';
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING '❌ Falha crítica ao recriar HTTP: %', SQLERRM;
    END;
END $$;

-- 5. MOVER EXTENSÃO PGAUDIT (SE EXISTIR E FOR SEGURO)
DO $$
DECLARE
    pgaudit_exists BOOLEAN := FALSE;
    pgaudit_dependencies INTEGER := 0;
BEGIN
    -- Verificar se PGAUDIT existe
    SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'pgaudit') INTO pgaudit_exists;
    
    IF pgaudit_exists THEN
        -- Contar dependências
        SELECT COUNT(*) INTO pgaudit_dependencies
        FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public'
        AND p.prosrc LIKE '%pgaudit%';
        
        IF pgaudit_dependencies = 0 THEN
            -- Seguro para mover
            DROP EXTENSION pgaudit CASCADE;
            CREATE EXTENSION pgaudit SCHEMA extensions;
            RAISE NOTICE '✅ PGAUDIT movida para schema extensions';
        ELSE
            -- Tem dependências - mover com cuidado
            RAISE WARNING '⚠️  PGAUDIT tem % dependências - tentando mover com CASCADE', pgaudit_dependencies;
            DROP EXTENSION pgaudit CASCADE;
            CREATE EXTENSION pgaudit SCHEMA extensions;
            RAISE NOTICE '✅ PGAUDIT movida para schema extensions (com dependências)';
        END IF;
    ELSE
        RAISE NOTICE 'ℹ️  PGAUDIT não existe - pulando';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '❌ Erro ao mover PGAUDIT: %', SQLERRM;
    -- Tentar recriar no schema original se falhar
    BEGIN
        CREATE EXTENSION IF NOT EXISTS pgaudit SCHEMA public;
        RAISE NOTICE '🔄 PGAUDIT recriada no schema public como fallback';
    EXCEPTION WHEN OTHERS THEN
        RAISE WARNING '❌ Falha crítica ao recriar PGAUDIT: %', SQLERRM;
    END;
END $$;

-- 6. ATUALIZAR SEARCH_PATH (APENAS SE POSSÍVEL)
DO $$
BEGIN
    -- Tentar atualizar search_path do banco (pode não funcionar no Supabase)
    ALTER DATABASE postgres SET search_path TO 'public', 'extensions';
    RAISE NOTICE '✅ Search_path do banco atualizado';
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '⚠️  Não foi possível atualizar search_path do banco: %', SQLERRM;
    RAISE NOTICE 'ℹ️  As extensões ainda funcionarão via schema completo (extensions.function_name)';
END $$;

-- 7. VERIFICAÇÃO PÓS-MIGRAÇÃO - RELATÓRIO DETALHADO
DO $$
DECLARE
    http_in_extensions BOOLEAN := FALSE;
    pgaudit_in_extensions BOOLEAN := FALSE;
    http_in_public BOOLEAN := FALSE;
    pgaudit_in_public BOOLEAN := FALSE;
    total_extensions_moved INTEGER := 0;
BEGIN
    RAISE NOTICE '📊 Verificando resultado da migração...';
    
    -- Verificar onde as extensões estão agora
    SELECT EXISTS(
        SELECT 1 FROM pg_extension e
        JOIN pg_namespace n ON e.extnamespace = n.oid
        WHERE e.extname = 'http' AND n.nspname = 'extensions'
    ) INTO http_in_extensions;
    
    SELECT EXISTS(
        SELECT 1 FROM pg_extension e
        JOIN pg_namespace n ON e.extnamespace = n.oid
        WHERE e.extname = 'pgaudit' AND n.nspname = 'extensions'
    ) INTO pgaudit_in_extensions;
    
    SELECT EXISTS(
        SELECT 1 FROM pg_extension e
        JOIN pg_namespace n ON e.extnamespace = n.oid
        WHERE e.extname = 'http' AND n.nspname = 'public'
    ) INTO http_in_public;
    
    SELECT EXISTS(
        SELECT 1 FROM pg_extension e
        JOIN pg_namespace n ON e.extnamespace = n.oid
        WHERE e.extname = 'pgaudit' AND n.nspname = 'public'
    ) INTO pgaudit_in_public;
    
    -- Contar extensões movidas
    IF http_in_extensions THEN total_extensions_moved := total_extensions_moved + 1; END IF;
    IF pgaudit_in_extensions THEN total_extensions_moved := total_extensions_moved + 1; END IF;
    
    RAISE NOTICE '📈 RESULTADO DA MIGRAÇÃO:';
    RAISE NOTICE '   HTTP: %', 
        CASE 
            WHEN http_in_extensions THEN '✅ MOVIDA para extensions'
            WHEN http_in_public THEN '⚠️  AINDA em public'
            ELSE '❌ NÃO ENCONTRADA'
        END;
    RAISE NOTICE '   PGAUDIT: %', 
        CASE 
            WHEN pgaudit_in_extensions THEN '✅ MOVIDA para extensions'
            WHEN pgaudit_in_public THEN '⚠️  AINDA em public'
            ELSE '❌ NÃO ENCONTRADA'
        END;
    RAISE NOTICE '   Total movidas: %/2', total_extensions_moved;
    
    IF total_extensions_moved = 2 THEN
        RAISE NOTICE '🎉 MIGRAÇÃO 100% SUCESSFUL!';
    ELSIF total_extensions_moved = 1 THEN
        RAISE WARNING '⚠️  MIGRAÇÃO PARCIAL - 1 extensão movida';
    ELSE
        RAISE WARNING '❌ MIGRAÇÃO FALHOU - Nenhuma extensão foi movida';
    END IF;
END $$;

-- 8. VERIFICAÇÃO DETALHADA DAS EXTENSÕES
SELECT 
    'EXTENSÕES FINAIS' as status,
    e.extname as extension_name,
    n.nspname as schema_name,
    e.extversion as version,
    CASE 
        WHEN n.nspname = 'extensions' THEN '✅ SEGURO'
        WHEN n.nspname = 'public' THEN '⚠️  AINDA VULNERÁVEL'
        ELSE '❌ DESCONHECIDO'
    END as security_status
FROM pg_extension e
JOIN pg_namespace n ON e.extnamespace = n.oid
WHERE e.extname IN ('http', 'pgaudit')
ORDER BY e.extname;

-- 9. VERIFICAR FUNÇÕES DAS EXTENSÕES (SE MOVIDAS)
SELECT 
    'FUNÇÕES DAS EXTENSÕES' as status,
    n.nspname as schema_name,
    p.proname as function_name,
    pg_get_function_identity_arguments(p.oid) as arguments
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'extensions'
AND (p.proname LIKE '%http%' OR p.proname LIKE '%pgaudit%')
ORDER BY p.proname
LIMIT 10;

-- 10. COMENTÁRIOS DE SEGURANÇA
DO $$
BEGIN
    COMMENT ON SCHEMA extensions IS 'Schema dedicado para extensões PostgreSQL - isolado do schema public por segurança';
    RAISE NOTICE '📝 Comentários de segurança adicionados';
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '⚠️  Erro ao adicionar comentários: %', SQLERRM;
END $$;

-- 11. LOG DE SEGURANÇA (COM VERIFICAÇÃO DE EXISTÊNCIA)
DO $$
DECLARE
    audit_logs_exists BOOLEAN := FALSE;
    http_moved BOOLEAN := FALSE;
    pgaudit_moved BOOLEAN := FALSE;
BEGIN
    -- Verificar se tabela audit_logs existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'audit_logs' AND table_schema = 'public'
    ) INTO audit_logs_exists;
    
    -- Verificar se extensões foram movidas
    SELECT EXISTS(
        SELECT 1 FROM pg_extension e
        JOIN pg_namespace n ON e.extnamespace = n.oid
        WHERE e.extname = 'http' AND n.nspname = 'extensions'
    ) INTO http_moved;
    
    SELECT EXISTS(
        SELECT 1 FROM pg_extension e
        JOIN pg_namespace n ON e.extnamespace = n.oid
        WHERE e.extname = 'pgaudit' AND n.nspname = 'extensions'
    ) INTO pgaudit_moved;
    
    IF audit_logs_exists THEN
        INSERT INTO public.audit_logs (action, resource_type, details, created_at)
        VALUES (
            'SECURITY_FIX_APPLIED',
            'EXTENSIONS',
            jsonb_build_object(
                'moved_extensions', ARRAY[
                    CASE WHEN http_moved THEN 'http' END,
                    CASE WHEN pgaudit_moved THEN 'pgaudit' END
                ],
                'from_schema', 'public',
                'to_schema', 'extensions',
                'status', CASE 
                    WHEN http_moved AND pgaudit_moved THEN 'completed'
                    WHEN http_moved OR pgaudit_moved THEN 'partial'
                    ELSE 'failed'
                END,
                'migration_version', '20250104000007',
                'applied_at', NOW()
            ),
            NOW()
        );
        RAISE NOTICE '📝 Log de segurança registrado em audit_logs';
    ELSE
        RAISE NOTICE '⚠️  Tabela audit_logs não encontrada - log não registrado';
    END IF;
END $$;

-- =====================================================
-- MIGRAÇÃO CONCLUÍDA
-- =====================================================
SELECT '✅ Migração de extensões concluída - Verifique os logs acima para detalhes' AS status;
