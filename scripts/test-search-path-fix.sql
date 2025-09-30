-- =====================================================
-- SCRIPT DE TESTE: VALIDAÇÃO DO SEARCH_PATH FIX
-- =====================================================
-- OBJETIVO: Testar o script de correção sem aplicar alterações
-- SEGURANÇA: Apenas consultas - nenhuma alteração no banco
-- =====================================================

-- 1. VERIFICAR FUNÇÕES QUE PRECISAM DE CORREÇÃO
SELECT 
    'FUNÇÕES VULNERÁVEIS' as status,
    n.nspname as schema_name,
    p.proname as function_name,
    pg_get_function_identity_arguments(p.oid) as arguments,
    CASE 
        WHEN p.proconfig IS NOT NULL AND 'search_path' = ANY(p.proconfig) THEN '✅ SEGURO'
        ELSE '❌ VULNERÁVEL'
    END as security_status
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname IN (
    'deactivate_old_measurements', 'cleanup_expired_staging_data', 'cleanup_orphaned_staging_data',
    'cleanup_staging_data', 'log_email_sent', 'get_email_template', 'send_welcome_email',
    'send_password_reset_email', 'send_password_reset_email_simple', 'send_email_via_sendgrid',
    'send_confirmation_email_now', 'trigger_generate_email_confirmation', 'trigger_send_welcome_email',
    'resend_email_confirmation', 'handle_user_email_confirmation', 'store_password_reset_code',
    'verify_password_reset_code', 'update_password_with_token', 'process_password_reset_request',
    'handle_auth_user_recovery', 'validate_size_table_json', 'validate_size_table_json_trigger',
    'create_default_size_tables', 'ensure_single_default_size_table', 'update_size_tables_updated_at',
    'insert_default_categories', 'insert_default_tags', 'get_tag_style', 'get_tags_by_category',
    'update_wishlist_updated_at', 'get_seller_reviews_optimized', 'get_seller_rating_fast',
    'update_seller_rating', 'insert_access_log', 'analyze_access_logs', 'cleanup_old_access_logs',
    'cleanup_expired_tokens', 'cleanup_old_email_logs', 'generate_ticket_number', 'set_ticket_number',
    'get_user_current_plan', 'get_email_statistics', 'get_pending_email_confirmations',
    'check_and_update_data', 'update_updated_at_column'
)
AND (p.proconfig IS NULL OR 'search_path' != ALL(COALESCE(p.proconfig, ARRAY[]::text[])))
ORDER BY p.proname;

-- 2. CONTAR FUNÇÕES VULNERÁVEIS
SELECT 
    'ESTATÍSTICAS' as status,
    COUNT(*) as total_functions,
    COUNT(CASE WHEN p.proconfig IS NOT NULL AND 'search_path' = ANY(p.proconfig) THEN 1 END) as secure_functions,
    COUNT(CASE WHEN p.proconfig IS NULL OR 'search_path' != ALL(COALESCE(p.proconfig, ARRAY[]::text[])) THEN 1 END) as vulnerable_functions
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname IN (
    'deactivate_old_measurements', 'cleanup_expired_staging_data', 'cleanup_orphaned_staging_data',
    'cleanup_staging_data', 'log_email_sent', 'get_email_template', 'send_welcome_email',
    'send_password_reset_email', 'send_password_reset_email_simple', 'send_email_via_sendgrid',
    'send_confirmation_email_now', 'trigger_generate_email_confirmation', 'trigger_send_welcome_email',
    'resend_email_confirmation', 'handle_user_email_confirmation', 'store_password_reset_code',
    'verify_password_reset_code', 'update_password_with_token', 'process_password_reset_request',
    'handle_auth_user_recovery', 'validate_size_table_json', 'validate_size_table_json_trigger',
    'create_default_size_tables', 'ensure_single_default_size_table', 'update_size_tables_updated_at',
    'insert_default_categories', 'insert_default_tags', 'get_tag_style', 'get_tags_by_category',
    'update_wishlist_updated_at', 'get_seller_reviews_optimized', 'get_seller_rating_fast',
    'update_seller_rating', 'insert_access_log', 'analyze_access_logs', 'cleanup_old_access_logs',
    'cleanup_expired_tokens', 'cleanup_old_email_logs', 'generate_ticket_number', 'set_ticket_number',
    'get_user_current_plan', 'get_email_statistics', 'get_pending_email_confirmations',
    'check_and_update_data', 'update_updated_at_column'
);

-- 3. VERIFICAR SE TABELA AUDIT_LOGS EXISTE
SELECT 
    'TABELA AUDIT_LOGS' as status,
    CASE 
        WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'audit_logs' AND table_schema = 'public') 
        THEN '✅ EXISTE' 
        ELSE '❌ NÃO EXISTE' 
    END as table_exists;

-- 4. SIMULAR COMANDO ALTER FUNCTION (SEM EXECUTAR)
SELECT 
    'COMANDOS QUE SERIAM EXECUTADOS' as status,
    'ALTER FUNCTION public.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ') SET search_path = ''public'';' as command
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname IN (
    'deactivate_old_measurements', 'cleanup_expired_staging_data', 'cleanup_orphaned_staging_data',
    'cleanup_staging_data', 'log_email_sent', 'get_email_template', 'send_welcome_email',
    'send_password_reset_email', 'send_password_reset_email_simple', 'send_email_via_sendgrid',
    'send_confirmation_email_now', 'trigger_generate_email_confirmation', 'trigger_send_welcome_email',
    'resend_email_confirmation', 'handle_user_email_confirmation', 'store_password_reset_code',
    'verify_password_reset_code', 'update_password_with_token', 'process_password_reset_request',
    'handle_auth_user_recovery', 'validate_size_table_json', 'validate_size_table_json_trigger',
    'create_default_size_tables', 'ensure_single_default_size_table', 'update_size_tables_updated_at',
    'insert_default_categories', 'insert_default_tags', 'get_tag_style', 'get_tags_by_category',
    'update_wishlist_updated_at', 'get_seller_reviews_optimized', 'get_seller_rating_fast',
    'update_seller_rating', 'insert_access_log', 'analyze_access_logs', 'cleanup_old_access_logs',
    'cleanup_expired_tokens', 'cleanup_old_email_logs', 'generate_ticket_number', 'set_ticket_number',
    'get_user_current_plan', 'get_email_statistics', 'get_pending_email_confirmations',
    'check_and_update_data', 'update_updated_at_column'
)
AND (p.proconfig IS NULL OR 'search_path' != ALL(COALESCE(p.proconfig, ARRAY[]::text[])))
ORDER BY p.proname;
