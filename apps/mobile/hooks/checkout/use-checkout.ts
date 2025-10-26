// =====================================================
// HOOK: useCheckout
// Processamento de checkout com verificação de estoque e analytics
// =====================================================

import { useState, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useAnalyticsUnified } from '../use-analytics-unified';
import { useCartSync } from '../use-cart-sync';

interface CartItem {
  id: string;
  productId: string;
  sellerId: string; // Adicionado para analytics
  name: string; // Adicionado para analytics
  sizeId?: string;
  colorId?: string;
  quantity: number;
  price: number;
  isAvailable: boolean;
  availabilityReason?: string;
  reservationId?: string;
}

interface CheckoutResult {
  success: boolean;
  orderId?: string;
  error?: string;
  unavailableItems?: UnavailableItem[];
}

interface UnavailableItem {
  cartItemId: string;
  productId: string;
  reason: string;
  availableQuantity: number;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  unavailableItems?: UnavailableItem[];
}

interface AvailabilityResult {
  isAvailable: boolean;
  availableQuantity: number;
  reason?: string;
}

interface ReservationResult {
  success: boolean;
  reservationId?: string;
  error?: string;
  expiresAt?: string;
}

interface PaymentData {
  provider: 'mercado_pago';
  amount: number;
  installments?: number;
  cardData?: {
    number: string;
    expiry: string;
    cvv: string;
    name: string;
  };
  pixData?: {
    key: string;
  };
}

interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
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
  unavailableItems?: UnavailableItem[];
}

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
  
  // Função completa de checkout
  handleCheckout: (params: HandleCheckoutParams) => Promise<HandleCheckoutResult>;
}

export function useCheckout(): UseCheckoutReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { trackOrderReview, trackSale } = useAnalyticsUnified();
  const { syncCartAvailability, validateCartBeforeCheckout, checkCheckoutAvailability } = useCartSync();

  // 🎯 ANALYTICS: Revisar pedido (ORDER_REVIEW)
  const reviewOrder = useCallback(async (cartItems: CartItem[]): Promise<void> => {
    try {
      setError(null);
      
      // Tracking de analytics para cada item
      for (const item of cartItems) {
        await trackOrderReview({
          order_data: {
            product_id: item.productId,
            quantity: item.quantity,
            unit_price: item.price,
            total_price: item.price * item.quantity,
            size: item.sizeId,
            color: item.colorId,
            product_name: item.name
          }
        }, item.sellerId);
      }
      
      console.log('Order reviewed successfully with analytics');
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao revisar pedido';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [trackOrderReview]);

  // Verificar disponibilidade do carrinho
  const checkCartAvailability = useCallback(async (cartItems: CartItem[]): Promise<AvailabilityResult> => {
    try {
      // Extrair IDs dos itens do carrinho
      const cartItemsIds = cartItems.map(item => item.id);
      
      if (cartItemsIds.length === 0) {
        return {
          isAvailable: false,
          availableQuantity: 0,
          reason: 'Carrinho vazio'
        };
      }

      console.log('🔍 Verificando disponibilidade dos itens:', cartItemsIds);
      
      // Usar a nova função do hook useCartSync
      const result = await checkCheckoutAvailability(cartItemsIds);
      
      console.log('✅ Verificação de disponibilidade concluída:', result);
      
      return {
        isAvailable: result.allAvailable,
        availableQuantity: result.allAvailable ? cartItems.length : 0,
        reason: result.message
      };
    } catch (err) {
      console.error('❌ Erro ao verificar disponibilidade:', err);
      return {
        isAvailable: false,
        availableQuantity: 0,
        reason: err instanceof Error ? err.message : 'Erro ao verificar disponibilidade'
      };
    }
  }, [checkCheckoutAvailability]);

  // Reservar itens do carrinho
  const reserveCartItems = useCallback(async (cartItems: CartItem[], userId: string): Promise<ReservationResult> => {
    try {
      const reservations = [];

      for (const item of cartItems) {
        if (!item.isAvailable) continue;

        const { data, error: reserveError } = await supabase
          .rpc('reserve_inventory', {
            product_id: item.productId,
            size_id: item.sizeId,
            color_id: item.colorId,
            quantity: item.quantity,
            user_id: userId,
            expires_in_minutes: 15
          });

        if (reserveError) throw reserveError;

        if (data?.success) {
          reservations.push({
            cartItemId: item.id,
            reservationId: data.reservationId,
            expiresAt: data.expiresAt
          });
        }
      }

      return {
        success: true,
        reservationId: reservations[0]?.reservationId,
        expiresAt: reservations[0]?.expiresAt
      };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Erro ao reservar itens'
      };
    }
  }, []);

  // Validar checkout
  const validateCheckout = useCallback(async (cartItems: CartItem[]): Promise<ValidationResult> => {
    const errors: string[] = [];
    const unavailableItems: UnavailableItem[] = [];

    try {
      // Verificar se há itens no carrinho
      if (!cartItems || cartItems.length === 0) {
        errors.push('Carrinho vazio');
        return { isValid: false, errors };
      }

      console.log('🔍 Validando checkout para itens:', cartItems);

      // 1. Verificar disponibilidade de cada item individualmente
      for (const item of cartItems) {
        if (!item.isAvailable) {
          unavailableItems.push({
            cartItemId: item.id,
            productId: item.productId,
            reason: item.availabilityReason || 'Item indisponível',
            availableQuantity: 0
          });
          errors.push(`Item ${item.id}: ${item.availabilityReason || 'Indisponível'}`);
        }

        if (item.quantity <= 0) {
          errors.push(`Item ${item.id}: Quantidade inválida`);
        }

        if (item.price <= 0) {
          errors.push(`Item ${item.id}: Preço inválido`);
        }
      }

      // 2. Verificar disponibilidade geral (primeira validação)
      const availability = await checkCartAvailability(cartItems);
      if (!availability.isAvailable) {
        errors.push(availability.reason || 'Itens indisponíveis no estoque');
      }

      // 3. Validação dupla no banco de dados (segunda validação)
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: cart } = await supabase
            .from('carts')
            .select('id')
            .eq('user_id', user.id)
            .single();

          if (cart) {
            console.log('🔍 Validação dupla no banco de dados...');
            const dbValidation = await validateCartBeforeCheckout(cart.id);
            
            if (!dbValidation.isValid) {
              console.log('❌ Validação do banco falhou:', dbValidation.errorMessage);
              errors.push(`Validação do banco: ${dbValidation.errorMessage}`);
              
              // Adicionar itens indisponíveis do banco
              if (dbValidation.unavailableItems && dbValidation.unavailableItems.length > 0) {
                dbValidation.unavailableItems.forEach((item: any) => {
                  unavailableItems.push({
                    cartItemId: item.cartItemId || item.id,
                    productId: item.productId,
                    reason: item.reason || 'Item indisponível no banco',
                    availableQuantity: 0
                  });
                });
              }
            } else {
              console.log('✅ Validação do banco aprovada');
            }
          }
        }
      } catch (dbError) {
        console.warn('⚠️ Erro na validação do banco (não crítico):', dbError);
        // Não adicionar erro crítico, apenas log
      }

      return {
        isValid: errors.length === 0,
        errors,
        unavailableItems: unavailableItems.length > 0 ? unavailableItems : undefined
      };

    } catch (err) {
      console.error('❌ Erro na validação do checkout:', err);
      return {
        isValid: false,
        errors: [err instanceof Error ? err.message : 'Erro ao validar checkout']
      };
    }
  }, [checkCartAvailability, validateCartBeforeCheckout]);

  // Processar pagamento
  const processPayment = useCallback(async (paymentData: PaymentData): Promise<PaymentResult> => {
    try {
      // Simular processamento de pagamento
      // Em produção, integrar com gateway de pagamento real
      
      const paymentMethods = {
        credit_card: 'Cartão de Crédito',
        pix: 'PIX',
        bank_transfer: 'Transferência Bancária'
      };

      console.log(`Processing payment with ${paymentData.provider}`);

      // Simular delay de processamento
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simular sucesso/erro baseado no método
      const success = Math.random() > 0.1; // 90% de sucesso

      if (success) {
        const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        console.log('Payment processed successfully:', transactionId);
        
        return {
          success: true,
          transactionId
        };
      } else {
        console.error('Payment processing failed');
        return {
          success: false,
          error: 'Falha no processamento do pagamento'
        };
      }

    } catch (err) {
      console.error('Payment processing error:', err);
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Erro ao processar pagamento'
      };
    }
  }, []);

  // Processar checkout completo
  const processCheckout = useCallback(async (cartItems: CartItem[], userId: string, paymentData?: PaymentData): Promise<CheckoutResult> => {
    setIsProcessing(true);
    setError(null);

    try {
      // 1. Validar checkout
      const validation = await validateCheckout(cartItems);
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.errors.join(', '),
          unavailableItems: validation.unavailableItems
        };
      }

      // 2. Reservar itens
      const reservation = await reserveCartItems(cartItems, userId);
      if (!reservation.success) {
        return {
          success: false,
          error: reservation.error || 'Erro ao reservar itens'
        };
      }

      // 3. Criar pedido
      const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: userId,
          total_amount: totalAmount,
          status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 4. Criar itens do pedido
      const orderItems = cartItems.map(item => ({
        order_id: order.id,
        product_id: item.productId,
        size_id: item.sizeId,
        color_id: item.colorId,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
        created_at: new Date().toISOString()
      }));

      const { error: orderItemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (orderItemsError) throw orderItemsError;

      // 5. Processar vendas de estoque
      for (const item of cartItems) {
        if (item.isAvailable) {
          await supabase
            .rpc('process_inventory_sale', {
              product_id: item.productId,
              size_id: item.sizeId,
              color_id: item.colorId,
              quantity: item.quantity,
              order_id: order.id,
              user_id: userId
            });
        }
      }

      // 6. 🎯 ANALYTICS: Tracking de vendas (SALE)
      for (const item of cartItems) {
        if (item.isAvailable) {
          await trackSale(
            order.id,
            item.price * item.quantity,
            item.sellerId,
            {
              product_id: item.productId,
              quantity: item.quantity,
              unit_price: item.price,
              product_name: item.name,
              size: item.sizeId,
              color: item.colorId,
              payment_method: paymentData?.provider || 'mercado_pago'
            }
          );
        }
      }

      // 7. Limpar carrinho
      await supabase
        .from('cart_items')
        .delete()
        .eq('cart_id', (await supabase.from('carts').select('id').eq('user_id', userId).single()).data?.id);

      console.log('Checkout completed successfully with analytics, order:', order.id);
      return {
        success: true,
        orderId: order.id
      };

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao processar checkout';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setIsProcessing(false);
    }
  }, [validateCheckout, reserveCartItems]);

  // 🚀 FUNÇÃO COMPLETA DE CHECKOUT
  const handleCheckout = useCallback(async (params: HandleCheckoutParams): Promise<HandleCheckoutResult> => {
    const { cartItems, userId, paymentData } = params;
    
    setIsProcessing(true);
    setError(null);

    try {
      console.log('🛒 Starting complete checkout process...');

      // 1. 🔄 SINCRONIZAÇÃO AUTOMÁTICA: Sincronizar disponibilidade do carrinho
      console.log('🔄 Step 1: Syncing cart availability...');
      try {
        const { data: cart } = await supabase
          .from('carts')
          .select('id')
          .eq('user_id', userId)
          .single();

        if (cart) {
          const syncResult = await syncCartAvailability(cart.id);
          console.log('✅ Cart synced:', {
            updatedItems: syncResult.updatedItems,
            unavailableItems: syncResult.unavailableItems
          });
          
          if (syncResult.unavailableItems > 0) {
            console.log('⚠️ Some items became unavailable during sync');
            // Não bloquear o checkout, apenas log
          }
        }
      } catch (syncError) {
        console.warn('⚠️ Cart sync failed (non-critical):', syncError);
        // Não bloquear o checkout por erro de sincronização
      }

      // 2. 🎯 ANALYTICS: Revisar pedido
      console.log('📊 Step 2: Order review analytics...');
      await reviewOrder(cartItems);
      console.log('✅ Order review tracked');

      // 3. Validar checkout (com validação dupla)
      console.log('🔍 Step 3: Validating checkout...');
      const validation = await validateCheckout(cartItems);
      if (!validation.isValid) {
        const errorMsg = `Validation failed: ${validation.errors.join(', ')}`;
        console.error('❌', errorMsg);
        return {
          success: false,
          error: errorMsg,
          unavailableItems: validation.unavailableItems
        };
      }
      console.log('✅ Checkout validated');

      // 4. Reservar itens
      console.log('🔒 Step 4: Reserving items...');
      const reservation = await reserveCartItems(cartItems, userId);
      if (!reservation.success) {
        const errorMsg = `Reservation failed: ${reservation.error}`;
        console.error('❌', errorMsg);
        return {
          success: false,
          error: errorMsg
        };
      }
      console.log('✅ Items reserved');

      // 5. Criar pedido no banco de dados
      console.log('📝 Step 6: Creating order in database...');
      const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: userId,
          total_amount: totalAmount,
          status: 'PENDING_PAYMENT',
          payment_status: 'PENDING',
          payment_method: 'mercado_pago',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (orderError) {
        const errorMsg = `Failed to create order: ${orderError.message}`;
        console.error('❌', errorMsg);
        return {
          success: false,
          error: errorMsg
        };
      }
      console.log('✅ Order created:', order.id);

      // 6. Criar itens do pedido
      console.log('📋 Step 7: Creating order items...');
      const orderItems = cartItems.map(item => ({
        order_id: order.id,
        product_id: item.productId,
        size_id: item.sizeId,
        color_id: item.colorId,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
        created_at: new Date().toISOString()
      }));

      const { error: orderItemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (orderItemsError) {
        const errorMsg = `Failed to create order items: ${orderItemsError.message}`;
        console.error('❌', errorMsg);
        return {
          success: false,
          error: errorMsg
        };
      }
      console.log('✅ Order items created');

      // 8. Processar vendas de estoque
      // console.log('📦 Step 8: Processing inventory sales...');
      // for (const item of cartItems) {
      //   if (item.isAvailable) {
      //     const { error: inventoryError } = await supabase
      //       .rpc('process_inventory_sale', {
      //         product_id: item.productId,
      //         size_id: item.sizeId,
      //         color_id: item.colorId,
      //         quantity: item.quantity,
      //         order_id: order.id,
      //         user_id: userId
      //       });

      //     if (inventoryError) {
      //       console.warn('⚠️ Inventory sale warning:', inventoryError.message);
      //     }
      //   }
      // }
      // console.log('✅ Inventory sales processed');

      // 9. 🎯 ANALYTICS: Tracking de vendas (SALE)
      console.log('📊 Step 9: Tracking sales analytics...');
      for (const item of cartItems) {
        if (item.isAvailable) {
          await trackSale(
            order.id,
            item.price * item.quantity,
            item.sellerId,
            {
              product_id: item.productId,
              quantity: item.quantity,
              unit_price: item.price,
              product_name: item.name,
              size: item.sizeId,
              color: item.colorId,
              payment_method: paymentData.provider
            }
          );
        }
      }
      console.log('✅ Sales analytics tracked');

      // 10. Limpar carrinho
      console.log('🧹 Step 10: Clearing cart...');
      const { data: cart } = await supabase
        .from('carts')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (cart) {
        await supabase
          .from('cart_items')
          .delete()
          .eq('cart_id', cart.id);
      }
      console.log('✅ Cart cleared');

      console.log('🎉 Checkout completed successfully!');
      return {
        success: true,
        orderId: order.id,
      };

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao processar checkout';
      console.error('❌ Checkout error:', errorMessage);
      setError(errorMessage);
      
      return {
        success: false,
        error: errorMessage
      };
    } finally {
      setIsProcessing(false);
    }
  }, [reviewOrder, validateCheckout, checkCartAvailability, reserveCartItems, processPayment, trackSale, syncCartAvailability]);

  return {
    isProcessing,
    error,
    processCheckout,
    validateCheckout,
    checkCartAvailability,
    reserveCartItems,
    processPayment,
    reviewOrder,
    handleCheckout
  };
}
