// =====================================================
// HOOK: useStockValidation
// Validação unificada de estoque para checkout
// =====================================================

import { useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  image?: string;
}

interface StockValidationResult {
  isValid: boolean;
  unavailableItems: {
    name: string;
    reason: string;
    availableQuantity: number;
    requestedQuantity: number;
  }[];
  errors: string[];
}

interface UseStockValidationReturn {
  validateCartStock: (items: CartItem[]) => Promise<StockValidationResult>;
  validateItemStock: (item: CartItem) => Promise<{
    isAvailable: boolean;
    reason?: string;
    availableQuantity: number;
  }>;
}

export function useStockValidation(): UseStockValidationReturn {
  
  // Mapear nomes para IDs das tabelas
  const mapNamesToIds = useCallback(async (productId: string, sizeName?: string, colorName?: string) => {
    let sizeId = null;
    let colorId = null;

    try {
      if (sizeName) {
        const { data: sizeData, error: sizeError } = await supabase
          .from('product_inventory')
          .select('size_table_id, subcategory_size_table_id')
          .eq('product_id', productId)
          .eq('size_name', sizeName)
          .limit(1)
          .single();
        
        if (sizeError) {
          console.warn(`⚠️ Tamanho "${sizeName}" não encontrado para produto ${productId}:`, sizeError);
        } else {
          sizeId = sizeData?.size_table_id || sizeData?.subcategory_size_table_id;
        }
      }

      if (colorName) {
        const { data: colorData, error: colorError } = await supabase
          .from('product_inventory')
          .select('standard_color_id, seller_custom_color_id')
          .eq('product_id', productId)
          .eq('color_name', colorName)
          .limit(1)
          .single();
        
        if (colorError) {
          console.warn(`⚠️ Cor "${colorName}" não encontrada para produto ${productId}:`, colorError);
        } else {
          colorId = colorData?.standard_color_id || colorData?.seller_custom_color_id;
        }
      }
    } catch (error) {
      console.error('❌ Erro ao mapear nomes para IDs:', error);
    }

    return { sizeId, colorId };
  }, []);

  // Validar estoque de um item específico
  const validateItemStock = useCallback(async (item: CartItem) => {
    try {
      const { sizeId, colorId } = await mapNamesToIds(item.productId, item.size, item.color);

      // Verificar se tamanho/cor foram encontrados
      if (item.size && !sizeId) {
        return {
          isAvailable: false,
          reason: `Tamanho "${item.size}" não disponível para este produto`,
          availableQuantity: 0
        };
      }

      if (item.color && !colorId) {
        return {
          isAvailable: false,
          reason: `Cor "${item.color}" não disponível para este produto`,
          availableQuantity: 0
        };
      }

      const { data: availability, error: availabilityError } = await supabase
        .rpc('check_availability', {
          p_product_id: item.productId,
          p_size_id: sizeId,
          p_color_id: colorId,
          p_quantity: item.quantity
        });

      if (availabilityError) {
        console.error(`❌ Erro ao verificar disponibilidade do item ${item.name}:`, availabilityError);
        return {
          isAvailable: false,
          reason: `Erro ao verificar disponibilidade: ${availabilityError.message}`,
          availableQuantity: 0
        };
      }

      // ✅ VALIDAÇÃO RIGOROSA - NÃO PERMITIR ITENS INDISPONÍVEIS
      const isAvailable = availability?.isAvailable || false;
      const availableQuantity = availability?.availableQuantity || 0;
      const reason = availability?.reason || 'Indisponível';

      // Verificação adicional: se a quantidade disponível é menor que a solicitada
      if (availableQuantity < item.quantity) {
        return {
          isAvailable: false,
          reason: `Estoque insuficiente. Disponível: ${availableQuantity}, Solicitado: ${item.quantity}`,
          availableQuantity
        };
      }

      return {
        isAvailable,
        reason: isAvailable ? 'Disponível' : reason,
        availableQuantity
      };

    } catch (error) {
      console.error(`❌ Erro ao processar item ${item.name}:`, error);
      return {
        isAvailable: false,
        reason: 'Erro ao processar item',
        availableQuantity: 0
      };
    }
  }, [mapNamesToIds]);

  // Validar estoque de todos os itens do carrinho
  const validateCartStock = useCallback(async (items: CartItem[]): Promise<StockValidationResult> => {
    const unavailableItems: StockValidationResult['unavailableItems'] = [];
    const errors: string[] = [];

    try {
      for (const item of items) {
        const validation = await validateItemStock(item);
        
        if (!validation.isAvailable) {
          unavailableItems.push({
            name: item.name,
            reason: validation.reason || 'Indisponível',
            availableQuantity: validation.availableQuantity,
            requestedQuantity: item.quantity
          });
          
          errors.push(`${item.name}: ${validation.reason || 'Indisponível'}`);
        }
      }

      return {
        isValid: unavailableItems.length === 0,
        unavailableItems,
        errors
      };

    } catch (error) {
      console.error('❌ Erro na validação de estoque:', error);
      return {
        isValid: false,
        unavailableItems,
        errors: ['Erro na validação de estoque']
      };
    }
  }, [validateItemStock]);

  return {
    validateCartStock,
    validateItemStock
  };
}
