# 🎟️ SISTEMA DE CUPONS SUBSIDIADOS PELA EMPRESA - MODIFY

## 📋 **ANÁLISE COMPLETA E PLANO DE IMPLEMENTAÇÃO**

**Data:** 27/11/2025  
**Status:** 🔍 Análise Técnica Completa  
**Prioridade:** 🔥 Alta

---

## 🎯 **OBJETIVO**

Implementar um sistema de cupons de desconto onde **o desconto é subsidiado pela empresa**, reduzindo a comissão (take rate) da plataforma sem afetar o valor recebido pelo vendedor.

### **Exemplo Prático:**

**Sem cupom:**
- Produto: R$ 100,00
- Vendedor recebe: R$ 90,00 (90%)
- Empresa recebe: R$ 10,00 (10% - plano PRO)

**Com cupom de 10% subsidiado:**
- Produto: R$ 100,00 → Cliente paga R$ 90,00
- Vendedor recebe: R$ 90,00 (mantém os mesmos R$ 90)
- Empresa recebe: R$ 0,00 (absorve todo o desconto)

---

## 🏗️ **ARQUITETURA ATUAL DO SISTEMA**

### **1. Planos de Assinatura e Take Rates**

Conforme dados do banco de dados (`subscription_plans`):

| Plano | Take Rate | Preço Mensal | Preço Anual |
|-------|-----------|--------------|-------------|
| **FREE** | 15% | R$ 0,00 | R$ 0,00 |
| **PLUS** | 12% | R$ 49,90 | R$ 508,98 |
| **PRO** | 10% | R$ 149,90 | R$ 1.528,98 |

### **2. Fluxo de Pagamento Atual**

#### **Edge Function: `mp-create-preference`**

**Localização:** Supabase Edge Functions  
**Arquivo:** Analisado via MCP

**Fluxo atual:**

```typescript
// 1. Busca seller_id do pedido
const { data: orderData } = await supabase
  .from('orders')
  .select('seller_id')
  .eq('id', order_id)
  .single();

// 2. Busca credenciais descriptografadas do MP
const { data: credentials } = await supabaseAdmin
  .rpc('get_decrypted_mp_credentials', {
    p_seller_id: seller_id,
    p_key: encKey
  });

// 3. Busca fee_percent do seller (take rate)
const { data: feePercentData } = await supabaseAdmin
  .rpc('get_seller_fee_percent', {
    seller_id_param: seller_id
  });

const marketplaceFeePercentage = Number(feePercentData);

// 4. Calcula total e marketplace_fee
const totalAmount = items.reduce(
  (sum, item) => sum + (item.unit_price * item.quantity), 
  0
);

const marketplaceFee = Number(
  (totalAmount * (marketplaceFeePercentage / 100)).toFixed(2)
);

// 5. Cria preferência no MP com split
const mpPayload = {
  items: mpItems,
  external_reference: order_id,
  marketplace: Deno.env.get('MP_APP_ID'),
  marketplace_fee: marketplaceFee, // 🔴 AQUI É ONDE O SPLIT ACONTECE
  back_urls: { ... },
  notification_url: `${supabaseUrl}/functions/v1/mp-webhook-2-0`,
  // ...
};
```

### **3. Tabelas Relevantes no Banco de Dados**

#### **`orders`**
```sql
-- Campos relacionados ao pagamento
mp_preference_id VARCHAR
mp_payment_id VARCHAR
mp_external_reference VARCHAR
mp_init_point TEXT
mp_marketplace_fee NUMERIC(10,2) DEFAULT 0
mp_merchant_order_id VARCHAR
total_amount NUMERIC
discount_amount NUMERIC DEFAULT 0
```

#### **`seller_payment_credentials`**
```sql
-- Credenciais do MP do vendedor
seller_id UUID
mp_user_id VARCHAR
mp_access_token TEXT (criptografado)
mp_refresh_token TEXT (criptografado)
marketplace_fee_percent NUMERIC(5,2) DEFAULT 10.00
status VARCHAR (active, expired, revoked, error)
```

#### **`subscription_plans`**
```sql
-- Planos com take rates
name VARCHAR
slug VARCHAR
fee_percent NUMERIC(5,2) -- 15%, 12%, 10%
```

---

## 🔍 **ANÁLISE TÉCNICA: COMO IMPLEMENTAR CUPONS SUBSIDIADOS**

### **Opção 1: Ajuste Dinâmico do `marketplace_fee` (RECOMENDADO ✅)**

**Como funciona:**

O Mercado Pago permite definir o `marketplace_fee` dinamicamente na criação da preferência. Podemos calcular o fee considerando o cupom aplicado.

**Vantagens:**
- ✅ Não requer alterações no dashboard do MP
- ✅ Funciona via API (já implementada)
- ✅ Controle total pela aplicação
- ✅ Auditável e rastreável

**Desvantagens:**
- ⚠️ Requer lógica de cálculo precisa
- ⚠️ Necessita validação de cupons antes do checkout

**Implementação:**

```typescript
// Exemplo de cálculo com cupom de 10%

// SEM CUPOM:
totalAmount = 100.00
marketplaceFeePercentage = 10 // PRO plan
marketplaceFee = 100 * 0.10 = 10.00
vendedorRecebe = 100 - 10 = 90.00

// COM CUPOM DE 10% SUBSIDIADO:
totalAmount = 100.00
discountAmount = 10.00 (10%)
finalAmount = 90.00 (cliente paga)
marketplaceFee = 0.00 // 🔴 EMPRESA ABSORVE O DESCONTO
vendedorRecebe = 90.00 (mantém os mesmos 90 reais)

// Fórmula:
// marketplaceFee = max(0, (totalAmount * feePercent) - discountAmount)
```

### **Opção 2: Cupons Nativos do Mercado Pago (NÃO RECOMENDADO ❌)**

**Como funciona:**

O MP oferece sistema de cupons nativos via `coupons` na API.

**Problemas:**
- ❌ O desconto é aplicado no valor total, afetando o vendedor
- ❌ Não permite controlar quem absorve o desconto
- ❌ Não atende ao requisito de subsídio pela empresa

---

## 💡 **SOLUÇÃO PROPOSTA: SISTEMA DE CUPONS SUBSIDIADOS**

### **Arquitetura da Solução**

```
┌─────────────────────────────────────────────────────────────┐
│                    FLUXO DO CUPOM                           │
└─────────────────────────────────────────────────────────────┘

1. CLIENTE APLICA CUPOM NO CARRINHO
   ↓
2. VALIDAÇÃO DO CUPOM (validade, uso, limites)
   ↓
3. CÁLCULO DO DESCONTO
   - Valor original: R$ 100
   - Desconto: 10% = R$ 10
   - Valor final: R$ 90
   ↓
4. CRIAÇÃO DO PEDIDO
   - total_amount: R$ 100 (valor original)
   - discount_amount: R$ 10
   - coupon_code: "BEMVINDO10"
   ↓
5. CRIAÇÃO DA PREFERÊNCIA MP (mp-create-preference)
   - items.unit_price: R$ 100 (mantém preço original)
   - marketplace_fee: R$ 0 (empresa absorve)
   - Cliente paga: R$ 90
   - Vendedor recebe: R$ 90
   ↓
6. PAGAMENTO CONFIRMADO (mp-webhook-2-0)
   - Atualiza status do pedido
   - Registra uso do cupom
```

### **Estrutura de Dados**

#### **Nova Tabela: `coupons`**

```sql
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  
  -- Tipo de desconto
  discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount')),
  discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
  
  -- Quem subsidia o desconto
  subsidy_type VARCHAR(20) NOT NULL DEFAULT 'platform' CHECK (subsidy_type IN ('platform', 'seller', 'shared')),
  
  -- Limites de uso
  max_uses INTEGER, -- NULL = ilimitado
  max_uses_per_user INTEGER DEFAULT 1,
  current_uses INTEGER DEFAULT 0,
  
  -- Restrições
  min_purchase_amount NUMERIC(10,2) DEFAULT 0,
  max_discount_amount NUMERIC(10,2), -- Limite máximo de desconto
  
  -- Aplicabilidade
  applicable_to VARCHAR(20) DEFAULT 'all' CHECK (applicable_to IN ('all', 'specific_sellers', 'specific_products', 'specific_categories')),
  applicable_ids JSONB DEFAULT '[]', -- IDs de sellers/produtos/categorias
  
  -- Restrições de plano
  applicable_plans JSONB DEFAULT '["FREE", "PLUS", "PRO"]', -- Quais planos podem usar
  
  -- Validade
  valid_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Auditoria
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_coupons_code ON coupons(code) WHERE is_active = true;
CREATE INDEX idx_coupons_valid ON coupons(valid_from, valid_until) WHERE is_active = true;
```

#### **Nova Tabela: `coupon_usage`**

```sql
CREATE TABLE coupon_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  order_id UUID NOT NULL REFERENCES orders(id),
  
  -- Valores
  original_amount NUMERIC(10,2) NOT NULL,
  discount_amount NUMERIC(10,2) NOT NULL,
  final_amount NUMERIC(10,2) NOT NULL,
  
  -- Subsídio
  platform_subsidy NUMERIC(10,2) DEFAULT 0, -- Quanto a plataforma subsidiou
  seller_subsidy NUMERIC(10,2) DEFAULT 0,   -- Quanto o vendedor subsidiou
  
  -- Auditoria
  used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  CONSTRAINT unique_order_coupon UNIQUE(order_id)
);

-- Índices
CREATE INDEX idx_coupon_usage_coupon ON coupon_usage(coupon_id);
CREATE INDEX idx_coupon_usage_user ON coupon_usage(user_id);
CREATE INDEX idx_coupon_usage_order ON coupon_usage(order_id);
```

#### **Alterações na Tabela `orders`**

```sql
-- Adicionar campos para cupons
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(50),
ADD COLUMN IF NOT EXISTS coupon_discount_amount NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS platform_subsidy NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS seller_subsidy NUMERIC(10,2) DEFAULT 0;

-- Índice
CREATE INDEX idx_orders_coupon ON orders(coupon_code) WHERE coupon_code IS NOT NULL;
```

---

## 🛠️ **IMPLEMENTAÇÃO TÉCNICA**

### **1. Hook de Validação de Cupom**

**Arquivo:** `apps/mobile/hooks/use-coupon-validation.ts`

```typescript
import { supabase } from '@/lib/supabase';
import { useState } from 'react';

interface CouponValidationResult {
  isValid: boolean;
  coupon?: {
    id: string;
    code: string;
    discount_type: 'percentage' | 'fixed_amount';
    discount_value: number;
    subsidy_type: 'platform' | 'seller' | 'shared';
    max_discount_amount?: number;
  };
  error?: string;
  discountAmount?: number;
  finalAmount?: number;
}

export function useCouponValidation() {
  const [isValidating, setIsValidating] = useState(false);

  const validateCoupon = async (
    code: string,
    cartTotal: number,
    userId: string,
    sellerId?: string
  ): Promise<CouponValidationResult> => {
    try {
      setIsValidating(true);

      // Chamar Edge Function para validação
      const { data, error } = await supabase.functions.invoke('validate-coupon', {
        body: {
          code,
          cart_total: cartTotal,
          user_id: userId,
          seller_id: sellerId
        }
      });

      if (error) {
        return {
          isValid: false,
          error: error.message || 'Erro ao validar cupom'
        };
      }

      return data;
    } catch (err) {
      console.error('Erro na validação do cupom:', err);
      return {
        isValid: false,
        error: 'Erro ao validar cupom'
      };
    } finally {
      setIsValidating(false);
    }
  };

  return {
    validateCoupon,
    isValidating
  };
}
```

### **2. Edge Function: `validate-coupon`**

**Arquivo:** `supabase/functions/validate-coupon/index.ts`

```typescript
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  try {
    // 1. Autenticação
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 2. Processar request
    const { code, cart_total, user_id, seller_id } = await req.json();

    if (!code || !cart_total || !user_id) {
      return new Response(JSON.stringify({
        isValid: false,
        error: 'Campos obrigatórios: code, cart_total, user_id'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 3. Buscar cupom
    const { data: coupon, error: couponError } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', code.toUpperCase())
      .eq('is_active', true)
      .single();

    if (couponError || !coupon) {
      return new Response(JSON.stringify({
        isValid: false,
        error: 'Cupom inválido ou não encontrado'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 4. Validar validade temporal
    const now = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validUntil = coupon.valid_until ? new Date(coupon.valid_until) : null;

    if (now < validFrom) {
      return new Response(JSON.stringify({
        isValid: false,
        error: 'Cupom ainda não está válido'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (validUntil && now > validUntil) {
      return new Response(JSON.stringify({
        isValid: false,
        error: 'Cupom expirado'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 5. Validar limite de usos totais
    if (coupon.max_uses && coupon.current_uses >= coupon.max_uses) {
      return new Response(JSON.stringify({
        isValid: false,
        error: 'Cupom esgotado'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 6. Validar limite de usos por usuário
    if (coupon.max_uses_per_user) {
      const { count } = await supabase
        .from('coupon_usage')
        .select('*', { count: 'exact', head: true })
        .eq('coupon_id', coupon.id)
        .eq('user_id', user_id);

      if (count && count >= coupon.max_uses_per_user) {
        return new Response(JSON.stringify({
          isValid: false,
          error: 'Você já utilizou este cupom o número máximo de vezes'
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // 7. Validar valor mínimo de compra
    if (coupon.min_purchase_amount && cart_total < coupon.min_purchase_amount) {
      return new Response(JSON.stringify({
        isValid: false,
        error: `Valor mínimo de compra: R$ ${coupon.min_purchase_amount.toFixed(2)}`
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
        });
    }

    // 8. Validar aplicabilidade (seller, produto, categoria)
    if (coupon.applicable_to !== 'all' && seller_id) {
      const applicableIds = coupon.applicable_ids || [];
      
      if (coupon.applicable_to === 'specific_sellers') {
        if (!applicableIds.includes(seller_id)) {
          return new Response(JSON.stringify({
            isValid: false,
            error: 'Cupom não aplicável a este vendedor'
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      }
      // TODO: Validar produtos e categorias
    }

    // 9. Calcular desconto
    let discountAmount = 0;
    
    if (coupon.discount_type === 'percentage') {
      discountAmount = cart_total * (coupon.discount_value / 100);
    } else {
      discountAmount = coupon.discount_value;
    }

    // Aplicar limite máximo de desconto
    if (coupon.max_discount_amount && discountAmount > coupon.max_discount_amount) {
      discountAmount = coupon.max_discount_amount;
    }

    // Garantir que desconto não seja maior que o total
    if (discountAmount > cart_total) {
      discountAmount = cart_total;
    }

    const finalAmount = cart_total - discountAmount;

    // 10. Retornar resultado
    return new Response(JSON.stringify({
      isValid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        subsidy_type: coupon.subsidy_type,
        max_discount_amount: coupon.max_discount_amount
      },
      discountAmount: Number(discountAmount.toFixed(2)),
      finalAmount: Number(finalAmount.toFixed(2))
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error in validate-coupon:', error);
    return new Response(JSON.stringify({
      isValid: false,
      error: 'Erro ao validar cupom'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
```

### **3. Modificação na Edge Function `mp-create-preference`**

**Alterações necessárias:**

```typescript
// Após buscar o order_id, verificar se tem cupom aplicado
const { data: orderData, error: orderError } = await supabase
  .from('orders')
  .select('seller_id, coupon_code, coupon_discount_amount, platform_subsidy, total_amount')
  .eq('id', order_id)
  .single();

if (orderError || !orderData) {
  return new Response(JSON.stringify({ error: 'Order not found' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' }
  });
}

const seller_id = orderData.seller_id;
const hasCoupon = !!orderData.coupon_code;
const couponDiscount = orderData.coupon_discount_amount || 0;
const platformSubsidy = orderData.platform_subsidy || 0;

// ... buscar credenciais e fee_percent ...

// Calcular marketplace_fee considerando cupom subsidiado
let marketplaceFee = 0;

if (hasCoupon && platformSubsidy > 0) {
  // Cupom subsidiado pela plataforma
  // A empresa absorve o desconto reduzindo seu take rate
  const originalFee = totalAmount * (marketplaceFeePercentage / 100);
  marketplaceFee = Math.max(0, originalFee - platformSubsidy);
  
  console.log('Cupom aplicado:', {
    totalAmount,
    couponDiscount,
    platformSubsidy,
    originalFee,
    adjustedFee: marketplaceFee
  });
} else {
  // Sem cupom ou cupom não subsidiado pela plataforma
  marketplaceFee = Number((totalAmount * (marketplaceFeePercentage / 100)).toFixed(2));
}

// O resto do código continua igual...
const mpPayload = {
  items: mpItems,
  external_reference: order_id,
  marketplace: Deno.env.get('MP_APP_ID'),
  marketplace_fee: marketplaceFee, // 🔴 FEE AJUSTADO PELO CUPOM
  // ...
};
```

### **4. Componente de Aplicação de Cupom**

**Arquivo:** `apps/mobile/components/CouponInput.tsx`

```typescript
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useCouponValidation } from '@/hooks/use-coupon-validation';

interface CouponInputProps {
  cartTotal: number;
  userId: string;
  sellerId?: string;
  onCouponApplied: (discount: number, couponCode: string, couponId: string) => void;
  onCouponRemoved: () => void;
}

export function CouponInput({ 
  cartTotal, 
  userId, 
  sellerId,
  onCouponApplied,
  onCouponRemoved 
}: CouponInputProps) {
  const [code, setCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const { validateCoupon, isValidating } = useCouponValidation();

  const handleApplyCoupon = async () => {
    if (!code.trim()) {
      setError('Digite um código de cupom');
      return;
    }

    setError(null);
    const result = await validateCoupon(code.trim(), cartTotal, userId, sellerId);

    if (result.isValid && result.coupon && result.discountAmount) {
      setAppliedCoupon(code.toUpperCase());
      onCouponApplied(result.discountAmount, code.toUpperCase(), result.coupon.id);
      setCode('');
    } else {
      setError(result.error || 'Cupom inválido');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setError(null);
    onCouponRemoved();
  };

  return (
    <View className="p-4 bg-white rounded-lg border border-gray-200">
      <Text className="text-sm font-semibold mb-2">Cupom de Desconto</Text>
      
      {appliedCoupon ? (
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Text className="text-green-600 font-medium">{appliedCoupon}</Text>
            <Text className="text-green-600 ml-2">✓ Aplicado</Text>
          </View>
          <TouchableOpacity onPress={handleRemoveCoupon}>
            <Text className="text-red-600">Remover</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View className="flex-row gap-2">
            <TextInput
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
              placeholder="Digite o código"
              value={code}
              onChangeText={setCode}
              autoCapitalize="characters"
              editable={!isValidating}
            />
            <TouchableOpacity
              className="bg-[#E6A57E] px-4 py-2 rounded-lg justify-center"
              onPress={handleApplyCoupon}
              disabled={isValidating}
            >
              {isValidating ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold">Aplicar</Text>
              )}
            </TouchableOpacity>
          </View>
          
          {error && (
            <Text className="text-red-600 text-sm mt-2">{error}</Text>
          )}
        </>
      )}
    </View>
  );
}
```

### **5. Integração no Checkout**

**Arquivo:** `apps/mobile/app/checkout.tsx` (modificações)

```typescript
// Adicionar estados para cupom
const [appliedCoupon, setAppliedCoupon] = useState<{
  code: string;
  id: string;
  discount: number;
} | null>(null);

// Calcular totais considerando cupom
const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
const discount = appliedCoupon?.discount || 0;
const total = subtotal - discount;

// Callbacks para cupom
const handleCouponApplied = (discountAmount: number, couponCode: string, couponId: string) => {
  setAppliedCoupon({
    code: couponCode,
    id: couponId,
    discount: discountAmount
  });
};

const handleCouponRemoved = () => {
  setAppliedCoupon(null);
};

// No handleFinish, incluir dados do cupom
const checkoutData = {
  // ... outros dados ...
  coupon_code: appliedCoupon?.code || null,
  coupon_discount_amount: appliedCoupon?.discount || 0,
  platform_subsidy: appliedCoupon?.discount || 0, // Todo desconto subsidiado pela plataforma
};

// Renderizar componente de cupom
<CouponInput
  cartTotal={subtotal}
  userId={user?.id}
  sellerId={items[0]?.sellerId} // Assumindo single-seller cart
  onCouponApplied={handleCouponApplied}
  onCouponRemoved={handleCouponRemoved}
/>

// Exibir desconto no resumo
{appliedCoupon && (
  <View className="flex-row justify-between py-2">
    <Text className="text-gray-600">Desconto ({appliedCoupon.code})</Text>
    <Text className="text-green-600 font-semibold">
      - R$ {appliedCoupon.discount.toFixed(2)}
    </Text>
  </View>
)}
```

### **6. Hook de Checkout Atualizado**

**Arquivo:** `apps/mobile/hooks/checkout/use-checkout.ts` (modificações)

```typescript
// Na função handleCheckout, incluir dados do cupom
const orderData = {
  user_id: user.id,
  seller_id: sellerId,
  subtotal: subtotal,
  shipping_cost: shippingCost,
  discount_amount: checkoutData.coupon_discount_amount || 0,
  total_amount: total,
  coupon_code: checkoutData.coupon_code || null,
  coupon_discount_amount: checkoutData.coupon_discount_amount || 0,
  platform_subsidy: checkoutData.platform_subsidy || 0,
  seller_subsidy: 0, // Para cupons subsidiados pela plataforma
  status: 'PENDING_PAYMENT',
  payment_method: 'MERCADO_PAGO',
  // ... outros campos ...
};

// Após criar o pedido, registrar uso do cupom
if (checkoutData.coupon_code && appliedCoupon) {
  const { error: usageError } = await supabase
    .from('coupon_usage')
    .insert({
      coupon_id: appliedCoupon.id,
      user_id: user.id,
      order_id: orderId,
      original_amount: subtotal,
      discount_amount: appliedCoupon.discount,
      final_amount: total,
      platform_subsidy: appliedCoupon.discount,
      seller_subsidy: 0
    });

  if (usageError) {
    console.error('Erro ao registrar uso do cupom:', usageError);
  }

  // Incrementar contador de usos do cupom
  const { error: updateError } = await supabase
    .rpc('increment_coupon_usage', { coupon_id: appliedCoupon.id });

  if (updateError) {
    console.error('Erro ao incrementar uso do cupom:', updateError);
  }
}
```

### **7. Função SQL para Incrementar Uso**

```sql
CREATE OR REPLACE FUNCTION increment_coupon_usage(coupon_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE coupons
  SET 
    current_uses = current_uses + 1,
    updated_at = NOW()
  WHERE id = coupon_id;
END;
$$;
```

---

## 📊 **DASHBOARD DE GERENCIAMENTO DE CUPONS**

### **Interface para Administradores**

**Arquivo:** `apps/mobile/app/admin/coupons/index.tsx`

**Funcionalidades:**
- ✅ Listar cupons ativos/inativos
- ✅ Criar novo cupom
- ✅ Editar cupom existente
- ✅ Desativar/ativar cupom
- ✅ Visualizar estatísticas de uso
- ✅ Exportar relatório de cupons

**Campos do formulário:**
- Código do cupom
- Tipo de desconto (% ou R$)
- Valor do desconto
- Quem subsidia (Plataforma, Vendedor, Compartilhado)
- Limites de uso
- Valor mínimo de compra
- Aplicabilidade (todos, sellers específicos, etc.)
- Validade (data início e fim)

---

## 🧪 **TESTES E VALIDAÇÃO**

### **Cenários de Teste**

#### **Teste 1: Cupom de 10% Subsidiado - Plano PRO**

```
Produto: R$ 100,00
Take rate PRO: 10%
Cupom: BEMVINDO10 (10% subsidiado pela plataforma)

Cálculos:
- Subtotal: R$ 100,00
- Desconto cupom: R$ 10,00 (10%)
- Total cliente paga: R$ 90,00
- Fee original: R$ 10,00 (10% de R$ 100)
- Fee ajustado: R$ 0,00 (R$ 10 - R$ 10 subsídio)
- Vendedor recebe: R$ 90,00
- Empresa recebe: R$ 0,00

✅ Vendedor mantém os mesmos R$ 90 que receberia sem cupom
✅ Cliente economiza R$ 10
✅ Empresa subsidia R$ 10
```

#### **Teste 2: Cupom de 10% Subsidiado - Plano FREE**

```
Produto: R$ 100,00
Take rate FREE: 15%
Cupom: BEMVINDO10 (10% subsidiado pela plataforma)

Cálculos:
- Subtotal: R$ 100,00
- Desconto cupom: R$ 10,00 (10%)
- Total cliente paga: R$ 90,00
- Fee original: R$ 15,00 (15% de R$ 100)
- Fee ajustado: R$ 5,00 (R$ 15 - R$ 10 subsídio)
- Vendedor recebe: R$ 85,00
- Empresa recebe: R$ 5,00

✅ Vendedor mantém os mesmos R$ 85 que receberia sem cupom
✅ Cliente economiza R$ 10
✅ Empresa subsidia R$ 10 (reduz de R$ 15 para R$ 5)
```

#### **Teste 3: Cupom de 15% Subsidiado - Plano PRO**

```
Produto: R$ 100,00
Take rate PRO: 10%
Cupom: PROMO15 (15% subsidiado pela plataforma)

Cálculos:
- Subtotal: R$ 100,00
- Desconto cupom: R$ 15,00 (15%)
- Total cliente paga: R$ 85,00
- Fee original: R$ 10,00 (10% de R$ 100)
- Fee ajustado: R$ 0,00 (max(0, R$ 10 - R$ 15))
- Vendedor recebe: R$ 85,00 ⚠️ PROBLEMA!
- Empresa recebe: R$ 0,00

❌ Vendedor perde R$ 5 (deveria receber R$ 90)
❌ Desconto maior que o take rate afeta o vendedor

SOLUÇÃO: Limitar desconto ao take rate ou ajustar lógica
```

### **Validações Necessárias**

1. **Desconto não pode ser maior que o take rate**
   - Validar no momento da criação do cupom
   - Ou ajustar marketplace_fee para nunca ser negativo

2. **Validação de uso único por usuário**
   - Verificar na tabela `coupon_usage`

3. **Validação de expiração**
   - Verificar `valid_until`

4. **Validação de limites de uso**
   - Verificar `current_uses` vs `max_uses`

---

## 🚀 **CRONOGRAMA DE IMPLEMENTAÇÃO**

### **Fase 1: Estrutura Base (1 semana)**
- [ ] Criar tabelas `coupons` e `coupon_usage`
- [ ] Criar função SQL `increment_coupon_usage`
- [ ] Adicionar campos na tabela `orders`
- [ ] Criar Edge Function `validate-coupon`

### **Fase 2: Integração com Checkout (1 semana)**
- [ ] Criar hook `useCouponValidation`
- [ ] Criar componente `CouponInput`
- [ ] Modificar `checkout.tsx` para incluir cupons
- [ ] Modificar `use-checkout.ts` para registrar uso
- [ ] Modificar `mp-create-preference` para ajustar fee

### **Fase 3: Dashboard Admin (1 semana)**
- [ ] Criar interface de listagem de cupons
- [ ] Criar formulário de criação de cupom
- [ ] Criar formulário de edição de cupom
- [ ] Implementar estatísticas de uso
- [ ] Implementar exportação de relatórios

### **Fase 4: Testes e Ajustes (1 semana)**
- [ ] Testes unitários
- [ ] Testes de integração
- [ ] Testes com Mercado Pago Sandbox
- [ ] Ajustes de UX
- [ ] Documentação

---

## 🔒 **CONSIDERAÇÕES DE SEGURANÇA**

### **Validações Críticas**

1. **Validação server-side obrigatória**
   - Nunca confiar em validações apenas no cliente
   - Todas as validações devem ser feitas na Edge Function

2. **Proteção contra uso indevido**
   - Rate limiting na validação de cupons
   - Logs de tentativas de uso
   - Bloqueio de usuários suspeitos

3. **Auditoria completa**
   - Registrar todos os usos de cupons
   - Rastrear quem criou cada cupom
   - Manter histórico de alterações

4. **Criptografia de dados sensíveis**
   - Códigos de cupom em maiúsculas
   - Validação de formato
   - Sanitização de inputs

---

## 📈 **MÉTRICAS E MONITORAMENTO**

### **KPIs Importantes**

1. **Taxa de conversão com cupom**
   - Comparar conversão com vs sem cupom

2. **Valor médio do pedido**
   - Verificar se cupons aumentam ticket médio

3. **Custo de aquisição (CAC)**
   - Calcular custo por cliente adquirido via cupom

4. **ROI de cupons**
   - Receita gerada vs subsídio investido

5. **Taxa de uso de cupons**
   - Quantos cupons criados são efetivamente usados

### **Relatórios Necessários**

1. **Relatório de uso por cupom**
   - Quantas vezes foi usado
   - Valor total subsidiado
   - Receita gerada

2. **Relatório de uso por usuário**
   - Quais usuários mais usam cupons
   - Padrões de comportamento

3. **Relatório financeiro**
   - Impacto nos take rates
   - Subsídio total por período
   - Comparação com receita gerada

---

## 💰 **ANÁLISE FINANCEIRA**

### **Impacto no Take Rate**

**Cenário 1: Cupom de 10% para todos os planos**

| Plano | Take Rate Atual | Subsídio Máximo | Take Rate Mínimo |
|-------|-----------------|-----------------|------------------|
| FREE | 15% | 10% | 5% |
| PLUS | 12% | 10% | 2% |
| PRO | 10% | 10% | 0% |

**Cenário 2: Cupom de 5% para todos os planos**

| Plano | Take Rate Atual | Subsídio Máximo | Take Rate Mínimo |
|-------|-----------------|-----------------|------------------|
| FREE | 15% | 5% | 10% |
| PLUS | 12% | 5% | 7% |
| PRO | 10% | 5% | 5% |

### **Recomendações**

1. **Limitar desconto ao take rate do plano**
   - FREE: até 15%
   - PLUS: até 12%
   - PRO: até 10%

2. **Cupons progressivos por plano**
   - FREE: 5% de desconto
   - PLUS: 7% de desconto
   - PRO: 10% de desconto
   - Incentiva upgrade de plano

3. **Cupons de primeira compra**
   - Maior desconto para aquisição
   - Limite de 1 uso por usuário

4. **Cupons sazonais**
   - Black Friday, Natal, etc.
   - Descontos maiores em períodos estratégicos

---

## 🎯 **PRÓXIMOS PASSOS**

1. **Aprovar arquitetura** proposta
2. **Criar migrações** do banco de dados
3. **Implementar Edge Function** `validate-coupon`
4. **Modificar** `mp-create-preference`
5. **Criar componentes** de UI
6. **Testar em sandbox** do Mercado Pago
7. **Deploy em produção**

---

## 📚 **REFERÊNCIAS**

### **Documentação do Mercado Pago**

- [Split de Pagamentos](https://www.mercadopago.com.br/developers/pt/docs/split-payments/introduction)
- [Checkout Pro](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro/landing)
- [Marketplace Fee](https://www.mercadopago.com.br/developers/pt/docs/split-payments/marketplace-fee)

### **Arquivos do Projeto**

- `apps/mobile/hooks/mercado-pago/use-mp-checkout.ts`
- `supabase/functions/mp-create-preference/index.ts`
- `supabase/functions/mp-webhook-2-0/index.ts`
- `apps/mobile/app/checkout.tsx`
- `apps/mobile/hooks/checkout/use-checkout.ts`

---

**📅 Data de Criação:** 27/11/2025  
**👤 Autor:** Sistema Modify  
**🔄 Versão:** 1.0  
**📋 Status:** ✅ Análise Completa - Pronto para Implementação

