-- =====================================================
-- SCRIPT DE TESTE: VALIDAÇÃO DA MIGRAÇÃO DE EXTENSÕES
-- =====================================================
-- OBJETIVO: Testar o script de migração sem aplicar alterações
-- SEGURANÇA: Apenas consultas - nenhuma alteração no banco
-- =====================================================

-- 1. VERIFICAR ESTADO ATUAL DAS EXTENSÕES
SELECT 
    'ESTADO ATUAL' as status,
    e.extname as extension_name,
    n.nspname as schema_name,
    e.extversion as version,
    e.extrelocatable as relocatable,
    CASE 
        WHEN n.nspname = 'public' THEN '❌ VULNERÁVEL'
        WHEN n.nspname = 'extensions' THEN '✅ SEGURO'
        ELSE '❓ DESCONHECIDO'
    END as security_status
FROM pg_extension e
JOIN pg_namespace n ON e.extnamespace = n.oid
WHERE e.extname IN ('http', 'pgaudit')
ORDER BY e.extname;

-- 2. VERIFICAR DEPENDÊNCIAS DAS EXTENSÕES
SELECT 
    'DEPENDÊNCIAS HTTP' as tipo,
    COUNT(*) as total_dependencies
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.prosrc LIKE '%http.%'

UNION ALL

SELECT 
    'DEPENDÊNCIAS PGAUDIT' as tipo,
    COUNT(*) as total_dependencies
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.prosrc LIKE '%pgaudit%';

-- 3. VERIFICAR SE SCHEMA EXTENSIONS EXISTE
SELECT 
    'SCHEMA EXTENSIONS' as status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'extensions') 
        THEN '✅ EXISTE' 
        ELSE '❌ NÃO EXISTE' 
    END as schema_exists;

-- 4. VERIFICAR PERMISSÕES DO SCHEMA PUBLIC
SELECT 
    'PERMISSÕES PUBLIC' as status,
    nspname as schema_name,
    nspacl as permissions
FROM pg_namespace
WHERE nspname = 'public';

-- 5. SIMULAR COMANDOS QUE SERIAM EXECUTADOS
SELECT 
    'COMANDOS SIMULADOS' as status,
    'CREATE SCHEMA IF NOT EXISTS extensions;' as command_1,
    'DROP EXTENSION IF EXISTS http CASCADE;' as command_2,
    'CREATE EXTENSION http SCHEMA extensions;' as command_3,
    'DROP EXTENSION IF EXISTS pgaudit CASCADE;' as command_4,
    'CREATE EXTENSION pgaudit SCHEMA extensions;' as command_5;

-- 6. VERIFICAR SE TABELA AUDIT_LOGS EXISTE
SELECT 
    'TABELA AUDIT_LOGS' as status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'audit_logs' AND table_schema = 'public') 
        THEN '✅ EXISTE' 
        ELSE '❌ NÃO EXISTE' 
    END as table_exists;

-- 7. VERIFICAR FUNÇÕES QUE USAM HTTP (SE HOUVER)
SELECT 
    'FUNÇÕES COM HTTP' as status,
    n.nspname as schema_name,
    p.proname as function_name,
    pg_get_function_identity_arguments(p.oid) as arguments
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.prosrc LIKE '%http.%'
ORDER BY p.proname
LIMIT 5;

-- 8. VERIFICAR FUNÇÕES QUE USAM PGAUDIT (SE HOUVER)
SELECT 
    'FUNÇÕES COM PGAUDIT' as status,
    n.nspname as schema_name,
    p.proname as function_name,
    pg_get_function_identity_arguments(p.oid) as arguments
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.prosrc LIKE '%pgaudit%'
ORDER BY p.proname
LIMIT 5;
