# 📦 Backups de Edge Functions

Este diretório contém backups das Edge Functions antes de modificações importantes.

## 🎯 Propósito

Manter versões estáveis das Edge Functions para rollback rápido em caso de bugs ou problemas.

## 📋 Backups Disponíveis

### **mp-create-preference-v49-backup.ts**
- **Versão:** 49
- **Data:** 28/11/2025
- **Motivo:** Backup antes de adicionar suporte a cupons
- **Status:** ✅ Funcional (versão estável)

### **mp-webhook-2-0-v25-backup.ts**
- **Versão:** 25
- **Data:** 28/11/2025
- **Motivo:** Backup antes de adicionar suporte a cupons
- **Status:** ✅ Funcional (versão estável)

## 🔄 Como Fazer Rollback

### **Opção 1: Via Supabase Dashboard**
1. Acesse: Supabase Dashboard → Edge Functions
2. Selecione a função (ex: `mp-create-preference`)
3. Clique em "Deploy"
4. Copie o conteúdo do backup
5. Cole e faça deploy

### **Opção 2: Via CLI**
```bash
# Copiar backup para a função
cp supabase/functions/_backups/mp-create-preference-v49-backup.ts \
   supabase/functions/mp-create-preference/index.ts

# Deploy
supabase functions deploy mp-create-preference
```

### **Opção 3: Via MCP (Cursor)**
```typescript
// Usar o MCP tool para fazer deploy do backup
mcp_supabase_deploy_edge_function({
  project_id: "ubbihsxoyvkprmtaqile",
  function_slug: "mp-create-preference",
  files: [{ 
    name: "index.ts", 
    content: "/* conteúdo do backup */" 
  }]
});
```

## ⚠️ Importante

- **NUNCA delete os backups** sem criar novos
- **SEMPRE teste** após rollback
- **DOCUMENTE** o motivo do rollback
- **MANTENHA** histórico de versões

## 📝 Changelog

| Data | Função | Versão | Motivo |
|------|--------|--------|--------|
| 28/11/2025 | mp-create-preference | v49 | Backup pré-cupons |
| 28/11/2025 | mp-webhook-2-0 | v25 | Backup pré-cupons |

---

**Última Atualização:** 28/11/2025

