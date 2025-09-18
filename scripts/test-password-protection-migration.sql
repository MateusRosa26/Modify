-- =====================================================
-- SCRIPT DE TESTE: VALIDAÇÃO DA MIGRAÇÃO DE PROTEÇÃO DE SENHAS
-- =====================================================
-- OBJETIVO: Testar o script de migração sem aplicar alterações
-- SEGURANÇA: Apenas consultas - nenhuma alteração no banco
-- =====================================================

-- 1. VERIFICAR ESTADO ATUAL DO SISTEMA
SELECT 
    'ESTADO ATUAL' as status,
    'Função validate_password_strength' as recurso,
    CASE 
        WHEN EXISTS (SELECT 1 FROM pg_proc p JOIN pg_namespace n ON p.pronamespace = n.oid WHERE n.nspname = 'public' AND p.proname = 'validate_password_strength') 
        THEN '✅ EXISTE' 
        ELSE '❌ NÃO EXISTE' 
    END as status_atual

UNION ALL

SELECT 
    'ESTADO ATUAL' as status,
    'Tabela password_validation_logs' as recurso,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'password_validation_logs' AND table_schema = 'public') 
        THEN '✅ EXISTE' 
        ELSE '❌ NÃO EXISTE' 
    END as status_atual

UNION ALL

SELECT 
    'ESTADO ATUAL' as status,
    'Tabela audit_logs' as recurso,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'audit_logs' AND table_schema = 'public') 
        THEN '✅ EXISTE' 
        ELSE '❌ NÃO EXISTE' 
    END as status_atual;

-- 2. VERIFICAR FUNÇÕES DE SENHA EXISTENTES
SELECT 
    'FUNÇÕES SENHA EXISTENTES' as categoria,
    n.nspname as schema_name,
    p.proname as function_name,
    pg_get_function_identity_arguments(p.oid) as arguments,
    p.prosecdef as security_definer
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE p.proname LIKE '%password%' OR p.proname LIKE '%strength%' OR p.proname LIKE '%validate%'
ORDER BY n.nspname, p.proname;

-- 3. VERIFICAR TABELAS DE LOGS EXISTENTES
SELECT 
    'TABELAS DE LOGS' as categoria,
    table_name,
    table_schema,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = table_name AND table_schema = table_schema) 
        THEN '✅ EXISTE' 
        ELSE '❌ NÃO EXISTE' 
    END as status
FROM information_schema.tables
WHERE table_name LIKE '%password%' OR table_name LIKE '%validation%' OR table_name LIKE '%audit%'
ORDER BY table_schema, table_name;

-- 4. SIMULAR COMANDOS QUE SERIAM EXECUTADOS
SELECT 
    'COMANDOS SIMULADOS' as status,
    'CREATE OR REPLACE FUNCTION public.validate_password_strength(password TEXT)' as command_1,
    'CREATE TABLE public.password_validation_logs (...)' as command_2,
    'ALTER TABLE public.password_validation_logs ENABLE ROW LEVEL SECURITY' as command_3,
    'CREATE POLICY "users_view_own_password_logs" ON public.password_validation_logs' as command_4,
    'INSERT INTO public.audit_logs (...)' as command_5;

-- 5. VERIFICAR PERMISSÕES ATUAIS
SELECT 
    'PERMISSÕES ATUAIS' as categoria,
    n.nspname as schema_name,
    p.proname as function_name,
    p.proacl as permissions
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname IN ('validate_password_strength', 'send_email_via_sendgrid', 'log_email_sent')
ORDER BY p.proname;

-- 6. VERIFICAR ESTRUTURA DO SCHEMA AUTH
SELECT 
    'SCHEMA AUTH' as categoria,
    table_name,
    table_type
FROM information_schema.tables
WHERE table_schema = 'auth'
AND table_name IN ('users', 'identities', 'sessions')
ORDER BY table_name;
