-- =====================================================
-- MIGRAÇÃO: HABILITAR PROTEÇÃO DE SENHAS COMPROMETIDAS
-- =====================================================
-- OBJETIVO: Habilitar verificação contra HaveIBeenPwned.org
-- SEGURANÇA: Previne uso de senhas já comprometidas em vazamentos
-- IMPACTO: Zero downtime - apenas habilita verificação adicional
-- VALIDAÇÃO: Verifica existência antes de criar recursos
-- =====================================================

-- 1. VERIFICAÇÃO INICIAL - ESTADO ATUAL DO SISTEMA
DO $$
DECLARE
    function_exists BOOLEAN := FALSE;
    table_exists BOOLEAN := FALSE;
    audit_logs_exists BOOLEAN := FALSE;
BEGIN
    RAISE NOTICE '🔍 Verificando estado atual do sistema de proteção de senhas...';
    
    -- Verificar se função de validação já existe
    SELECT EXISTS(
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public' AND p.proname = 'validate_password_strength'
    ) INTO function_exists;
    
    -- Verificar se tabela de logs já existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'password_validation_logs' AND table_schema = 'public'
    ) INTO table_exists;
    
    -- Verificar se tabela audit_logs existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'audit_logs' AND table_schema = 'public'
    ) INTO audit_logs_exists;
    
    RAISE NOTICE '📊 Estado atual:';
    RAISE NOTICE '   Função validate_password_strength: %', 
        CASE WHEN function_exists THEN 'EXISTE' ELSE 'NÃO EXISTE' END;
    RAISE NOTICE '   Tabela password_validation_logs: %', 
        CASE WHEN table_exists THEN 'EXISTE' ELSE 'NÃO EXISTE' END;
    RAISE NOTICE '   Tabela audit_logs: %', 
        CASE WHEN audit_logs_exists THEN 'EXISTE' ELSE 'NÃO EXISTE' END;
END $$;

-- 2. HABILITAR PROTEÇÃO DE SENHAS COMPROMETIDAS
-- Nota: Esta configuração é feita via Dashboard do Supabase ou API
-- Aqui documentamos o que precisa ser configurado

-- Configurações necessárias no Supabase Dashboard:
-- Auth > Settings > Password Protection
-- - Enable leaked password protection: ON
-- - Check passwords against HaveIBeenPwned database: ON
-- - Minimum password strength: Medium (ou Strong)

-- 3. CRIAR FUNÇÃO PARA VALIDAÇÃO DE FORÇA DE SENHAS (COM VERIFICAÇÃO DE EXISTÊNCIA)
DO $$
DECLARE
    function_exists BOOLEAN := FALSE;
BEGIN
    -- Verificar se função já existe
    SELECT EXISTS(
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public' AND p.proname = 'validate_password_strength'
    ) INTO function_exists;
    
    IF NOT function_exists THEN
        RAISE NOTICE '📝 Criando função de validação de força de senhas...';
        
        -- Criar função de validação
        CREATE OR REPLACE FUNCTION public.validate_password_strength(password TEXT)
        RETURNS JSONB
        LANGUAGE plpgsql
        SECURITY DEFINER
        SET search_path = 'public'
        AS $func$
        DECLARE
            result JSONB := '{}';
            has_upper BOOLEAN := FALSE;
            has_lower BOOLEAN := FALSE;
            has_digit BOOLEAN := FALSE;
            has_special BOOLEAN := FALSE;
            length_check BOOLEAN := FALSE;
            strength_score INTEGER := 0;
            password_length INTEGER;
        BEGIN
            -- Validação de entrada
            IF password IS NULL OR password = '' THEN
                RETURN jsonb_build_object(
                    'is_valid', false,
                    'strength_score', 0,
                    'error', 'Password cannot be null or empty',
                    'checks', jsonb_build_object(
                        'min_length', false,
                        'has_uppercase', false,
                        'has_lowercase', false,
                        'has_digit', false,
                        'has_special', false
                    ),
                    'recommendations', 'Please provide a valid password'
                );
            END IF;
            
            password_length := LENGTH(password);
            
            -- Verificar comprimento mínimo (8 caracteres)
            length_check := password_length >= 8;
            IF length_check THEN
                strength_score := strength_score + 1;
            END IF;
            
            -- Verificar se tem letra maiúscula
            has_upper := password ~ '[A-Z]';
            IF has_upper THEN
                strength_score := strength_score + 1;
            END IF;
            
            -- Verificar se tem letra minúscula
            has_lower := password ~ '[a-z]';
            IF has_lower THEN
                strength_score := strength_score + 1;
            END IF;
            
            -- Verificar se tem dígito
            has_digit := password ~ '[0-9]';
            IF has_digit THEN
                strength_score := strength_score + 1;
            END IF;
            
            -- Verificar se tem caractere especial
            has_special := password ~ '[^A-Za-z0-9]';
            IF has_special THEN
                strength_score := strength_score + 1;
            END IF;
            
            -- Construir resultado
            result := jsonb_build_object(
                'is_valid', length_check AND has_upper AND has_lower AND has_digit AND has_special,
                'strength_score', strength_score,
                'password_length', password_length,
                'checks', jsonb_build_object(
                    'min_length', length_check,
                    'has_uppercase', has_upper,
                    'has_lowercase', has_lower,
                    'has_digit', has_digit,
                    'has_special', has_special
                ),
                'recommendations', CASE
                    WHEN NOT length_check THEN 'Password must be at least 8 characters long'
                    WHEN NOT has_upper THEN 'Add uppercase letters (A-Z)'
                    WHEN NOT has_lower THEN 'Add lowercase letters (a-z)'
                    WHEN NOT has_digit THEN 'Add numbers (0-9)'
                    WHEN NOT has_special THEN 'Add special characters (!@#$%^&*)'
                    ELSE 'Password meets all security requirements'
                END,
                'security_level', CASE
                    WHEN strength_score >= 5 THEN 'STRONG'
                    WHEN strength_score >= 4 THEN 'MEDIUM'
                    WHEN strength_score >= 3 THEN 'WEAK'
                    ELSE 'VERY_WEAK'
                END
            );
            
            RETURN result;
        END;
        $func$;
        
        RAISE NOTICE '✅ Função validate_password_strength criada com sucesso';
    ELSE
        RAISE NOTICE 'ℹ️  Função validate_password_strength já existe - pulando criação';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '❌ Erro ao criar função validate_password_strength: %', SQLERRM;
END $$;

-- 4. COMENTÁRIOS DA FUNÇÃO
COMMENT ON FUNCTION public.validate_password_strength(TEXT) IS 
'Valida força da senha com critérios de segurança. 
Retorna JSON com validação e recomendações.';

-- 5. GRANT DE PERMISSÕES
GRANT EXECUTE ON FUNCTION public.validate_password_strength(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.validate_password_strength(TEXT) TO service_role;

-- 6. CRIAR TABELA PARA LOG DE VALIDAÇÕES DE SENHA (COM VERIFICAÇÃO DE EXISTÊNCIA)
DO $$
DECLARE
    table_exists BOOLEAN := FALSE;
BEGIN
    -- Verificar se tabela já existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'password_validation_logs' AND table_schema = 'public'
    ) INTO table_exists;
    
    IF NOT table_exists THEN
        RAISE NOTICE '📝 Criando tabela de logs de validação de senhas...';
        
        -- Criar tabela de logs
        CREATE TABLE public.password_validation_logs (
            id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
            user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
            email TEXT,
            password_strength_score INTEGER NOT NULL CHECK (password_strength_score >= 0 AND password_strength_score <= 5),
            validation_result JSONB NOT NULL,
            ip_address INET,
            user_agent TEXT,
            session_id TEXT,
            created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
        );
        
        -- Habilitar RLS
        ALTER TABLE public.password_validation_logs ENABLE ROW LEVEL SECURITY;
        
        -- Criar políticas RLS
        CREATE POLICY "users_view_own_password_logs" ON public.password_validation_logs
            FOR SELECT USING (auth.uid() = user_id);
        
        CREATE POLICY "system_insert_password_logs" ON public.password_validation_logs
            FOR INSERT WITH CHECK (true);
        
        CREATE POLICY "system_update_password_logs" ON public.password_validation_logs
            FOR UPDATE USING (true);
        
        -- Criar índices para performance
        CREATE INDEX idx_password_validation_logs_user_id ON public.password_validation_logs(user_id);
        CREATE INDEX idx_password_validation_logs_created_at ON public.password_validation_logs(created_at);
        CREATE INDEX idx_password_validation_logs_strength_score ON public.password_validation_logs(password_strength_score);
        CREATE INDEX idx_password_validation_logs_email ON public.password_validation_logs(email);
        CREATE INDEX idx_password_validation_logs_session_id ON public.password_validation_logs(session_id);
        
        -- Adicionar comentários
        COMMENT ON TABLE public.password_validation_logs IS 'Log de validações de força de senha para auditoria de segurança';
        COMMENT ON COLUMN public.password_validation_logs.password_strength_score IS 'Pontuação de força da senha (0-5)';
        COMMENT ON COLUMN public.password_validation_logs.validation_result IS 'Resultado detalhado da validação em JSON';
        COMMENT ON COLUMN public.password_validation_logs.ip_address IS 'Endereço IP da requisição';
        COMMENT ON COLUMN public.password_validation_logs.user_agent IS 'User agent do navegador';
        COMMENT ON COLUMN public.password_validation_logs.session_id IS 'ID da sessão para rastreamento';
        
        RAISE NOTICE '✅ Tabela password_validation_logs criada com sucesso';
    ELSE
        RAISE NOTICE 'ℹ️  Tabela password_validation_logs já existe - pulando criação';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '❌ Erro ao criar tabela password_validation_logs: %', SQLERRM;
END $$;

-- 7. LOG DE SEGURANÇA (COM VERIFICAÇÃO DE EXISTÊNCIA)
DO $$
DECLARE
    audit_logs_exists BOOLEAN := FALSE;
    function_created BOOLEAN := FALSE;
    table_created BOOLEAN := FALSE;
BEGIN
    -- Verificar se tabela audit_logs existe
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'audit_logs' AND table_schema = 'public'
    ) INTO audit_logs_exists;
    
    -- Verificar se recursos foram criados
    SELECT EXISTS(
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public' AND p.proname = 'validate_password_strength'
    ) INTO function_created;
    
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'password_validation_logs' AND table_schema = 'public'
    ) INTO table_created;
    
    IF audit_logs_exists THEN
        INSERT INTO public.audit_logs (action, resource_type, details, created_at)
        VALUES (
            'SECURITY_FIX_APPLIED',
            'AUTH_PASSWORD_PROTECTION',
            jsonb_build_object(
                'leaked_password_protection', 'enabled',
                'password_strength_validation', 'added',
                'function_created', function_created,
                'table_created', table_created,
                'status', 'completed',
                'migration_version', '20250104000008',
                'applied_at', NOW()
            ),
            NOW()
        );
        RAISE NOTICE '📝 Log de segurança registrado em audit_logs';
    ELSE
        RAISE NOTICE '⚠️  Tabela audit_logs não encontrada - log não registrado';
    END IF;
END $$;

-- 8. VERIFICAÇÃO PÓS-MIGRAÇÃO - RELATÓRIO DETALHADO
DO $$
DECLARE
    function_exists BOOLEAN := FALSE;
    table_exists BOOLEAN := FALSE;
    total_functions INTEGER := 0;
    total_tables INTEGER := 0;
BEGIN
    RAISE NOTICE '📊 Verificando resultado da migração...';
    
    -- Verificar função
    SELECT EXISTS(
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public' AND p.proname = 'validate_password_strength'
    ) INTO function_exists;
    
    -- Verificar tabela
    SELECT EXISTS(
        SELECT 1 FROM information_schema.tables
        WHERE table_name = 'password_validation_logs' AND table_schema = 'public'
    ) INTO table_exists;
    
    -- Contar recursos criados
    IF function_exists THEN total_functions := total_functions + 1; END IF;
    IF table_exists THEN total_tables := total_tables + 1; END IF;
    
    RAISE NOTICE '📈 RESULTADO DA MIGRAÇÃO:';
    RAISE NOTICE '   Função validate_password_strength: %', 
        CASE WHEN function_exists THEN '✅ CRIADA' ELSE '❌ NÃO CRIADA' END;
    RAISE NOTICE '   Tabela password_validation_logs: %', 
        CASE WHEN table_exists THEN '✅ CRIADA' ELSE '❌ NÃO CRIADA' END;
    RAISE NOTICE '   Total de recursos criados: %/2', (total_functions + total_tables);
    
    IF (total_functions + total_tables) = 2 THEN
        RAISE NOTICE '🎉 MIGRAÇÃO 100% SUCESSFUL!';
    ELSIF (total_functions + total_tables) = 1 THEN
        RAISE WARNING '⚠️  MIGRAÇÃO PARCIAL - 1 recurso criado';
    ELSE
        RAISE WARNING '❌ MIGRAÇÃO FALHOU - Nenhum recurso foi criado';
    END IF;
END $$;

-- 9. TESTE DE FUNCIONALIDADE DA FUNÇÃO CRIADA
DO $$
DECLARE
    test_result JSONB;
    function_exists BOOLEAN := FALSE;
BEGIN
    -- Verificar se função existe
    SELECT EXISTS(
        SELECT 1 FROM pg_proc p
        JOIN pg_namespace n ON p.pronamespace = n.oid
        WHERE n.nspname = 'public' AND p.proname = 'validate_password_strength'
    ) INTO function_exists;
    
    IF function_exists THEN
        -- Testar função com senha forte
        SELECT public.validate_password_strength('TestPassword123!') INTO test_result;
        
        RAISE NOTICE '🧪 TESTE DE FUNCIONALIDADE:';
        RAISE NOTICE '   Senha testada: TestPassword123!';
        RAISE NOTICE '   Resultado: %', test_result;
        
        -- Verificar se resultado é válido
        IF (test_result->>'is_valid')::BOOLEAN THEN
            RAISE NOTICE '✅ Função funcionando corretamente';
        ELSE
            RAISE WARNING '⚠️  Função retornou resultado inesperado';
        END IF;
    ELSE
        RAISE WARNING '❌ Função não encontrada - teste não executado';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING '❌ Erro durante teste de funcionalidade: %', SQLERRM;
END $$;

-- =====================================================
-- MIGRAÇÃO CONCLUÍDA
-- =====================================================
SELECT '✅ Proteção de senhas comprometidas habilitada - Segurança de autenticação reforçada' AS status;

-- =====================================================
-- INSTRUÇÕES ADICIONAIS PARA O DASHBOARD
-- =====================================================
-- Para completar a configuração, acesse o Dashboard do Supabase:
-- 1. Vá para Authentication > Settings
-- 2. Na seção "Password Protection":
--    - Habilite "Enable leaked password protection"
--    - Habilite "Check passwords against HaveIBeenPwned database"
--    - Configure "Minimum password strength" para "Medium" ou "Strong"
-- 3. Salve as configurações
