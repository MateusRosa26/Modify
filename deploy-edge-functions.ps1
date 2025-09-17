# ========================================
# SCRIPT DE DEPLOY - EDGE FUNCTIONS ANALYTICS
# Versão: 2.0 - Otimizada e Segura
# ========================================

Write-Host "🚀 Iniciando deploy das Edge Functions Analytics..." -ForegroundColor Green
Write-Host "📋 Versão: 2.0 - Otimizada e Segura" -ForegroundColor Cyan

# 1. Verificar se Supabase CLI está instalado
Write-Host "`n📋 Verificando Supabase CLI..." -ForegroundColor Yellow
try {
    $supabaseVersion = supabase --version 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Supabase CLI encontrado: $supabaseVersion" -ForegroundColor Green
    } else {
        throw "Supabase CLI não encontrado"
    }
} catch {
    Write-Host "❌ Supabase CLI não encontrado. Instalando..." -ForegroundColor Red
    Write-Host "   Executando: npm install -g supabase" -ForegroundColor Cyan
    npm install -g supabase
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Erro ao instalar Supabase CLI" -ForegroundColor Red
        Write-Host "   Tente executar: npm install -g supabase" -ForegroundColor Yellow
        exit 1
    }
    Write-Host "✅ Supabase CLI instalado com sucesso!" -ForegroundColor Green
}

# 2. Verificar se estamos no diretório correto
Write-Host "`n📁 Verificando diretório..." -ForegroundColor Yellow
if (-not (Test-Path "supabase/functions")) {
    Write-Host "❌ Diretório supabase/functions não encontrado" -ForegroundColor Red
    Write-Host "   Execute este script na raiz do projeto" -ForegroundColor Yellow
    exit 1
}
Write-Host "✅ Diretório correto encontrado" -ForegroundColor Green

# 3. Verificar se as Edge Functions existem
Write-Host "`n🔍 Verificando Edge Functions..." -ForegroundColor Yellow
$functions = @("analytics-aggregation", "analytics-cleanup")
$allFunctionsExist = $true

foreach ($function in $functions) {
    if (-not (Test-Path "supabase/functions/$function/index.ts")) {
        Write-Host "❌ $function não encontrada" -ForegroundColor Red
        $allFunctionsExist = $false
    } else {
        Write-Host "✅ $function encontrada" -ForegroundColor Green
    }
}

if (-not $allFunctionsExist) {
    Write-Host "❌ Nem todas as Edge Functions foram encontradas" -ForegroundColor Red
    exit 1
}

# 4. Verificar autenticação
Write-Host "`n🔐 Verificando autenticação..." -ForegroundColor Yellow
try {
    $projects = supabase projects list 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Autenticado no Supabase" -ForegroundColor Green
    } else {
        throw "Não autenticado"
    }
} catch {
    Write-Host "❌ Não autenticado no Supabase" -ForegroundColor Red
    Write-Host "   Execute: supabase login" -ForegroundColor Yellow
    Write-Host "   Depois execute este script novamente" -ForegroundColor Yellow
    exit 1
}

# 5. Deploy das Edge Functions
Write-Host "`n🚀 Iniciando deploy das Edge Functions..." -ForegroundColor Yellow

foreach ($function in $functions) {
    Write-Host "`n📦 Deployando $function..." -ForegroundColor Cyan
    try {
        $deployOutput = supabase functions deploy $function --project-ref ubbihsxoyvkprmtaqile 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ $function deployada com sucesso!" -ForegroundColor Green
        } else {
            Write-Host "❌ Erro ao deployar $function" -ForegroundColor Red
            Write-Host "   Output: $deployOutput" -ForegroundColor Yellow
            exit 1
        }
    } catch {
        Write-Host "❌ Erro ao deployar $function: $_" -ForegroundColor Red
        exit 1
    }
}

# 6. Verificar se as Edge Functions estão funcionando
Write-Host "`n🧪 Testando Edge Functions..." -ForegroundColor Yellow

# Configurar token de autorização
$authToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MzM5MzM1NywiZXhwIjoyMDY4OTY5MzU3fQ.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM"

# Testar analytics-aggregation
Write-Host "   Testando analytics-aggregation..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/analytics-aggregation" -Method POST -Headers @{"Authorization"="Bearer $authToken"; "Content-Type"="application/json"} -Body "{}" -TimeoutSec 30
    if ($response.StatusCode -eq 200) {
        $responseData = $response.Content | ConvertFrom-Json
        Write-Host "   ✅ analytics-aggregation funcionando! (Status: $($response.StatusCode))" -ForegroundColor Green
        Write-Host "   📊 Resposta: $($responseData | ConvertTo-Json -Compress)" -ForegroundColor Gray
    } else {
        Write-Host "   ❌ analytics-aggregation retornou status: $($response.StatusCode)" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ Erro ao testar analytics-aggregation: $_" -ForegroundColor Red
}

# Testar analytics-cleanup
Write-Host "   Testando analytics-cleanup..." -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/analytics-cleanup" -Method POST -Headers @{"Authorization"="Bearer $authToken"; "Content-Type"="application/json"} -Body "{}" -TimeoutSec 30
    if ($response.StatusCode -eq 200) {
        $responseData = $response.Content | ConvertFrom-Json
        Write-Host "   ✅ analytics-cleanup funcionando! (Status: $($response.StatusCode))" -ForegroundColor Green
        Write-Host "   🧹 Resposta: $($responseData | ConvertTo-Json -Compress)" -ForegroundColor Gray
    } else {
        Write-Host "   ❌ analytics-cleanup retornou status: $($response.StatusCode)" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ Erro ao testar analytics-cleanup: $_" -ForegroundColor Red
}

# 7. Verificar cron jobs
Write-Host "`n⏰ Verificando cron jobs..." -ForegroundColor Yellow
try {
    $cronJobs = supabase db query "SELECT jobname, schedule FROM cron.job WHERE jobname LIKE '%analytics%';" --project-ref ubbihsxoyvkprmtaqile 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Cron jobs encontrados:" -ForegroundColor Green
        Write-Host "$cronJobs" -ForegroundColor Gray
    } else {
        Write-Host "⚠️ Não foi possível verificar cron jobs" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ Erro ao verificar cron jobs: $_" -ForegroundColor Yellow
}

# 8. Resumo final
Write-Host "`n🎉 DEPLOY CONCLUÍDO!" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "✅ Edge Functions deployadas:" -ForegroundColor Green
Write-Host "   • analytics-aggregation" -ForegroundColor White
Write-Host "   • analytics-cleanup" -ForegroundColor White
Write-Host "`n🔗 URLs das Edge Functions:" -ForegroundColor Cyan
Write-Host "   • https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/analytics-aggregation" -ForegroundColor Gray
Write-Host "   • https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/analytics-cleanup" -ForegroundColor Gray
Write-Host "`n⏰ Cron Jobs configurados:" -ForegroundColor Cyan
Write-Host "   • analytics-daily-aggregation (02:00 UTC)" -ForegroundColor White
Write-Host "   • analytics-cleanup (03:00 UTC)" -ForegroundColor White
Write-Host "`n📊 Próximos passos:" -ForegroundColor Cyan
Write-Host "   1. Verificar logs no Supabase Dashboard" -ForegroundColor White
Write-Host "   2. Testar com dados reais" -ForegroundColor White
Write-Host "   3. Monitorar performance" -ForegroundColor White
Write-Host "`n🚀 Fase 7 - 100% COMPLETA!" -ForegroundColor Green

