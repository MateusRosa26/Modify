# Script para deploy da função de deletar conta
# Execute este script para aplicar a migração no Supabase

Write-Host "🚀 Iniciando deploy da função de deletar conta..." -ForegroundColor Green

# 1. Aplicar migração SQL
Write-Host "📝 Aplicando migração SQL..." -ForegroundColor Yellow
supabase db push --project-ref ubbihsxoyvkprmtaqile

# 2. Deploy da Edge Function
Write-Host "⚡ Deploy da Edge Function..." -ForegroundColor Yellow
supabase functions deploy delete-account --project-ref ubbihsxoyvkprmtaqile

Write-Host "✅ Deploy concluído com sucesso!" -ForegroundColor Green
Write-Host "🔗 Edge Function disponível em: https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/delete-account" -ForegroundColor Cyan
