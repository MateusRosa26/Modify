#!/bin/bash

# =====================================================
# SCRIPT DE DEPLOY - FASE 8.3 CROSS-DEVICE TRACKING
# Deploy completo da funcionalidade de cross-device tracking
# =====================================================

echo "🚀 Iniciando deploy da Fase 8.3 - Cross-Device Tracking..."

# 1. Verificar se Supabase CLI está instalado
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI não encontrado. Instalando..."
    npm install -g supabase
fi

# 2. Verificar se está logado no Supabase
if ! supabase projects list &> /dev/null; then
    echo "❌ Não está logado no Supabase. Faça login primeiro:"
    echo "   supabase login"
    exit 1
fi

# 3. Aplicar migrações
echo "📊 Aplicando migrações de banco de dados..."
supabase db push

# 4. Deploy da Edge Function
echo "⚡ Deploy da Edge Function analytics-merge-device-data..."
supabase functions deploy analytics-merge-device-data

# 5. Verificar se deploy foi bem-sucedido
if [ $? -eq 0 ]; then
    echo "✅ Deploy concluído com sucesso!"
    echo ""
    echo "📋 Próximos passos:"
    echo "   1. Testar a funcionalidade em desenvolvimento"
    echo "   2. Verificar logs da Edge Function"
    echo "   3. Monitorar performance do banco de dados"
    echo "   4. Testar cross-device tracking com usuários reais"
    echo ""
    echo "🔗 URLs importantes:"
    echo "   - Supabase Dashboard: https://supabase.com/dashboard"
    echo "   - Edge Functions: https://supabase.com/dashboard/project/[PROJECT_ID]/functions"
    echo "   - Database: https://supabase.com/dashboard/project/[PROJECT_ID]/database"
else
    echo "❌ Erro no deploy. Verifique os logs acima."
    exit 1
fi
