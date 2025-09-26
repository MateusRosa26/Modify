// =====================================================
// HOOK: useCheckout
// Gerenciar processo de checkout com analytics
// =====================================================

import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAnalyticsUnified } from './use-analytics-unified';

interface CheckoutItem {
  productId: string;
  sellerId: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
}

interface CheckoutData {
  items: CheckoutItem[];
  totalAmount: number;
  shippingAddress?: any;
  paymentMethod?: any;
}

interface UseCheckoutReturn {
  isProcessing: boolean;
  error: string | null;
  
  // Processo de checkout
  reviewOrder: (checkoutData: CheckoutData) => Promise<void>;
  processPayment: (checkoutData: CheckoutData) => Promise<string>; // Retorna order_id
  
  // Estados
  currentStep: 'review' | 'payment' | 'confirmation';
  setCurrentStep: (step: 'review' | 'payment' | 'confirmation') => void;
}

export function useCheckout(): UseCheckoutReturn {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<'review' | 'payment' | 'confirmation'>('review');
  const { trackOrderReview, trackSale } = useAnalyticsUnified();

  // Revisar pedido (ORDER_REVIEW)
  const reviewOrder = useCallback(async (checkoutData: CheckoutData) => {
    try {
      setError(null);
      
      // 🎯 TRACKING DE ANALYTICS: Order Review
      for (const item of checkoutData.items) {
        await trackOrderReview({
          order_data: {
            product_id: item.productId,
            quantity: item.quantity,
            unit_price: item.price,
            total_price: item.price * item.quantity,
            size: item.size,
            color: item.color
          }
        }, item.sellerId);
      }
      
      console.log('Order reviewed successfully');
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao revisar pedido';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [trackOrderReview]);

  // Processar pagamento (SALE)
  const processPayment = useCallback(async (checkoutData: CheckoutData): Promise<string> => {
    try {
      setIsProcessing(true);
      setError(null);
      
      // Simular processamento de pagamento
      // TODO: Integrar com gateway de pagamento real
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // 🎯 TRACKING DE ANALYTICS: Sale
      for (const item of checkoutData.items) {
        await trackSale(
          orderId,
          item.price * item.quantity,
          item.sellerId,
          {
            product_id: item.productId,
            quantity: item.quantity,
            unit_price: item.price,
            payment_method: checkoutData.paymentMethod?.type || 'credit_card'
          }
        );
      }
      
      console.log('Payment processed successfully, order:', orderId);
      return orderId;
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao processar pagamento';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  }, [trackSale]);

  return {
    isProcessing,
    error,
    currentStep,
    setCurrentStep,
    reviewOrder,
    processPayment
  };
}
