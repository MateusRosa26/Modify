// =====================================================
// HOOK: useCheckout
// Processamento de checkout com verificação de estoque
// =====================================================

import { useState, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

interface CartItem {
  id: string;
  productId: string;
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
  method: 'credit_card' | 'pix' | 'bank_transfer';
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

interface UseCheckoutReturn {
  isProcessing: boolean;
  error: string | null;
  
  // Operações de checkout
  processCheckout: (cartItems: CartItem[], userId: string) => Promise<CheckoutResult>;
  validateCheckout: (cartItems: CartItem[]) => Promise<ValidationResult>;
  
  // Verificações de disponibilidade
  checkCartAvailability: (cartItems: CartItem[]) => Promise<AvailabilityResult>;
  reserveCartItems: (cartItems: CartItem[], userId: string) => Promise<ReservationResult>;
  
  // Processamento de pagamento
  processPayment: (paymentData: PaymentData) => Promise<PaymentResult>;
}

export function useCheckout(): UseCheckoutReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verificar disponibilidade do carrinho
  const checkCartAvailability = useCallback(async (cartItems: CartItem[]): Promise<AvailabilityResult> => {
    try {
      const { data, error: checkError } = await supabase
        .rpc('check_checkout_availability', {
          user_id: 'current_user' // Será substituído pelo ID real do usuário
        });

      if (checkError) throw checkError;

      return {
        isAvailable: data?.success || false,
        availableQuantity: data?.availableQuantity || 0,
        reason: data?.error || 'Verificação de disponibilidade concluída'
      };
    } catch (err) {
      return {
        isAvailable: false,
        availableQuantity: 0,
        reason: err instanceof Error ? err.message : 'Erro ao verificar disponibilidade'
      };
    }
  }, []);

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

      // Verificar disponibilidade de cada item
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

      // Verificar disponibilidade geral
      const availability = await checkCartAvailability(cartItems);
      if (!availability.isAvailable) {
        errors.push(availability.reason || 'Itens indisponíveis no estoque');
      }

      return {
        isValid: errors.length === 0,
        errors,
        unavailableItems: unavailableItems.length > 0 ? unavailableItems : undefined
      };

    } catch (err) {
      return {
        isValid: false,
        errors: [err instanceof Error ? err.message : 'Erro ao validar checkout']
      };
    }
  }, [checkCartAvailability]);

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

      // Simular delay de processamento
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simular sucesso/erro baseado no método
      const success = Math.random() > 0.1; // 90% de sucesso

      if (success) {
        return {
          success: true,
          transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        };
      } else {
        return {
          success: false,
          error: 'Falha no processamento do pagamento'
        };
      }

    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : 'Erro ao processar pagamento'
      };
    }
  }, []);

  // Processar checkout completo
  const processCheckout = useCallback(async (cartItems: CartItem[], userId: string): Promise<CheckoutResult> => {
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

      // 6. Limpar carrinho
      await supabase
        .from('cart_items')
        .delete()
        .eq('cart_id', (await supabase.from('carts').select('id').eq('user_id', userId).single()).data?.id);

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

  return {
    isProcessing,
    error,
    processCheckout,
    validateCheckout,
    checkCartAvailability,
    reserveCartItems,
    processPayment
  };
}
