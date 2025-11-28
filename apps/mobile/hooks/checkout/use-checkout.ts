// =====================================================
// HOOK: useCheckout
// Processamento de checkout com verificação de estoque e analytics
// =====================================================

import { useState, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useAnalyticsUnified } from '../use-analytics-unified';
import { useCartSync } from '../use-cart-sync';
import { generateSessionId } from '../use-analytics-consent';

interface CartItem {
  id: string;
  productId: string;
  sellerId: string; // Adicionado para analytics
  name: string; // Adicionado para analytics
  size?: string; // ✅ CORRIGIDO: Nome do tamanho (não ID)
  color?: string; // ✅ CORRIGIDO: Nome da cor (não ID)
  inventoryId?: string; // ✅ Referência ao registro de estoque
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
  couponCode?: string;  // ✅ NOVO: Código do cupom (opcional)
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
  validateCheckout: (cartItems: CartItem[]) => Promise<ValidationResult>;
  
  // Verificações de disponibilidade
  checkCartAvailability: (cartItems: CartItem[]) => Promise<AvailabilityResult>;
  reserveCartItems: (cartItems: CartItem[], userId: string) => Promise<ReservationResult>;
  
  // Processamento de pagamento
  processPayment: (paymentData: PaymentData) => Promise<PaymentResult>;
  
  // Analytics integrados
  reviewOrder: (cartItems: CartItem[]) => Promise<void>;
  
  // Função completa de checkout (recomendada)
  handleCheckout: (params: HandleCheckoutParams) => Promise<HandleCheckoutResult>;
}

export function useCheckout(): UseCheckoutReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { trackOrderReview, trackSale } = useAnalyticsUnified();
  const {validateCartBeforeCheckout, checkCheckoutAvailability } = useCartSync();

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
            size: item.size, // ✅ CORRIGIDO
            color: item.color, // ✅ CORRIGIDO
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
      // 🧹 LIMPEZA PRÉVIA: Limpar reservas expiradas antes de fazer novas reservas
      console.log('🧹 Cleaning expired reservations before new reservations...');
      try {
        await supabase.rpc('expire_reservations');
        console.log('✅ Expired reservations cleaned successfully');
      } catch (cleanupError) {
        console.warn('⚠️ Failed to clean expired reservations (non-critical):', cleanupError);
        // Não falha o checkout se a limpeza falhar
      }

      const reservations = [];

      for (const item of cartItems) {
        if (!item.isAvailable) continue;

        // Gerar UUID único para idempotência
        const clientRequestId = generateSessionId();

        console.log('🔒 Reserving item:', {
          productId: item.productId,
          inventoryId: item.inventoryId,
          size: item.size, // ✅ CORRIGIDO
          color: item.color, // ✅ CORRIGIDO
          quantity: item.quantity,
          clientRequestId
        });

        // ✅ NOVA ABORDAGEM: Usar inventory_id quando disponível
        let reservationResult;
        
        if (item.inventoryId) {
          // Usar nova função com inventory_id (mais eficiente)
          console.log('✅ Using inventory_id for reservation:', item.inventoryId);
          const { data, error: reserveError } = await supabase
            .rpc('reserve_inventory_v2', {
              inventory_id: item.inventoryId,
              quantity: item.quantity,
              user_id: userId,
              client_request_id: clientRequestId,
              expires_in_minutes: 15
            });

          if (reserveError) {
            console.error('❌ Reserve error (v2):', reserveError);
            throw reserveError;
          }

          reservationResult = data;
        } else {
          // Fallback para função antiga (compatibilidade)
          // ⚠️ NOTA: Esta função legacy ainda espera IDs, não nomes
          // Idealmente, sempre usar inventory_id para evitar este path
          console.log('⚠️ Using legacy reservation method (may have issues)');
          const { data, error: reserveError } = await supabase
            .rpc('reserve_inventory', {
              client_request_id: clientRequestId,
              color_id: item.color || null, // ⚠️ Passando nome como ID (legacy)
              expires_in_minutes: 15,
              product_id: item.productId,
              quantity: item.quantity,
              size_id: item.size || null, // ⚠️ Passando nome como ID (legacy)
              user_id: userId
            });

          if (reserveError) {
            console.error('❌ Reserve error (legacy):', reserveError);
            throw reserveError;
          }

          reservationResult = data;
        }

        if (reservationResult?.success) {
          console.log('✅ Item reserved successfully:', reservationResult);
          reservations.push({
            cartItemId: item.id,
            reservationId: reservationResult.reservationId,
            expiresAt: reservationResult.expiresAt
          });
        } else {
          // Tratar caso de falha sem erro de rede
          console.warn('⚠️ Reservation failed:', reservationResult?.error);
          throw new Error(reservationResult?.error || 'Falha ao reservar item');
        }
      }

      if (reservations.length === 0) {
        throw new Error('Nenhum item foi reservado');
      }

      console.log('✅ All items reserved:', reservations.length);
      return {
        success: true,
        reservationId: reservations[0]?.reservationId,
        expiresAt: reservations[0]?.expiresAt
      };
    } catch (err) {
      console.error('❌ Error in reserveCartItems:', err);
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


  // 🚀 FUNÇÃO COMPLETA DE CHECKOUT
  const handleCheckout = useCallback(async (params: HandleCheckoutParams): Promise<HandleCheckoutResult> => {
    const { cartItems, userId, paymentData, couponCode } = params;
    
    // Obter sellerId do primeiro item do carrinho
    const sellerId = cartItems[0]?.sellerId;
    console.log('🔍 Debug sellerId:', { sellerId, cartItems: cartItems.map(item => ({ id: item.id, sellerId: item.sellerId })) });
    
    // Validações iniciais
    if (!cartItems || cartItems.length === 0) {
      return {
        success: false,
        error: 'Carrinho vazio'
      };
    }

    if (!userId) {
      return {
        success: false,
        error: 'Usuário não autenticado'
      };
    }

    if (!paymentData) {
      return {
        success: false,
        error: 'Dados de pagamento não fornecidos'
      };
    }

    if (!sellerId) {
      return {
        success: false,
        error: 'Produto sem vendedor associado'
      };
    }

    // Validar se todos os itens têm sellerId
    const itemsWithoutSeller = cartItems.filter(item => !item.sellerId);
    if (itemsWithoutSeller.length > 0) {
      return {
        success: false,
        error: 'Alguns itens não possuem vendedor associado'
      };
    }
    
    setIsProcessing(true);
    setError(null);

    try {
      console.log('🛒 Starting complete checkout process...');

      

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

      // 5. Validar e processar cupom (se fornecido)
      let couponDiscountAmount = 0;
      let platformSubsidy = 0;
      let sellerSubsidy = 0;
      let couponId: string | null = null;
      
      if (couponCode) {
        console.log('🎫 Step 5: Validating coupon...');
        
        try {
          // Chamar Edge Function para validar cupom
          const { data: couponValidation, error: couponError } = await supabase.functions.invoke('validate-coupon', {
            body: {
              code: couponCode.toUpperCase().trim(),
              userId,
              cartTotal: cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
              sellerId
            }
          });
          
          if (couponError || !couponValidation?.isValid) {
            console.error('❌ Cupom inválido:', couponError || couponValidation?.error);
            return {
              success: false,
              error: couponValidation?.error || 'Cupom inválido ou expirado'
            };
          }
          
          // Cupom válido - extrair valores
          couponId = couponValidation.coupon.id;
          couponDiscountAmount = couponValidation.calculation.discountAmount;
          platformSubsidy = couponValidation.calculation.platformSubsidy;
          sellerSubsidy = couponValidation.calculation.sellerSubsidy;
          
          console.log('✅ Cupom validado:', {
            code: couponCode,
            discount: couponDiscountAmount,
            platformSubsidy,
            sellerSubsidy
          });
          
        } catch (err) {
          console.error('❌ Erro ao validar cupom:', err);
          return {
            success: false,
            error: 'Erro ao validar cupom. Tente novamente.'
          };
        }
      }

      // 6. Criar pedido no banco de dados
      console.log('📝 Step 7: Creating order in database...');
      
      // Calcular subtotal e desconto total
      let subtotalOriginal = 0;
      let subtotalFinal = 0;
      
      // Buscar informações de preço dos produtos
      const productIds = [...new Set(cartItems.map(item => item.productId))];
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('id, price, sale_price')
        .in('id', productIds);
      
      if (productsError) {
        console.error('❌ Error fetching products:', productsError);
        return {
          success: false,
          error: 'Failed to fetch product information'
        };
      }
      
      // Criar mapa de produtos para acesso rápido
      const productMap = new Map(products?.map(p => [p.id, p]) || []);
      
      // Calcular subtotais
      cartItems.forEach(item => {
        const product = productMap.get(item.productId);
        if (product) {
          const originalPrice = Number(product.price) || 0;
          const salePrice = product.sale_price && Number(product.sale_price) > 0 
            ? Number(product.sale_price) 
            : null;
          
          const finalPrice = salePrice || originalPrice;
          
          subtotalOriginal += originalPrice * item.quantity;
          subtotalFinal += finalPrice * item.quantity;
        } else {
          // Fallback: usar preço do carrinho
          subtotalFinal += item.price * item.quantity;
          subtotalOriginal += item.price * item.quantity;
        }
      });
      
      // Calcular desconto total (diferença entre original e final)
      const totalDiscount = subtotalOriginal - subtotalFinal;
      
      // Calcular valores do pedido
      const shippingCost = 0;  // Placeholder para frete futuro
      const taxAmount = 0;     // Impostos já incluídos no preço
      const totalAmount = subtotalFinal + shippingCost;
      
      console.log('💰 Order calculation:', {
        subtotalOriginal: subtotalOriginal.toFixed(2),
        subtotalFinal: subtotalFinal.toFixed(2),
        totalDiscount: totalDiscount.toFixed(2),
        shippingCost: shippingCost.toFixed(2),
        totalAmount: totalAmount.toFixed(2)
      });
      
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: userId,
          seller_id: sellerId,
          subtotal: subtotalFinal,
          shipping_cost: shippingCost,
          tax_amount: taxAmount,
          discount_amount: totalDiscount,
          total_amount: totalAmount - couponDiscountAmount, // ✅ Aplicar desconto do cupom
          status: 'PENDING_PAYMENT',
          payment_status: 'PENDING',
          payment_method: 'MERCADO_PAGO',
          order_date: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          // ✅ NOVO: Campos do cupom
          coupon_code: couponCode || null,
          coupon_discount_amount: couponDiscountAmount,
          platform_subsidy: platformSubsidy,
          seller_subsidy: sellerSubsidy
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

      // 7. Registrar uso do cupom (se aplicável)
      if (couponCode && couponId) {
        console.log('🎫 Step 8: Recording coupon usage...');
        
        try {
          const { error: couponUsageError } = await supabase
            .from('coupon_usage')
            .insert({
              coupon_id: couponId,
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
          
          if (couponUsageError) {
            console.warn('⚠️ Failed to record coupon usage (non-critical):', couponUsageError);
            // Não falha o checkout se o registro do uso falhar
          } else {
            console.log('✅ Coupon usage recorded');
          }
        } catch (err) {
          console.warn('⚠️ Error recording coupon usage (non-critical):', err);
          // Não falha o checkout
        }
      }

      // 8. Criar itens do pedido
      console.log('📋 Step 9: Creating order items...');
      const orderItems = cartItems.map(item => ({
        order_id: order.id,
        product_id: item.productId,
        selected_size: item.size, // ✅ CORRIGIDO: usar selected_size
        selected_color: item.color, // ✅ CORRIGIDO: usar selected_color
        inventory_id: item.inventoryId, // ✅ Referência ao estoque específico
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString() // ✅ CORRIGIDO: adicionar updated_at obrigatório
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
      console.log('📊 Step 10: Tracking sales analytics...');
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
              size: item.size, // ✅ CORRIGIDO
              color: item.color, // ✅ CORRIGIDO
              payment_method: paymentData.provider
            }
          );
        }
      }
      console.log('✅ Sales analytics tracked');

      // 10. Limpar carrinho
      console.log('🧹 Step 11: Clearing cart...');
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
  }, [reviewOrder, validateCheckout, reserveCartItems, trackSale]);

  return {
    isProcessing,
    error,
    validateCheckout,
    checkCartAvailability,
    reserveCartItems,
    processPayment,
    reviewOrder,
    handleCheckout
  };
}

