// =====================================================
// HOOK: useCouponValidation
// Validação de cupons de desconto via Edge Function
// Data: 28/11/2025
// =====================================================

import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface CouponValidationParams {
  code: string;
  userId: string;
  cartTotal: number;
  sellerId: string;
}

interface CouponData {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: number;
  subsidy_type: 'platform' | 'seller' | 'shared';
}

interface CouponCalculation {
  cartTotal: number;
  discountAmount: number;
  finalAmount: number;
  originalFee: number;
  adjustedFee: number;
  platformSubsidy: number;
  sellerSubsidy: number;
}

interface CouponValidationResult {
  isValid: boolean;
  coupon?: CouponData;
  calculation?: CouponCalculation;
  error?: string;
}

interface UseCouponValidationReturn {
  validateCoupon: (params: CouponValidationParams) => Promise<CouponValidationResult>;
  isValidating: boolean;
  lastValidation: CouponValidationResult | null;
  clearValidation: () => void;
}

export function useCouponValidation(): UseCouponValidationReturn {
  const [isValidating, setIsValidating] = useState(false);
  const [lastValidation, setLastValidation] = useState<CouponValidationResult | null>(null);

  /**
   * Valida um cupom de desconto chamando a Edge Function validate-coupon
   */
  const validateCoupon = useCallback(async (
    params: CouponValidationParams
  ): Promise<CouponValidationResult> => {
    const { code, userId, cartTotal, sellerId } = params;

    // Validações básicas
    if (!code || code.trim().length === 0) {
      const result: CouponValidationResult = {
        isValid: false,
        error: 'Código do cupom não pode estar vazio'
      };
      setLastValidation(result);
      return result;
    }

    if (!userId) {
      const result: CouponValidationResult = {
        isValid: false,
        error: 'Usuário não autenticado'
      };
      setLastValidation(result);
      return result;
    }

    if (cartTotal <= 0) {
      const result: CouponValidationResult = {
        isValid: false,
        error: 'Valor do carrinho inválido'
      };
      setLastValidation(result);
      return result;
    }

    if (!sellerId) {
      const result: CouponValidationResult = {
        isValid: false,
        error: 'Vendedor não identificado'
      };
      setLastValidation(result);
      return result;
    }

    setIsValidating(true);

    try {
      console.log('🎫 Validando cupom:', {
        code: code.toUpperCase(),
        userId,
        cartTotal,
        sellerId
      });

      // Chamar Edge Function validate-coupon
      const { data, error } = await supabase.functions.invoke('validate-coupon', {
        body: {
          code: code.toUpperCase().trim(),
          userId,
          cartTotal,
          sellerId
        }
      });

      if (error) {
        console.error('❌ Erro ao validar cupom:', error);
        const result: CouponValidationResult = {
          isValid: false,
          error: error.message || 'Erro ao validar cupom. Tente novamente.'
        };
        setLastValidation(result);
        return result;
      }

      // Verificar se a resposta indica cupom inválido
      if (!data || !data.isValid) {
        console.warn('⚠️ Cupom inválido:', data?.error);
        const result: CouponValidationResult = {
          isValid: false,
          error: data?.error || 'Cupom inválido ou expirado'
        };
        setLastValidation(result);
        return result;
      }

      // Cupom válido!
      console.log('✅ Cupom válido:', data);
      const result: CouponValidationResult = {
        isValid: true,
        coupon: data.coupon,
        calculation: data.calculation
      };
      setLastValidation(result);
      return result;

    } catch (err) {
      console.error('❌ Erro inesperado ao validar cupom:', err);
      const result: CouponValidationResult = {
        isValid: false,
        error: err instanceof Error ? err.message : 'Erro ao validar cupom'
      };
      setLastValidation(result);
      return result;
    } finally {
      setIsValidating(false);
    }
  }, []);

  /**
   * Limpa a última validação
   */
  const clearValidation = useCallback(() => {
    setLastValidation(null);
  }, []);

  return {
    validateCoupon,
    isValidating,
    lastValidation,
    clearValidation
  };
}

