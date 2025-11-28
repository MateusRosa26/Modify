# 🧪 COMANDOS PARA TESTAR CUPONS

**Data:** 28/11/2025  
**Usuário de Teste:** user@modify.com

---

## 📋 **INFORMAÇÕES DO USUÁRIO**

```
USER_ID: bb08cba5-910b-43a1-bf83-3ceaa21d2211
EMAIL: user@modify.com
USER_TYPE: CLIENT
CPF: 852.723.670-22
PEDIDOS CONFIRMADOS: 9 (não pode usar BEMVINDO10)

SELLER_ID: 006c918b-31c2-4fe4-9a43-f605cbe8a6b8
SELLER_EMAIL: seller@modify.com
SELLER_BRAND: Modify Upcycle Studio
SELLER_FEE: 10% (Plano Premium)
```

⚠️ **IMPORTANTE:** O usuário `user@modify.com` já tem 9 pedidos confirmados, então **NÃO pode usar o cupom BEMVINDO10** (que é só para primeiro pedido). Use o **PROMO10** ou **VIP10** para testes!

---

## 🔑 **ANTES DE COMEÇAR**

### **1. Obter Token JWT**

Você precisa fazer login no app e pegar o token. No código do app:

```typescript
const { data: { session } } = await supabase.auth.getSession();
console.log('TOKEN:', session?.access_token);
```

Ou via Supabase Dashboard → Authentication → Users → user@modify.com → Generate Access Token

---

## 🧪 **TESTE 1: VALIDAR CUPOM PROMO10** ✅

**Este cupom funciona para qualquer pedido (não precisa ser o primeiro)**

```bash
curl -X POST \
  https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/validate-coupon \
  -H "Authorization: Bearer SEU_TOKEN_JWT_AQUI" \
  -H "Content-Type: application/json" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjE4NTk3NTcsImV4cCI6MjAzNzQzNTc1N30.VYl0lx9HZYqJGvEYqLqR3P0uqvzJCqZqPHwqYQKLqzU" \
  -d '{
    "code": "PROMO10",
    "userId": "bb08cba5-910b-43a1-bf83-3ceaa21d2211",
    "cartTotal": 100.00,
    "sellerId": "006c918b-31c2-4fe4-9a43-f605cbe8a6b8"
  }'
```

### **Resultado Esperado:**

```json
{
  "isValid": true,
  "coupon": {
    "id": "6a51224d-5afe-49f2-a35d-ddeeee3e0234",
    "code": "PROMO10",
    "description": "Promoção: 10% de desconto (apenas 1000 usos!)",
    "discount_type": "percentage",
    "discount_value": 10.00,
    "subsidy_type": "platform"
  },
  "calculation": {
    "cartTotal": 100.00,
    "discountAmount": 10.00,
    "finalAmount": 90.00,
    "originalFee": 10.00,
    "adjustedFee": 0.00,
    "platformSubsidy": 10.00,
    "sellerSubsidy": 0.00
  }
}
```

---

## 🧪 **TESTE 2: VALIDAR CUPOM BEMVINDO10** ❌

**Este cupom NÃO vai funcionar porque user@modify.com já tem pedidos**

```bash
curl -X POST \
  https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/validate-coupon \
  -H "Authorization: Bearer SEU_TOKEN_JWT_AQUI" \
  -H "Content-Type: application/json" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjE4NTk3NTcsImV4cCI6MjAzNzQzNTc1N30.VYl0lx9HZYqJGvEYqLqR3P0uqvzJCqZqPHwqYQKLqzU" \
  -d '{
    "code": "BEMVINDO10",
    "userId": "bb08cba5-910b-43a1-bf83-3ceaa21d2211",
    "cartTotal": 100.00,
    "sellerId": "0e1aee9e-e291-4c50-b822-82bdd4613f9a"
  }'
```

### **Resultado Esperado:**

```json
{
  "isValid": false,
  "error": "Este cupom é válido apenas para o primeiro pedido"
}
```

---

## 🧪 **TESTE 3: VALIDAR CUPOM INVÁLIDO**

```bash
curl -X POST \
  https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/validate-coupon \
  -H "Authorization: Bearer SEU_TOKEN_JWT_AQUI" \
  -H "Content-Type: application/json" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjE4NTk3NTcsImV4cCI6MjAzNzQzNTc1N30.VYl0lx9HZYqJGvEYqLqR3P0uqvzJCqZqPHwqYQKLqzU" \
  -d '{
    "code": "CUPOMINVALIDO",
    "userId": "bb08cba5-910b-43a1-bf83-3ceaa21d2211",
    "cartTotal": 100.00,
    "sellerId": "0e1aee9e-e291-4c50-b822-82bdd4613f9a"
  }'
```

### **Resultado Esperado:**

```json
{
  "isValid": false,
  "error": "Cupom não encontrado ou inativo"
}
```

---

## 🧪 **TESTE 4: CRIAR PEDIDO COM CUPOM**

### **Passo 1: Criar pedido no banco**

Execute no Supabase Dashboard → SQL Editor:

```sql
INSERT INTO orders (
  user_id,
  seller_id,
  total_amount,
  coupon_code,
  coupon_discount_amount,
  platform_subsidy,
  seller_subsidy,
  status
) VALUES (
  'bb08cba5-910b-43a1-bf83-3ceaa21d2211',
  '0e1aee9e-e291-4c50-b822-82bdd4613f9a',
  100.00,
  'PROMO10',
  10.00,
  10.00,
  0.00,
  'PENDING_PAYMENT'
) RETURNING id;
```

**Anote o `id` retornado!** (Exemplo: `12345678-1234-1234-1234-123456789abc`)

### **Passo 2: Chamar mp-create-preference**

```bash
curl -X POST \
  https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/mp-create-preference \
  -H "Authorization: Bearer SEU_TOKEN_JWT_AQUI" \
  -H "Content-Type: application/json" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjE4NTk3NTcsImV4cCI6MjAzNzQzNTc1N30.VYl0lx9HZYqJGvEYqLqR3P0uqvzJCqZqPHwqYQKLqzU" \
  -d '{
    "order_id": "COLE_O_ID_DO_PASSO_1_AQUI",
    "items": [
      {
        "title": "Produto Teste Cupom",
        "description": "Teste de cupom PROMO10",
        "quantity": 1,
        "unit_price": 100.00
      }
    ],
    "redirect_uri": "modify://checkout/"
  }'
```

### **Resultado Esperado (COM CUPOM):**

```json
{
  "success": true,
  "preference_id": "2919257415-abc123...",
  "init_point": "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=...",
  "sandbox_init_point": "https://sandbox.mercadopago.com.br/checkout/v1/redirect?pref_id=...",
  "total_amount": 100.00,
  "marketplace_fee": 0.00,
  "order_id": "...",
  "coupon_applied": true,
  "coupon_discount": 10.00,
  "final_amount": 90.00
}
```

**✅ Verificar:**
- `marketplace_fee` = **0.00** (empresa subsidiou tudo)
- `coupon_applied` = **true**
- `coupon_discount` = **10.00**
- `final_amount` = **90.00**

---

## 🧪 **TESTE 5: CRIAR PEDIDO SEM CUPOM (Compatibilidade)**

### **Passo 1: Criar pedido SEM cupom**

```sql
INSERT INTO orders (
  user_id,
  seller_id,
  total_amount,
  status
) VALUES (
  'bb08cba5-910b-43a1-bf83-3ceaa21d2211',
  '0e1aee9e-e291-4c50-b822-82bdd4613f9a',
  100.00,
  'PENDING_PAYMENT'
) RETURNING id;
```

### **Passo 2: Chamar mp-create-preference**

```bash
curl -X POST \
  https://ubbihsxoyvkprmtaqile.supabase.co/functions/v1/mp-create-preference \
  -H "Authorization: Bearer SEU_TOKEN_JWT_AQUI" \
  -H "Content-Type: application/json" \
  -H "apikey: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjE4NTk3NTcsImV4cCI6MjAzNzQzNTc1N30.VYl0lx9HZYqJGvEYqLqR3P0uqvzJCqZqPHwqYQKLqzU" \
  -d '{
    "order_id": "COLE_O_ID_DO_PASSO_1_AQUI",
    "items": [
      {
        "title": "Produto Teste Sem Cupom",
        "description": "Teste sem cupom",
        "quantity": 1,
        "unit_price": 100.00
      }
    ],
    "redirect_uri": "modify://checkout/"
  }'
```

### **Resultado Esperado (SEM CUPOM):**

```json
{
  "success": true,
  "preference_id": "2919257415-xyz789...",
  "init_point": "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=...",
  "total_amount": 100.00,
  "marketplace_fee": 10.00,
  "order_id": "...",
  "coupon_applied": false,
  "coupon_discount": 0.00,
  "final_amount": 100.00
}
```

**✅ Verificar:**
- `marketplace_fee` = **10.00** (normal, sem desconto)
- `coupon_applied` = **false**
- `coupon_discount` = **0.00**
- `final_amount` = **100.00**

---

## 📊 **CHECKLIST DE TESTES**

```
[ ] Teste 1: Validar PROMO10 (deve funcionar) ✅
[ ] Teste 2: Validar BEMVINDO10 (deve falhar - não é primeiro pedido) ❌
[ ] Teste 3: Validar cupom inválido (deve falhar) ❌
[ ] Teste 4: Criar pedido COM cupom PROMO10 ✅
[ ] Teste 5: Criar pedido SEM cupom (compatibilidade) ✅
```

---

## 🔍 **COMO VER OS LOGS**

Acesse: https://supabase.com/dashboard/project/ubbihsxoyvkprmtaqile/logs/edge-functions

Procure por:
- **validate-coupon** - Ver validações de cupom
- **mp-create-preference** - Ver criação de preferências

Logs importantes:
- `Order coupon data:` - Dados do cupom no pedido
- `Fee calculation:` - Cálculo do fee ajustado
- `Coupon applied - transaction_amount set to:` - Valor final com cupom

---

## 🚨 **ERROS COMUNS**

| Erro | Causa | Solução |
|------|-------|---------|
| `Unauthorized` | Token JWT inválido/expirado | Gerar novo token no app |
| `Order not found` | order_id não existe | Verificar se executou o INSERT |
| `Seller not connected to Mercado Pago` | Vendedor sem MP | Verificar se vendedor tem credenciais |
| `Este cupom é válido apenas para o primeiro pedido` | Usuário já tem pedidos | Usar PROMO10 ou VIP10 |

---

## 💡 **DICA: CRIAR USUÁRIO NOVO PARA TESTAR BEMVINDO10**

Se quiser testar o cupom de primeiro pedido, crie um usuário novo:

1. Registrar novo usuário no app
2. Anotar o `user_id`
3. Usar esse `user_id` nos testes com BEMVINDO10

---

## 📝 **RESUMO**

**Usuário:** user@modify.com  
**User ID:** `bb08cba5-910b-43a1-bf83-3ceaa21d2211`  
**Seller ID:** `0e1aee9e-e291-4c50-b822-82bdd4613f9a`

**Cupons para testar:**
- ✅ **PROMO10** - Funciona para qualquer pedido
- ❌ **BEMVINDO10** - NÃO funciona (usuário já tem pedidos)
- ✅ **VIP10** - Funciona para qualquer pedido

**Próximo passo:** Obter o token JWT e executar os testes!

---

**📅 Data:** 28/11/2025  
**🔄 Versão:** 1.0  
**✅ Status:** PRONTO PARA TESTAR

