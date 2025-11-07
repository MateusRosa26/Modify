# 🚀 GUIA DE DEPLOY - CRON PARA DELETAR PEDIDOS PENDING_PAYMENT

## 📋 **VISÃO GERAL**

Este guia explica como fazer o deploy da Edge Function e configurar o cron job para deletar automaticamente pedidos com status `PENDING_PAYMENT` que foram criados há mais de 2 dias.

---

## ✅ **PRÉ-REQUISITOS**

1. Acesso ao Dashboard do Supabase
2. Permissões para criar Edge Functions
3. Permissões para executar SQL no banco de dados
4. Service Role Key do projeto

---

## 📦 **PASSO 1: OBTER CREDENCIAIS DO SUPABASE**

1. Acesse o [Dashboard do Supabase](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá em **Settings** → **API**
4. Copie as seguintes informações:
   - **Project URL** (ex: `https://abc123.supabase.co`)
   - **Service Role Key** (chave secreta - mantenha segura!)

---

## 🔧 **PASSO 2: CRIAR EDGE FUNCTION**

### **Opção A: Via Supabase CLI (Recomendado)**

Se você tem o Supabase CLI instalado:

```bash
# 1. Fazer login no Supabase
supabase login

# 2. Linkar ao projeto (se ainda não estiver linkado)
supabase link --project-ref YOUR_PROJECT_REF

# 3. Deploy da Edge Function
supabase functions deploy delete-pending-orders
```

### **Opção B: Via Dashboard do Supabase**

1. Acesse **Edge Functions** no menu lateral
2. Clique em **Create a new function**
3. Nome da função: `delete-pending-orders`
4. Cole o conteúdo do arquivo `supabase/functions/delete-pending-orders/index.ts`
5. Clique em **Deploy**

### **Opção C: Via API (Automático)**

Você pode usar a API do Supabase para fazer deploy programaticamente.

---

## ⚙️ **PASSO 3: CONFIGURAR VARIÁVEIS DE AMBIENTE**

A Edge Function precisa das seguintes variáveis de ambiente:

1. No Dashboard do Supabase, vá em **Edge Functions** → **delete-pending-orders**
2. Clique em **Settings**
3. Adicione as seguintes variáveis:
   - `SUPABASE_URL`: Seu Project URL (já configurado automaticamente)
   - `SUPABASE_SERVICE_ROLE_KEY`: Sua Service Role Key (já configurado automaticamente)

**Nota**: Essas variáveis geralmente já estão configuradas automaticamente pelo Supabase.

---

## 🗄️ **PASSO 4: CONFIGURAR CRON JOB**

### **4.1: Preparar Script SQL**

1. Abra o arquivo `scripts/setup-delete-pending-orders-cron.sql`
2. Substitua `YOUR_PROJECT_REF` pelo seu Project Reference
   - Exemplo: Se sua URL é `https://abc123.supabase.co`, o Project Reference é `abc123`
3. Substitua `YOUR_SERVICE_ROLE_KEY` pela sua Service Role Key

### **4.2: Executar Script SQL**

1. No Dashboard do Supabase, vá em **SQL Editor**
2. Cole o conteúdo do script SQL (já com as substituições feitas)
3. Clique em **Run** ou pressione `Ctrl+Enter`
4. Verifique se não há erros na execução

### **4.3: Verificar se o Cron Job foi Criado**

Execute a seguinte query:

```sql
SELECT 
  jobid,
  jobname,
  schedule,
  active,
  command
FROM cron.job
WHERE jobname = 'delete-pending-orders-daily';
```

Você deve ver uma linha com:
- `jobname`: `delete-pending-orders-daily`
- `schedule`: `0 3 * * *` (executa às 03:00 todos os dias)
- `active`: `true`

---

## 🧪 **PASSO 5: TESTAR A FUNÇÃO**

### **5.1: Testar Edge Function Manualmente**

1. No Dashboard, vá em **Edge Functions** → **delete-pending-orders**
2. Clique em **Invoke**
3. Body: `{}`
4. Clique em **Invoke Function**
5. Verifique os logs e a resposta

**Resposta esperada**:
```json
{
  "success": true,
  "message": "Nenhum pedido encontrado para deleção" ou "Pedidos deletados com sucesso",
  "deleted_count": 0,
  "cutoff_date": "..."
}
```

### **5.2: Testar Cron Job Manualmente**

Execute no SQL Editor:

```sql
SELECT cron.run_job('delete-pending-orders-daily');
```

Verifique os logs da Edge Function para confirmar que foi executada.

### **5.3: Verificar Pedidos que Seriam Deletados**

Antes de ativar o cron, verifique quantos pedidos seriam deletados:

```sql
SELECT 
  COUNT(*) as total_pending_old,
  SUM(total_amount) as total_amount,
  MIN(created_at) as oldest_order,
  MAX(created_at) as newest_order
FROM orders
WHERE status = 'PENDING_PAYMENT'
  AND created_at < NOW() - INTERVAL '2 days';
```

---

## 📊 **PASSO 6: MONITORAMENTO**

### **6.1: Verificar Execuções do Cron**

```sql
SELECT 
  jobid,
  jobname,
  start_time,
  end_time,
  status,
  return_message
FROM cron.job_run_details
WHERE jobname = 'delete-pending-orders-daily'
ORDER BY start_time DESC
LIMIT 10;
```

### **6.2: Verificar Logs da Edge Function**

1. No Dashboard, vá em **Edge Functions** → **delete-pending-orders**
2. Clique em **Logs**
3. Verifique as execuções e possíveis erros

### **6.3: Monitorar Pedidos PENDING_PAYMENT**

```sql
-- Ver estatísticas de pedidos pendentes
SELECT 
  COUNT(*) as total_pending,
  COUNT(*) FILTER (WHERE created_at < NOW() - INTERVAL '2 days') as pending_old_enough_to_delete,
  MIN(created_at) as oldest_order,
  MAX(created_at) as newest_order
FROM orders
WHERE status = 'PENDING_PAYMENT';
```

---

## ⚠️ **TROUBLESHOOTING**

### **Problema: Cron Job não executa**

**Solução**:
1. Verifique se `pg_cron` está habilitado:
   ```sql
   SELECT * FROM pg_extension WHERE extname = 'pg_cron';
   ```
2. Verifique se a extensão `http` está habilitada:
   ```sql
   SELECT * FROM pg_extension WHERE extname = 'http';
   ```
3. Verifique se o job está ativo:
   ```sql
   SELECT active FROM cron.job WHERE jobname = 'delete-pending-orders-daily';
   ```

### **Problema: Edge Function retorna erro 500**

**Solução**:
1. Verifique os logs da Edge Function
2. Confirme que `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estão configuradas
3. Verifique se a tabela `orders` existe e tem as colunas corretas

### **Problema: Pedidos não estão sendo deletados**

**Solução**:
1. Verifique se os pedidos realmente têm `status = 'PENDING_PAYMENT'`
2. Verifique se os pedidos foram criados há mais de 2 dias
3. Execute a função manualmente e verifique os logs
4. Verifique se há constraints ou triggers impedindo a deleção

### **Problema: Erro de permissão ao deletar**

**Solução**:
1. Confirme que está usando a **Service Role Key** (não a anon key)
2. Verifique as políticas RLS da tabela `orders`
3. A Service Role Key deve ter permissão para deletar

---

## 🔒 **SEGURANÇA**

### **Boas Práticas**:

1. ✅ **Nunca exponha a Service Role Key** no frontend
2. ✅ **Mantenha a Service Role Key segura** (não commite no Git)
3. ✅ **Monitore regularmente** as execuções do cron
4. ✅ **Revise os logs** periodicamente
5. ✅ **Teste em ambiente de desenvolvimento** antes de produção

### **Backup (Opcional)**:

Se quiser manter um histórico dos pedidos deletados, você pode:

1. Criar uma tabela `deleted_orders_archive`
2. Modificar a Edge Function para fazer backup antes de deletar
3. Ou usar um trigger no banco de dados

---

## 📝 **CHECKLIST DE DEPLOY**

- [ ] Credenciais do Supabase obtidas
- [ ] Edge Function `delete-pending-orders` criada e deployada
- [ ] Variáveis de ambiente configuradas
- [ ] Script SQL atualizado com Project Reference e Service Role Key
- [ ] Cron job criado e ativo
- [ ] Edge Function testada manualmente
- [ ] Cron job testado manualmente
- [ ] Monitoramento configurado
- [ ] Logs verificados

---

## 🎯 **PRÓXIMOS PASSOS**

Após o deploy bem-sucedido:

1. **Monitorar por alguns dias** para garantir que está funcionando corretamente
2. **Ajustar horário do cron** se necessário (atualmente 03:00)
3. **Considerar notificações** para usuários antes de deletar (opcional)
4. **Documentar** para a equipe

---

**Documento criado em**: 2025-01-XX  
**Status**: ✅ Pronto para Deploy  
**Última atualização**: 2025-01-XX

