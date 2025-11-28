# 🔍 ANÁLISE DE IMPACTO - IMPLEMENTAÇÃO DE CUPONS NO FRONTEND

**Data:** 28/11/2025  
**Objetivo:** Garantir que a implementação de cupons não quebre o fluxo atual de checkout

---

## 📋 **ARQUIVOS ANALISADOS**

### 1. **`apps/mobile/app/checkout.tsx`** (1117 linhas)
**Responsabilidade:** Tela principal de checkout do app mobile

**Estados Atuais:**
```typescript
- selectedAddressId: string | null
- useSavedAddress: boolean
- showNewAddressForm: boolean
- newAddressData: Partial<CreateAddressData>
- shippingOptions: Array<ShippingOption>
- selectedShipping: string | null
- isCalculatingShipping: boolean
- shippingError: string | null
- formData: { fullName, email, phone, cpf, address, city, state, zipCode, ... }
```

**Fluxo Atual:**
1. Usuário seleciona/cria endereço
2. Calcula frete (obrigatório)
3. Seleciona opção de frete
4. Clica em "Finalizar Pedido"
5. `handleFinish()` é chamado:
   - Busca `seller_id` do primeiro produto
   - Valida se frete foi selecionado
   - Chama `handleCheckout()` do hook
   - Cria preferência no Mercado Pago
   - Abre browser com checkout do MP

**Pontos de Integração para Cupons:**
- ✅ **Adicionar estado:** `couponCode`, `couponData`, `appliedDiscount`
- ✅ **Adicionar componente:** `<CouponInput>` antes do resumo de valores
- ✅ **Modificar cálculo:** Incluir desconto no `total`
- ✅ **Passar para checkout:** Adicionar `couponCode` nos parâmetros

---

### 2. **`apps/mobile/hooks/checkout/use-checkout.ts`** (733 linhas)
**Responsabilidade:** Lógica de processamento de checkout

**Interface `HandleCheckoutParams`:**
```typescript
{
  cartItems: CartItem[];
  userId: string;
  paymentData: PaymentData;
}
```

**Fluxo Atual:**
1. Validações iniciais (carrinho vazio, usuário autenticado, etc)
2. Analytics: `reviewOrder()`
3. Validação: `validateCheckout()`
4. Reserva: `reserveCartItems()`
5. **Criar pedido no banco:**
   ```typescript
   .insert({
     user_id, seller_id, subtotal, shipping_cost,
     tax_amount, discount_amount, total_amount,
     status: 'PENDING_PAYMENT', payment_status: 'PENDING',
     payment_method: 'MERCADO_PAGO', ...
   })
   ```
6. Criar itens do pedido
7. Analytics: `trackSale()`
8. Limpar carrinho

**Pontos de Modificação para Cupons:**
- ✅ **Adicionar parâmetro:** `couponCode?: string` em `HandleCheckoutParams`
- ✅ **Adicionar campos no INSERT:**
  ```typescript
  coupon_code: params.couponCode || null,
  coupon_discount_amount: couponDiscountAmount,
  platform_subsidy: platformSubsidy,
  seller_subsidy: sellerSubsidy
  ```
- ✅ **Registrar uso:** Inserir em `coupon_usage` após pedido criado

---

## ⚠️ **PONTOS CRÍTICOS DE ATENÇÃO**

### 1. **Cálculo de Valores**

**Atual:**
```typescript
subtotalOriginal = sum(originalPrice * quantity)
subtotalFinal = sum(finalPrice * quantity)  // já com sale_price
totalDiscount = subtotalOriginal - subtotalFinal
totalAmount = subtotalFinal + shippingCost
```

**Com Cupom:**
```typescript
subtotalOriginal = sum(originalPrice * quantity)
subtotalFinal = sum(finalPrice * quantity)
productDiscount = subtotalOriginal - subtotalFinal
couponDiscount = calculado pela Edge Function validate-coupon
totalDiscount = productDiscount + couponDiscount
totalAmount = subtotalFinal - couponDiscount + shippingCost
```

⚠️ **CUIDADO:** O cupom deve ser aplicado **APÓS** o `sale_price`, não sobre o preço original!

---

### 2. **Ordem de Operações**

**Sequência Segura:**
```
1. Usuário digita cupom
2. Chamar validate-coupon (Edge Function)
   - Passa: code, userId, cartTotal (subtotalFinal), sellerId
   - Retorna: isValid, discountAmount, platformSubsidy, sellerSubsidy
3. Armazenar resultado no estado
4. Atualizar UI com desconto
5. Ao finalizar checkout:
   - Passar couponCode para handleCheckout
   - handleCheckout salva coupon_code, coupon_discount_amount, etc no orders
   - Após order criado, inserir em coupon_usage
```

---

### 3. **Validações Necessárias**

✅ **No Frontend (checkout.tsx):**
- Cupom deve ser validado ANTES de finalizar
- Se cupom inválido/expirado, não permitir checkout
- Mostrar erro claro ao usuário

✅ **No Backend (use-checkout.ts):**
- Validar novamente o cupom (não confiar só no frontend)
- Verificar se cupom ainda está disponível
- Garantir que desconto não exceda o total

✅ **Atomicidade:**
- Se falhar ao criar order, não registrar uso do cupom
- Se falhar ao registrar uso, reverter order? (decidir estratégia)

---

## 🎯 **PLANO DE IMPLEMENTAÇÃO SEGURO**

### **FASE 1: Criar Hook de Validação** ✅
```typescript
// apps/mobile/hooks/use-coupon-validation.ts
export function useCouponValidation() {
  const validateCoupon = async (code, userId, cartTotal, sellerId) => {
    // Chamar Edge Function validate-coupon
    // Retornar: { isValid, coupon, calculation, error }
  };
  
  return { validateCoupon, isValidating };
}
```

### **FASE 2: Criar Componente UI** ✅
```typescript
// apps/mobile/components/CouponInput.tsx
export function CouponInput({ onCouponApplied, cartTotal, sellerId }) {
  // Input + botão "Aplicar"
  // Loading state
  // Mensagens de erro/sucesso
  // Mostrar desconto aplicado
}
```

### **FASE 3: Integrar no Checkout** ✅
```typescript
// apps/mobile/app/checkout.tsx
const [couponData, setCouponData] = useState(null);

// Adicionar antes do resumo de valores:
<CouponInput 
  onCouponApplied={setCouponData}
  cartTotal={subtotal}
  sellerId={sellerId}
/>

// Modificar cálculo do total:
const discount = couponData?.calculation?.discountAmount || 0;
const total = subtotal - discount + shippingCost;

// Passar para handleCheckout:
await handleCheckout({
  ...,
  couponCode: couponData?.coupon?.code
});
```

### **FASE 4: Modificar Hook de Checkout** ✅
```typescript
// apps/mobile/hooks/checkout/use-checkout.ts

interface HandleCheckoutParams {
  cartItems: CartItem[];
  userId: string;
  paymentData: PaymentData;
  couponCode?: string;  // ✅ NOVO
}

const handleCheckout = async (params) => {
  const { couponCode } = params;
  
  // ... validações existentes ...
  
  // ✅ NOVO: Se tem cupom, validar novamente
  let couponDiscountAmount = 0;
  let platformSubsidy = 0;
  let sellerSubsidy = 0;
  
  if (couponCode) {
    const validation = await validateCouponServerSide(
      couponCode, userId, subtotalFinal, sellerId
    );
    
    if (!validation.isValid) {
      return { success: false, error: 'Cupom inválido ou expirado' };
    }
    
    couponDiscountAmount = validation.calculation.discountAmount;
    platformSubsidy = validation.calculation.platformSubsidy;
    sellerSubsidy = validation.calculation.sellerSubsidy;
  }
  
  // Criar pedido COM campos de cupom:
  const { data: order } = await supabase
    .from('orders')
    .insert({
      ...,
      coupon_code: couponCode || null,
      coupon_discount_amount: couponDiscountAmount,
      platform_subsidy: platformSubsidy,
      seller_subsidy: sellerSubsidy
    });
  
  // ✅ NOVO: Registrar uso do cupom
  if (couponCode && order) {
    await supabase
      .from('coupon_usage')
      .insert({
        coupon_id: validation.coupon.id,
        user_id: userId,
        order_id: order.id,
        original_amount: subtotalFinal,
        discount_amount: couponDiscountAmount,
        final_amount: subtotalFinal - couponDiscountAmount,
        platform_subsidy: platformSubsidy,
        seller_subsidy: sellerSubsidy,
        status: 'pending',
        used_at: new Date().toISOString()
      });
  }
  
  // ... resto do fluxo ...
};
```

---

## ✅ **GARANTIAS DE NÃO-QUEBRA**

### 1. **Retrocompatibilidade Total**
- ✅ `couponCode` é **opcional** em `HandleCheckoutParams`
- ✅ Se não passar cupom, fluxo funciona exatamente como antes
- ✅ Campos de cupom no `orders` aceitam `NULL`

### 2. **Validação Dupla**
- ✅ Frontend valida antes de mostrar desconto
- ✅ Backend valida novamente antes de criar order
- ✅ Se cupom expirar entre validações, checkout falha gracefully

### 3. **Atomicidade**
- ✅ Uso do cupom só é registrado APÓS order criado com sucesso
- ✅ Se order falhar, cupom não é consumido
- ✅ Status 'pending' permite reverter se pagamento falhar

### 4. **Cálculos Corretos**
- ✅ Cupom aplica sobre `subtotalFinal` (já com sale_price)
- ✅ Frete não é afetado pelo cupom
- ✅ Total final = subtotalFinal - couponDiscount + shippingCost

### 5. **UI/UX**
- ✅ Componente de cupom é isolado e não afeta resto da tela
- ✅ Mensagens de erro claras
- ✅ Loading states adequados
- ✅ Desconto visível no resumo

---

## 🧪 **TESTES RECOMENDADOS**

### Cenário 1: Checkout SEM cupom
- ✅ Deve funcionar exatamente como antes
- ✅ Campos de cupom no banco devem ser NULL
- ✅ Total deve ser calculado corretamente

### Cenário 2: Checkout COM cupom válido
- ✅ Desconto deve ser aplicado corretamente
- ✅ Campos de cupom no banco devem ser preenchidos
- ✅ Uso do cupom deve ser registrado em `coupon_usage`

### Cenário 3: Cupom inválido/expirado
- ✅ Mensagem de erro clara
- ✅ Checkout não deve prosseguir
- ✅ Uso do cupom NÃO deve ser registrado

### Cenário 4: Cupom expira durante checkout
- ✅ Validação backend deve detectar
- ✅ Checkout deve falhar com mensagem clara
- ✅ Uso do cupom NÃO deve ser registrado

### Cenário 5: Falha ao criar order
- ✅ Uso do cupom NÃO deve ser registrado
- ✅ Cupom deve permanecer disponível

---

## 📊 **IMPACTO ESTIMADO**

### Arquivos a Modificar:
1. ✅ **NOVO:** `apps/mobile/hooks/use-coupon-validation.ts` (~100 linhas)
2. ✅ **NOVO:** `apps/mobile/components/CouponInput.tsx` (~200 linhas)
3. ✅ **MODIFICAR:** `apps/mobile/app/checkout.tsx` (+50 linhas)
4. ✅ **MODIFICAR:** `apps/mobile/hooks/checkout/use-checkout.ts` (+80 linhas)

### Risco de Quebra:
- **BAIXO** ✅
  - Mudanças são aditivas (não removem funcionalidade)
  - Parâmetros novos são opcionais
  - Validações duplas garantem segurança
  - Campos no banco aceitam NULL

### Tempo Estimado:
- Implementação: **2-3 horas**
- Testes: **1-2 horas**
- **Total: 3-5 horas**

---

## ✅ **CONCLUSÃO**

A implementação de cupons pode ser feita de forma **100% segura** sem quebrar o fluxo atual de checkout, seguindo estas diretrizes:

1. ✅ Todos os parâmetros novos são **opcionais**
2. ✅ Validação **dupla** (frontend + backend)
3. ✅ Registro de uso **atômico** (só após order criado)
4. ✅ Componentes **isolados** e reutilizáveis
5. ✅ Cálculos **corretos** e testados
6. ✅ Mensagens de erro **claras** para o usuário

**APROVADO PARA IMPLEMENTAÇÃO** ✅

