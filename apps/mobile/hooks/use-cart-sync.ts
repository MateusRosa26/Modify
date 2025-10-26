// =====================================================
// HOOK: useCartSync
// Sincronização de disponibilidade do carrinho com o banco de dados
// =====================================================

import { useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface CartSyncResult {
  updatedItems: number;
  unavailableItems: number;
  errors: string[];
}

interface CartValidationResult {
  isValid: boolean;
  errorMessage: string;
  unavailableItems: any[];
}

interface UseCartSyncReturn {
  syncCartAvailability: (cartId: string) => Promise<CartSyncResult>;
  validateCartBeforeCheckout: (cartId: string) => Promise<CartValidationResult>;
  checkCheckoutAvailability: (cartItemIds: string[]) => Promise<{
    allAvailable: boolean;
    unavailableItems: any[];
    message: string;
  }>;
}

export function useCartSync(): UseCartSyncReturn {
  
  // Sincronizar disponibilidade do carrinho
  const syncCartAvailability = useCallback(async (cartId: string): Promise<CartSyncResult> => {
    try {
      console.log('🔄 Sincronizando disponibilidade do carrinho:', cartId);
      
      const { data, error } = await supabase.rpc('sync_cart_availability', {
        cart_id_param: cartId
      });

      if (error) {
        console.error('❌ Erro ao sincronizar carrinho:', error);
        throw error;
      }

      const result = data?.[0] || { updated_items: 0, unavailable_items: 0 };
      
      console.log('✅ Sincronização concluída:', {
        updatedItems: result.updated_items || 0,
        unavailableItems: result.unavailable_items || 0
      });
      
      return {
        updatedItems: result.updated_items || 0,
        unavailableItems: result.unavailable_items || 0,
        errors: []
      };
    } catch (error) {
      console.error('❌ Erro na sincronização:', error);
      return {
        updatedItems: 0,
        unavailableItems: 0,
        errors: [error instanceof Error ? error.message : 'Erro ao sincronizar carrinho']
      };
    }
  }, []);

  // Validar carrinho antes do checkout
  const validateCartBeforeCheckout = useCallback(async (cartId: string): Promise<CartValidationResult> => {
    try {
      console.log('🔍 Validando carrinho antes do checkout:', cartId);
      
      const { data, error } = await supabase.rpc('validate_cart_before_checkout', {
        cart_id_param: cartId
      });

      if (error) {
        console.error('❌ Erro ao validar carrinho:', error);
        throw error;
      }

      const result = data?.[0] || { 
        is_valid: false, 
        error_message: 'Erro na validação', 
        unavailable_items: [] 
      };
      
      console.log('✅ Validação concluída:', {
        isValid: result.is_valid || false,
        errorMessage: result.error_message || 'Erro na validação',
        unavailableItemsCount: result.unavailable_items?.length || 0
      });
      
      return {
        isValid: result.is_valid || false,
        errorMessage: result.error_message || 'Erro na validação',
        unavailableItems: result.unavailable_items || []
      };
    } catch (error) {
      console.error('❌ Erro na validação:', error);
      return {
        isValid: false,
        errorMessage: error instanceof Error ? error.message : 'Erro ao validar carrinho',
        unavailableItems: []
      };
    }
  }, []);

  // Verificar disponibilidade de itens específicos do carrinho
  const checkCheckoutAvailability = useCallback(async (cartItemIds: string[]): Promise<{
    allAvailable: boolean;
    unavailableItems: any[];
    message: string;
  }> => {
    try {
      console.log('🔍 Verificando disponibilidade dos itens:', cartItemIds);
      
      if (cartItemIds.length === 0) {
        return {
          allAvailable: true,
          unavailableItems: [],
          message: 'Carrinho vazio'
        };
      }

      const { data, error } = await supabase.rpc('check_checkout_availability', {
        cart_items_ids: cartItemIds
      });

      if (error) {
        console.error('❌ Erro ao verificar disponibilidade:', error);
        throw error;
      }

      console.log('✅ Verificação de disponibilidade concluída:', data);
      
      return {
        allAvailable: data?.allAvailable || false,
        unavailableItems: data?.unavailableItems || [],
        message: data?.message || 'Verificação concluída'
      };
    } catch (error) {
      console.error('❌ Erro na verificação de disponibilidade:', error);
      return {
        allAvailable: false,
        unavailableItems: [],
        message: error instanceof Error ? error.message : 'Erro ao verificar disponibilidade'
      };
    }
  }, []);

  return { 
    syncCartAvailability, 
    validateCartBeforeCheckout, 
    checkCheckoutAvailability 
  };
}
