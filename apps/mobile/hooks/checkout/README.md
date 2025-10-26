# Hook useCheckout - Versão Integrada com Analytics

## 📋 Visão Geral

Este hook consolida a funcionalidade de checkout com analytics integrados, combinando:
- **Lógica robusta de checkout** (do hook original)
- **Sistema de analytics** (do hook de analytics)
- **Verificação de estoque** e reservas
- **Múltiplos métodos de pagamento**

## 🚀 Funcionalidades

### ✅ Checkout Completo
- Validação de itens e disponibilidade
- Reserva temporária de estoque
- Processamento de pagamento
- Criação de pedidos no banco
- Limpeza do carrinho

### ✅ Analytics Integrados
- **ORDER_REVIEW**: Tracking quando usuário revisa pedido
- **SALE**: Tracking quando venda é finalizada
- Dados detalhados: produto, quantidade, preço, vendedor
- Método de pagamento incluído nos analytics

### ✅ Validações Robustas
- Verificação de disponibilidade em tempo real
- Validação de quantidades e preços
- Tratamento de itens indisponíveis
- Sistema de reservas temporárias

## 🔧 Interface

```typescript
interface UseCheckoutReturn {
  isProcessing: boolean;
  error: string | null;
  
  // Operações de checkout
  processCheckout: (cartItems: CartItem[], userId: string, paymentData?: PaymentData) => Promise<CheckoutResult>;
  validateCheckout: (cartItems: CartItem[]) => Promise<ValidationResult>;
  
  // Verificações de disponibilidade
  checkCartAvailability: (cartItems: CartItem[]) => Promise<AvailabilityResult>;
  reserveCartItems: (cartItems: CartItem[], userId: string) => Promise<ReservationResult>;
  
  // Processamento de pagamento
  processPayment: (paymentData: PaymentData) => Promise<PaymentResult>;
  
  // Analytics integrados
  reviewOrder: (cartItems: CartItem[]) => Promise<void>;
  
  // 🚀 FUNÇÃO COMPLETA DE CHECKOUT
  handleCheckout: (params: HandleCheckoutParams) => Promise<HandleCheckoutResult>;
}

interface HandleCheckoutParams {
  cartItems: CartItem[];
  userId: string;
  paymentData: PaymentData;
}

interface HandleCheckoutResult {
  success: boolean;
  orderId?: string;
  error?: string;
  transactionId?: string;
}
```

## 📊 Dados de Analytics

### ORDER_REVIEW
```typescript
{
  order_data: {
    product_id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    size?: string;
    color?: string;
    product_name: string;
  }
}
```

### SALE
```typescript
{
  product_id: string;
  quantity: number;
  unit_price: number;
  product_name: string;
  size?: string;
  color?: string;
  payment_method: string;
}
```

## 🎯 Fluxo de Uso

### 🚀 Função Completa (Recomendada)
```typescript
const result = await handleCheckout({
  cartItems,
  userId,
  paymentData
});

if (result.success) {
  console.log('Order ID:', result.orderId);
}
```

### 📋 Passos Individuais (Avançado)
1. **Revisar Pedido** → `reviewOrder()` → Analytics ORDER_REVIEW
2. **Validar Checkout** → `validateCheckout()` → Verificações
3. **Verificar Disponibilidade** → `checkCartAvailability()` → Estoque
4. **Reservar Itens** → `reserveCartItems()` → Reserva temporária
5. **Processar Pagamento** → `processPayment()` → Gateway
6. **Finalizar Checkout** → `processCheckout()` → Analytics SALE

## 🔄 Melhorias Implementadas

### ✅ Consolidação
- **Hook único** com funcionalidade completa
- **Analytics integrados** em pontos estratégicos
- **Interface unificada** para desenvolvedores

### ✅ Robustez
- **Validações múltiplas** em cada etapa
- **Tratamento de erros** detalhado
- **Logs estruturados** para debugging

### ✅ Flexibilidade
- **Múltiplos métodos de pagamento**
- **Dados opcionais** para analytics
- **Parâmetros configuráveis**

## 📝 Exemplo de Uso

### 🚀 Uso Simples (Recomendado)
```typescript
const { handleCheckout, isProcessing, error } = useCheckout();

const result = await handleCheckout({
  cartItems: [
    {
      id: 'item_1',
      productId: 'prod_123',
      sellerId: 'seller_456',
      name: 'Camiseta Premium',
      quantity: 2,
      price: 49.90,
      isAvailable: true
    }
  ],
  userId: 'user_789',
  paymentData: {
    method: 'credit_card',
    amount: 99.80,
    cardData: { /* dados do cartão */ }
  }
});

if (result.success) {
  console.log('Order created:', result.orderId);
}
```

### 🔧 Uso Avançado (Controle Individual)
```typescript
const { processCheckout, reviewOrder, validateCheckout } = useCheckout();

// 1. Revisar pedido (analytics)
await reviewOrder(cartItems);

// 2. Validar checkout
const validation = await validateCheckout(cartItems);
if (!validation.isValid) return;

// 3. Processar checkout completo (inclui analytics de venda)
const result = await processCheckout(cartItems, userId, paymentData);
```

## 🗑️ Arquivos Obsoletos

Após esta integração, os seguintes arquivos podem ser removidos:
- `apps/mobile/hooks/use-checkout.ts` (versão simples com apenas analytics)
- `apps/mobile/hooks/use-mp-oauth.ts` (se não usado)

## 🎉 Benefícios

1. **Código mais limpo**: Um hook em vez de dois
2. **Analytics automáticos**: Tracking sem código adicional
3. **Validações robustas**: Menos bugs em produção
4. **Manutenção simplificada**: Lógica centralizada
5. **Performance melhor**: Menos re-renders desnecessários
