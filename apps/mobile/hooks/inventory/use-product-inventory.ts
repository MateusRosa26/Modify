// =====================================================
// HOOK: useProductInventory
// Gerenciar estoque de um produto específico
// =====================================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

interface ProductInventoryItem {
  id: string;
  productId: string;
  sizeId: string | null;
  colorId: string | null;
  sizeName: string;
  colorName: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  isActive: boolean;
}

interface UseProductInventoryReturn {
  inventory: ProductInventoryItem[];
  totalStock: number;
  availableStock: number;
  reservedStock: number;
  isLoading: boolean;
  error: string | null;
  
  // Operações de estoque
  updateStock: (sizeId: string, colorId: string, quantity: number) => Promise<void>;
  reserveStock: (sizeId: string, colorId: string, quantity: number) => Promise<void>;
  releaseStock: (sizeId: string, colorId: string, quantity: number) => Promise<void>;
  sellStock: (sizeId: string, colorId: string, quantity: number, orderId: string) => Promise<void>;
  
  // Verificações de disponibilidade
  isSizeAvailable: (sizeId: string) => boolean;
  isColorAvailable: (colorId: string) => boolean;
  isCombinationAvailable: (sizeId: string, colorId: string) => boolean;
  getAvailableQuantity: (sizeId: string, colorId: string) => number;
  
  // Atualizações automáticas
  refreshInventory: () => Promise<void>;
  syncWithSales: () => Promise<void>;
}

export function useProductInventory(productId: string): UseProductInventoryReturn {
  const [inventory, setInventory] = useState<ProductInventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calcular totais
  const totalStock = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const availableStock = inventory.reduce((sum, item) => sum + item.availableQuantity, 0);
  const reservedStock = inventory.reduce((sum, item) => sum + item.reservedQuantity, 0);

  // Carregar estoque do produto
  const loadInventory = useCallback(async () => {
    if (!productId) {
      console.log('⚠️ useProductInventory: No productId provided');
      return;
    }

    console.log('🔄 useProductInventory: Loading inventory for productId:', productId);
    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('product_inventory')
        .select(`
          id,
          product_id,
          size_table_id,
          subcategory_size_table_id,
          size_name,
          standard_color_id,
          seller_custom_color_id,
          color_name,
          quantity,
          reserved_quantity,
          available_quantity,
          is_active,
          standard_colors(name, hex_code),
          seller_custom_colors(name, hex_code)
        `)
        .eq('product_id', productId)
        .eq('is_active', true)
        .order('size_name', { ascending: true })
        .order('color_name', { ascending: true });

      console.log('📊 useProductInventory: Raw query result:', {
        productId,
        dataLength: data?.length || 0,
        data: data,
        error: fetchError
      });

      if (fetchError) {
        console.error('❌ useProductInventory: Query error:', fetchError);
        throw fetchError;
      }

      const mappedInventory: ProductInventoryItem[] = data?.map(item => {
        // ✅ CORREÇÃO: Usar campos diretos da tabela product_inventory
        const sizeName = item.size_name || 'N/A';
        
        // ✅ Obter nome da cor de standard_colors ou seller_custom_colors, ou usar color_name como fallback
        const colorName = item.standard_colors?.name || 
                         item.seller_custom_colors?.name || 
                         item.color_name || 
                         'N/A';
        
        console.log('📦 Mapping inventory item:', {
          id: item.id,
          sizeName,
          colorName,
          standardColor: item.standard_colors,
          customColor: item.seller_custom_colors,
          colorNameFallback: item.color_name,
          availableQuantity: item.available_quantity
        });
        
        return {
          id: item.id,
          productId: item.product_id,
          sizeId: item.size_table_id || item.subcategory_size_table_id,
          colorId: item.standard_color_id || item.seller_custom_color_id,
          sizeName,
          colorName,
          quantity: item.quantity,
          reservedQuantity: item.reserved_quantity,
          availableQuantity: item.available_quantity,
          isActive: item.is_active
        };
      }) || [];

      console.log('✅ useProductInventory: Mapped inventory:', {
        productId,
        mappedCount: mappedInventory.length,
        mappedInventory: mappedInventory.map(item => ({
          id: item.id,
          size: item.sizeName,
          color: item.colorName,
          available: item.availableQuantity
        }))
      });

      setInventory(mappedInventory);

    } catch (err) {
      console.error('❌ useProductInventory: Error loading inventory:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar estoque');
    } finally {
      setIsLoading(false);
    }
  }, [productId]);

  // Atualizar estoque
  const updateStock = useCallback(async (sizeId: string, colorId: string, quantity: number) => {
    try {
      const { error: updateError } = await supabase
        .from('product_inventory')
        .update({ 
          quantity,
          updated_at: new Date().toISOString()
        })
        .eq('product_id', productId)
        .or(`size_table_id.eq.${sizeId},subcategory_size_table_id.eq.${sizeId}`)
        .or(`standard_color_id.eq.${colorId},seller_custom_color_id.eq.${colorId}`);

      if (updateError) throw updateError;

      await loadInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar estoque');
    }
  }, [productId, loadInventory]);

  // Reservar estoque
  const reserveStock = useCallback(async (sizeId: string, colorId: string, quantity: number) => {
    try {
      const { error: reserveError } = await supabase
        .rpc('reserve_inventory', {
          product_id: productId,
          size_id: sizeId,
          color_id: colorId,
          quantity,
          expires_in_minutes: 15
        });

      if (reserveError) throw reserveError;

      await loadInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao reservar estoque');
    }
  }, [productId, loadInventory]);

  // Liberar estoque
  const releaseStock = useCallback(async (sizeId: string, colorId: string, quantity: number) => {
    try {
      const { error: releaseError } = await supabase
        .from('product_inventory')
        .update({ 
          reserved_quantity: supabase.raw('reserved_quantity - ?', [quantity]),
          updated_at: new Date().toISOString()
        })
        .eq('product_id', productId)
        .or(`size_table_id.eq.${sizeId},subcategory_size_table_id.eq.${sizeId}`)
        .or(`standard_color_id.eq.${colorId},seller_custom_color_id.eq.${colorId}`);

      if (releaseError) throw releaseError;

      await loadInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao liberar estoque');
    }
  }, [productId, loadInventory]);

  // Vender estoque
  const sellStock = useCallback(async (sizeId: string, colorId: string, quantity: number, orderId: string) => {
    try {
      const { error: sellError } = await supabase
        .rpc('process_inventory_sale', {
          product_id: productId,
          size_id: sizeId,
          color_id: colorId,
          quantity,
          order_id: orderId
        });

      if (sellError) throw sellError;

      await loadInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao processar venda');
    }
  }, [productId, loadInventory]);

  // Verificar se tamanho está disponível
  const isSizeAvailable = useCallback((sizeId: string): boolean => {
    return inventory.some(item => 
      (item.sizeId === sizeId) && 
      item.isActive && 
      item.availableQuantity > 0
    );
  }, [inventory]);

  // Verificar se cor está disponível
  const isColorAvailable = useCallback((colorId: string): boolean => {
    return inventory.some(item => 
      (item.colorId === colorId) && 
      item.isActive && 
      item.availableQuantity > 0
    );
  }, [inventory]);

  // Verificar se combinação está disponível
  const isCombinationAvailable = useCallback((sizeId: string, colorId: string): boolean => {
    return inventory.some(item => 
      (item.sizeId === sizeId) && 
      (item.colorId === colorId) && 
      item.isActive && 
      item.availableQuantity > 0
    );
  }, [inventory]);

  // Obter quantidade disponível
  const getAvailableQuantity = useCallback((sizeId: string, colorId: string): number => {
    const item = inventory.find(i => 
      (i.sizeId === sizeId) && (i.colorId === colorId)
    );
    return item?.availableQuantity || 0;
  }, [inventory]);

  // Atualizar estoque
  const refreshInventory = useCallback(async () => {
    await loadInventory();
  }, [loadInventory]);

  // Sincronizar com vendas
  const syncWithSales = useCallback(async () => {
    try {
      // Buscar transações recentes
      const { data: transactions } = await supabase
        .from('inventory_transactions')
        .select('*')
        .eq('product_id', productId)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      if (transactions && transactions.length > 0) {
        await loadInventory();
      }
    } catch (err) {
      console.error('Erro ao sincronizar com vendas:', err);
    }
  }, [productId, loadInventory]);

  // Carregar estoque ao montar - só se houver productId válido
  useEffect(() => {
    if (productId) {
    loadInventory();
    } else {
      // Limpar inventário quando não há productId
      setInventory([]);
      setIsLoading(false);
      setError(null);
    }
  }, [productId, loadInventory]);

  return {
    inventory,
    totalStock,
    availableStock,
    reservedStock,
    isLoading,
    error,
    updateStock,
    reserveStock,
    releaseStock,
    sellStock,
    isSizeAvailable,
    isColorAvailable,
    isCombinationAvailable,
    getAvailableQuantity,
    refreshInventory,
    syncWithSales
  };
}
