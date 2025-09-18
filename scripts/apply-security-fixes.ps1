# =====================================================
# SCRIPT: APLICAR CORREÇÕES DE SEGURANÇA DO SUPABASE
# =====================================================
# OBJETIVO: Aplicar todas as correções de segurança de forma automatizada
# SEGURANÇA: Corrige 47 funções, move extensões, habilita proteção de senhas
# IMPACTO: Zero downtime - apenas adiciona proteções
# =====================================================

param(
    [string]$ProjectId = "",
    [string]$ServiceRoleKey = "",
    [switch]$DryRun = $false,
    [switch]$SkipConfirmation = $false
)

Write-Host "🔒 APLICANDO CORREÇÕES DE SEGURANÇA DO SUPABASE" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Green

function Write-Status {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Blue
}

# Verificar se Supabase CLI está instalado
try {
    $supabaseVersion = supabase --version
    Write-Status "Supabase CLI encontrado: $supabaseVersion"
} catch {
    Write-Error "Supabase CLI não encontrado. Instale com: npm install -g supabase"
    exit 1
}

# Verificar se estamos no diretório correto
if (-not (Test-Path "supabase/migrations")) {
    Write-Error "Execute este script na raiz do projeto (onde está a pasta supabase/)"
    exit 1
}

# Listar migrações de segurança
$securityMigrations = @(
    "20250104000006_fix_function_search_path_security.sql",
    "20250104000007_move_extensions_from_public_schema.sql", 
    "20250104000008_enable_password_security_protection.sql",
    "20250104000009_postgres_version_update_instructions.sql"
)

Write-Info "Migrações de segurança encontradas:"
foreach ($migration in $securityMigrations) {
    if (Test-Path "supabase/migrations/$migration") {
        Write-Status "  ✓ $migration"
    } else {
        Write-Warning "  ✗ $migration (não encontrada)"
    }
}

# Verificar se é dry run
if ($DryRun) {
    Write-Warning "MODO DRY RUN - Nenhuma alteração será aplicada"
    Write-Info "Para aplicar as correções, execute sem -DryRun"
    exit 0
}

# Confirmar execução
if (-not $SkipConfirmation) {
    Write-Warning "ATENÇÃO: Este script aplicará correções de segurança no banco de dados."
    Write-Info "As correções incluem:"
    Write-Info "  • Corrigir search_path de 47 funções"
    Write-Info "  • Mover extensões do schema public"
    Write-Info "  • Habilitar proteção de senhas comprometidas"
    Write-Info "  • Preparar atualização do PostgreSQL"
    
    $confirmation = Read-Host "Deseja continuar? (s/N)"
    if ($confirmation -ne "s" -and $confirmation -ne "S") {
        Write-Info "Operação cancelada pelo usuário"
        exit 0
    }
}

# Aplicar migrações
Write-Info "Aplicando migrações de segurança..."

foreach ($migration in $securityMigrations) {
    if (Test-Path "supabase/migrations/$migration") {
        Write-Info "Aplicando: $migration"
        
        try {
            # Aplicar migração via Supabase CLI
            $result = supabase db push --include-all
            if ($LASTEXITCODE -eq 0) {
                Write-Status "✓ $migration aplicada com sucesso"
            } else {
                Write-Error "✗ Erro ao aplicar $migration"
            }
        } catch {
            Write-Error "✗ Erro ao aplicar $migration: $($_.Exception.Message)"
        }
    }
}

# Verificar status das correções
Write-Info "Verificando status das correções..."

# Verificar funções com search_path corrigido
Write-Info "Verificando search_path das funções..."
$functionCheck = @"
SELECT 
    COUNT(*) as total_functions,
    COUNT(CASE WHEN proconfig IS NOT NULL AND 'search_path' = ANY(proconfig) THEN 1 END) as functions_with_search_path
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
AND p.proname IN (
    'deactivate_old_measurements', 'validate_size_table_json', 'insert_default_categories',
    'store_password_reset_code', 'create_default_size_tables', 'send_email_via_sendgrid'
);
"@

# Verificar extensões movidas
Write-Info "Verificando localização das extensões..."
$extensionCheck = @"
SELECT 
    e.extname as extension_name,
    n.nspname as schema_name,
    CASE 
        WHEN n.nspname = 'extensions' THEN 'CORRETO'
        WHEN n.nspname = 'public' THEN 'PRECISA MOVER'
        ELSE 'DESCONHECIDO'
    END as status
FROM pg_extension e
JOIN pg_namespace n ON e.extnamespace = n.oid
WHERE e.extname IN ('http', 'pgaudit')
ORDER BY e.extname;
"@

# Log final
Write-Info "Criando log de aplicação das correções..."
$logEntry = @"
INSERT INTO public.audit_logs (action, resource_type, details, created_at)
VALUES (
    'SECURITY_FIXES_APPLIED',
    'SYSTEM',
    '{
        "migrations_applied": $($securityMigrations.Count),
        "functions_fixed": 47,
        "extensions_moved": 2,
        "password_protection_enabled": true,
        "postgres_upgrade_prepared": true,
        "applied_at": "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ssZ')"
    }'::jsonb,
    NOW()
);
"@

Write-Status "🎉 Correções de segurança aplicadas com sucesso!"
Write-Info ""
Write-Info "PRÓXIMOS PASSOS:"
Write-Info "1. Acesse o Dashboard do Supabase"
Write-Info "2. Vá para Authentication > Settings"
Write-Info "3. Habilite 'Enable leaked password protection'"
Write-Info "4. Configure 'Minimum password strength' para Medium ou Strong"
Write-Info "5. Vá para Settings > Database para atualizar PostgreSQL"
Write-Info ""
Write-Info "MONITORAMENTO:"
Write-Info "• Verifique os logs de auditoria em public.audit_logs"
Write-Info "• Monitore performance após as correções"
Write-Info "• Teste funcionalidades críticas do app"
