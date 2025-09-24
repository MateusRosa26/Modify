// =====================================================
// HOOK: useProductExclusivity
// Sistema de exclusividade de produtos
// =====================================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

interface ProductExclusivity {
  id: string;
  productId: string;
  exclusivityType: 'open_collection' | 'unique_piece' | 'drop' | 'on_demand' | 'upcycling';
  displayTag: string;
  isHighlighted: boolean;
  allowRestock: boolean;
  maxQuantity: number | null;
  deliveryDays: number | null;
  createdAt: string;
  updatedAt: string;
}

interface ExclusivityConfig {
  exclusivityType: 'open_collection' | 'unique_piece' | 'drop' | 'on_demand' | 'upcycling';
  displayTag: string;
  isHighlighted: boolean;
  allowRestock: boolean;
  maxQuantity?: number;
  deliveryDays?: number;
}

interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

interface RestockRules {
  canRestock: boolean;
  maxQuantity: number | null;
  deliveryDays: number | null;
}

interface UseProductExclusivityReturn {
  exclusivity: ProductExclusivity | null;
  isLoading: boolean;
  error: string | null;
  
  // Operações de exclusividade
  setExclusivity: (type: string, config: ExclusivityConfig) => Promise<void>;
  updateExclusivity: (config: Partial<ExclusivityConfig>) => Promise<void>;
  removeExclusivity: () => Promise<void>;
  
  // Verificações de regras
  canRestock: () => boolean;
  getMaxQuantity: () => number | null;
  getDeliveryDays: () => number | null;
  shouldHighlight: () => boolean;
  
  // Validações
  validateStockRules: (quantity: number) => ValidationResult;
  checkRestockRules: () => RestockRules;
}

export function useProductExclusivity(productId: string): UseProductExclusivityReturn {
  const [exclusivity, setExclusivityState] = useState<ProductExclusivity | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Carregar exclusividade do produto
  const loadExclusivity = useCallback(async () => {
    if (!productId) return;

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('product_exclusivity')
        .select('*')
        .eq('product_id', productId)
        .single();

      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }

      if (data) {
        const mappedExclusivity: ProductExclusivity = {
          id: data.id,
          productId: data.product_id,
          exclusivityType: data.exclusivity_type,
          displayTag: data.display_tag,
          isHighlighted: data.is_highlighted,
          allowRestock: data.allow_restock,
          maxQuantity: data.max_quantity,
          deliveryDays: data.delivery_days,
          createdAt: data.created_at,
          updatedAt: data.updated_at
        };

        setExclusivityState(mappedExclusivity);
      } else {
        setExclusivityState(null);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar exclusividade');
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  // Definir exclusividade
  const setExclusivity = useCallback(async (type: string, config: ExclusivityConfig) => {
    try {
      const { data, error: setError } = await supabase
        .from('product_exclusivity')
        .upsert({
          product_id: productId,
          exclusivity_type: type,
          display_tag: config.displayTag,
          is_highlighted: config.isHighlighted,
          allow_restock: config.allowRestock,
          max_quantity: config.maxQuantity || null,
          delivery_days: config.deliveryDays || null,
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (setError) throw setError;

      if (data) {
        const mappedExclusivity: ProductExclusivity = {
          id: data.id,
          productId: data.product_id,
          exclusivityType: data.exclusivity_type,
          displayTag: data.display_tag,
          isHighlighted: data.is_highlighted,
          allowRestock: data.allow_restock,
          maxQuantity: data.max_quantity,
          deliveryDays: data.delivery_days,
          createdAt: data.created_at,
          updatedAt: data.updated_at
        };

        setExclusivityState(mappedExclusivity);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao definir exclusividade');
    }
  }, [productId]);

  // Atualizar exclusividade
  const updateExclusivity = useCallback(async (config: Partial<ExclusivityConfig>) => {
    if (!exclusivity) return;

    try {
      const updateData: any = {
        updated_at: new Date().toISOString()
      };

      if (config.displayTag !== undefined) updateData.display_tag = config.displayTag;
      if (config.isHighlighted !== undefined) updateData.is_highlighted = config.isHighlighted;
      if (config.allowRestock !== undefined) updateData.allow_restock = config.allowRestock;
      if (config.maxQuantity !== undefined) updateData.max_quantity = config.maxQuantity;
      if (config.deliveryDays !== undefined) updateData.delivery_days = config.deliveryDays;

      const { data, error: updateError } = await supabase
        .from('product_exclusivity')
        .update(updateData)
        .eq('id', exclusivity.id)
        .select()
        .single();

      if (updateError) throw updateError;

      if (data) {
        const mappedExclusivity: ProductExclusivity = {
          id: data.id,
          productId: data.product_id,
          exclusivityType: data.exclusivity_type,
          displayTag: data.display_tag,
          isHighlighted: data.is_highlighted,
          allowRestock: data.allow_restock,
          maxQuantity: data.max_quantity,
          deliveryDays: data.delivery_days,
          createdAt: data.created_at,
          updatedAt: data.updated_at
        };

        setExclusivityState(mappedExclusivity);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar exclusividade');
    }
  }, [exclusivity]);

  // Remover exclusividade
  const removeExclusivity = useCallback(async () => {
    if (!exclusivity) return;

    try {
      const { error: deleteError } = await supabase
        .from('product_exclusivity')
        .delete()
        .eq('id', exclusivity.id);

      if (deleteError) throw deleteError;

      setExclusivityState(null);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover exclusividade');
    }
  }, [exclusivity]);

  // Verificar se pode re-estocar
  const canRestock = useCallback((): boolean => {
    return exclusivity?.allowRestock || false;
  }, [exclusivity]);

  // Obter quantidade máxima
  const getMaxQuantity = useCallback((): number | null => {
    return exclusivity?.maxQuantity || null;
  }, [exclusivity]);

  // Obter dias de entrega
  const getDeliveryDays = useCallback((): number | null => {
    return exclusivity?.deliveryDays || null;
  }, [exclusivity]);

  // Verificar se deve destacar
  const shouldHighlight = useCallback((): boolean => {
    return exclusivity?.isHighlighted || false;
  }, [exclusivity]);

  // Validar regras de estoque
  const validateStockRules = useCallback((quantity: number): ValidationResult => {
    const errors: string[] = [];

    if (!exclusivity) {
      return { isValid: true, errors: [] };
    }

    // Verificar quantidade máxima
    if (exclusivity.maxQuantity && quantity > exclusivity.maxQuantity) {
      errors.push(`Quantidade máxima permitida: ${exclusivity.maxQuantity}`);
    }

    // Verificar regras específicas por tipo
    switch (exclusivity.exclusivityType) {
      case 'unique_piece':
        if (quantity > 1) {
          errors.push('Peça única: apenas 1 unidade permitida');
        }
        break;
      
      case 'drop':
        if (exclusivity.maxQuantity && quantity > exclusivity.maxQuantity) {
          errors.push(`Drop limitado: máximo ${exclusivity.maxQuantity} unidades`);
        }
        break;
      
      case 'on_demand':
        if (quantity <= 0) {
          errors.push('Sob demanda: quantidade deve ser maior que 0');
        }
        break;
      
      case 'upcycling':
        if (quantity <= 0) {
          errors.push('Upcycling: quantidade deve ser maior que 0');
        }
        break;
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }, [exclusivity]);

  // Verificar regras de re-estoque
  const checkRestockRules = useCallback((): RestockRules => {
    if (!exclusivity) {
      return {
        canRestock: true,
        maxQuantity: null,
        deliveryDays: null
      };
    }

    return {
      canRestock: exclusivity.allowRestock,
      maxQuantity: exclusivity.maxQuantity,
      deliveryDays: exclusivity.deliveryDays
    };
  }, [exclusivity]);

  // Carregar exclusividade ao montar
  useEffect(() => {
    loadExclusivity();
  }, [loadExclusivity]);

  return {
    exclusivity,
    isLoading,
    error,
    setExclusivity,
    updateExclusivity,
    removeExclusivity,
    canRestock,
    getMaxQuantity,
    getDeliveryDays,
    shouldHighlight,
    validateStockRules,
    checkRestockRules
  };
}
