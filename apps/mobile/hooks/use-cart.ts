// =====================================================
// HOOK: useCart
// Gerenciar carrinho com integração ao sistema de estoque
// =====================================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAnalyticsUnified } from './use-analytics-unified';
import { generateSessionId } from './use-analytics-consent';
import { useCartContext } from '../contexts/CartContext';

interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  image?: string;
  isAvailable: boolean;
  availabilityReason?: string;
  reservationId?: string;
  addedAt: string;
  inventoryId?: string; // ✅ Novo campo para variant_id
}

interface UseCartReturn {
  items: CartItem[];
  isLoading: boolean;
  error: string | null;
  
  // Operações do carrinho
  addItem: (item: Omit<CartItem, 'id' | 'addedAt' | 'isAvailable' | 'availabilityReason' | 'reservationId'>) => Promise<void>;
  removeItem: (id: string, size?: string, color?: string) => Promise<void>;
  updateQuantity: (id: string, quantity: number, size?: string, color?: string) => Promise<void>;
  clearCart: () => Promise<void>;
  
  // Verificações de disponibilidade
  checkItemAvailability: (item: CartItem) => Promise<boolean>;
  validateCart: () => Promise<{ isValid: boolean; errors: string[]; unavailableItems: CartItem[] }>;
  
  // Integração com estoque
  syncWithInventory: () => Promise<void>;
  refreshAvailability: () => Promise<void>;
  
  // Totais
  getTotalItems: () => number;
  getTotalPrice: () => number;
  getAvailableItems: () => CartItem[];
  getUnavailableItems: () => CartItem[];
}

// Hook interno (usado pelo Context)
export function useCartInternal(): UseCartReturn {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { trackCartAdd } = useAnalyticsUnified();

  // Carregar carrinho do usuário
  const loadCart = useCallback(async () => {
    console.log('🔄 loadCart called');
    setIsLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('❌ No user found, skipping cart load');
        return;
      }
      console.log('👤 Loading cart for user:', user.id);

      const { data: cartData, error: cartError } = await supabase
        .from('carts')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (cartError && cartError.code !== 'PGRST116') {
        throw cartError;
      }

      if (!cartData) return;

      const { data: cartItems, error: itemsError } = await supabase
        .from('cart_items')
        .select(`
          id,
          product_id,
          quantity,
          unit_price,
          total_price,
          selected_size,
          selected_color,
          inventory_id,
          is_available,
          availability_reason,
          reservation_id,
          added_at,
          products(name, product_images(image, is_primary))
        `)
        .eq('cart_id', cartData.id)
        .order('added_at', { ascending: false });

      if (itemsError) throw itemsError;

      const mappedItems: CartItem[] = cartItems?.map(item => {
        const product = item.products as any;
        let image = undefined;
        
        // Extrair imagem principal do produto
        if (product?.product_images && Array.isArray(product.product_images)) {
          // Buscar imagem principal primeiro
          const primaryImage = product.product_images.find((img: any) => img.is_primary);
          if (primaryImage?.image) {
            image = primaryImage.image;
          } else if (product.product_images[0]?.image) {
            // Se não há imagem principal, usar a primeira
            image = product.product_images[0].image;
          }
        }
        
        return {
          id: item.id,
          productId: item.product_id,
          name: product?.name || 'Produto',
          price: item.unit_price,
          quantity: item.quantity,
          size: item.selected_size,
          color: item.selected_color,
          image: image,
          isAvailable: item.is_available,
          availabilityReason: item.availability_reason,
          reservationId: item.reservation_id,
          addedAt: item.added_at,
          inventoryId: item.inventory_id // ✅ Novo campo
        };
      }) || [];

      setItems(mappedItems);
      console.log('✅ Cart loaded successfully, items:', mappedItems.length);

    } catch (err) {
      console.error('❌ Error loading cart:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar carrinho');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Adicionar item ao carrinho
  const addItem = useCallback(async (item: Omit<CartItem, 'id' | 'addedAt' | 'isAvailable' | 'availabilityReason' | 'reservationId'>) => {
    console.log('🛒 addItem called with:', item);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');
      console.log('👤 User authenticated:', user.id);

      // ✅ VALIDAÇÕES DE LIMITE NO FRONTEND
      const MAX_TOTAL_ITEMS = 25; // Limite total de itens no carrinho
      const MAX_ITEMS_PER_PRODUCT = 5; // Limite por produto

      // Verificar limite total do carrinho
      const currentTotalItems = items.reduce((sum, item) => sum + item.quantity, 0);
      if (currentTotalItems + item.quantity > MAX_TOTAL_ITEMS) {
        throw new Error(`Limite de ${MAX_TOTAL_ITEMS} itens no carrinho atingido`);
      }

      // Verificar limite por produto (mesmo produto + tamanho + cor)
      const existingItem = items.find(existingItem => 
        existingItem.productId === item.productId &&
        existingItem.size === item.size &&
        existingItem.color === item.color
      );

      if (existingItem) {
        const newTotalQuantity = existingItem.quantity + item.quantity;
        if (newTotalQuantity > MAX_ITEMS_PER_PRODUCT) {
          throw new Error(`Limite de ${MAX_ITEMS_PER_PRODUCT} unidades por produto atingido`);
        }
      } else if (item.quantity > MAX_ITEMS_PER_PRODUCT) {
        throw new Error(`Limite de ${MAX_ITEMS_PER_PRODUCT} unidades por produto atingido`);
      }

      console.log('✅ Frontend validations passed');

      // ✅ CORREÇÃO: Buscar inventory_id com correspondência real de nomes
      let inventoryId = null;
      let sizeId = null;
      let colorId = null;

      // Buscar o registro de inventory - os nomes já estão na tabela
      const { data: inventoryData, error: inventoryError } = await supabase
        .from('product_inventory')
        .select(`
          id,
          size_table_id,
          subcategory_size_table_id,
          size_name,
          standard_color_id,
          seller_custom_color_id,
          color_name,
          available_quantity,
          quantity
        `)
        .eq('product_id', item.productId)
        .eq('is_active', true);

      if (inventoryError) {
        console.error('❌ Error fetching inventory:', inventoryError);
        throw inventoryError;
      }

      console.log('🔍 Inventory data:', inventoryData);
      console.log('🎯 Looking for:', { size: item.size, color: item.color });

      // Encontrar o registro que corresponde ao size e color selecionados
      const matchingInventory = inventoryData?.find(inv => {
        // Verificar tamanho - usar campo direto da tabela (case-insensitive)
        const sizeMatches = !item.size || 
          (inv.size_name && inv.size_name.toLowerCase().trim() === item.size.toLowerCase().trim());
        
        // Verificar cor - usar campo direto da tabela (case-insensitive)
        const colorMatches = !item.color || 
          (inv.color_name && inv.color_name.toLowerCase().trim() === item.color.toLowerCase().trim());
        
        console.log('🔍 Checking inventory:', {
          inventoryId: inv.id,
          sizeName: inv.size_name,
          colorName: inv.color_name,
          sizeNameNormalized: inv.size_name?.toLowerCase().trim(),
          colorNameNormalized: inv.color_name?.toLowerCase().trim(),
          selectedSizeNormalized: item.size?.toLowerCase().trim(),
          selectedColorNormalized: item.color?.toLowerCase().trim(),
          sizeMatches,
          colorMatches,
          selectedSize: item.size,
          selectedColor: item.color
        });
        
        return sizeMatches && colorMatches;
      });

      if (matchingInventory) {
        inventoryId = matchingInventory.id;
        sizeId = matchingInventory.size_table_id || matchingInventory.subcategory_size_table_id;
        colorId = matchingInventory.standard_color_id || matchingInventory.seller_custom_color_id;
        
        console.log('✅ Inventory found:', {
          inventoryId,
          sizeId,
          colorId,
          availableQuantity: matchingInventory.available_quantity,
          matchedSize: matchingInventory.size_name,
          matchedColor: matchingInventory.color_name
        });
      } else {
        console.warn('⚠️ No matching inventory found for:', {
          productId: item.productId,
          size: item.size,
          color: item.color,
          availableInventories: inventoryData?.map(inv => ({
            id: inv.id,
            size: inv.size_name,
            color: inv.color_name
          }))
        });
      }

      // Verificar disponibilidade
      console.log('🔍 Checking availability for:', { productId: item.productId, sizeId, colorId, quantity: item.quantity });
      const { data: availability, error: availabilityError } = await supabase
        .rpc('check_availability', {
          p_color_id: colorId || null,
          p_product_id: item.productId,
          p_quantity: item.quantity,
          p_size_id: sizeId || null
        });

      if (availabilityError) {
        console.error('❌ Availability check failed:', availabilityError);
        throw availabilityError;
      }
      console.log('✅ Availability check passed:', availability);

      // Buscar ou criar carrinho
      console.log('🛒 Looking for existing cart...');
      let { data: cart, error: cartError } = await supabase
        .from('carts')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (cartError && cartError.code === 'PGRST116') {
        console.log('🛒 No cart found, creating new one...');
        const { data: newCart, error: createCartError } = await supabase
          .from('carts')
          .insert({ 
            user_id: user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single();

        if (createCartError) {
          console.error('❌ Failed to create cart:', createCartError);
          throw createCartError;
        }
        cart = newCart;
        console.log('✅ Cart created:', cart.id);
      } else if (cartError) {
        console.error('❌ Cart error:', cartError);
        throw cartError;
      } else {
        console.log('✅ Found existing cart:', cart.id);
      }

      // ✅ NOVA ABORDAGEM: Usar função add_to_cart corrigida
      console.log('🛒 Adding item to cart using add_to_cart function:', {
        product_id: item.productId,
        size_id: sizeId,
        color_id: colorId,
        quantity: item.quantity,
        user_id: user.id
      });
      
      const { data: addResult, error: addError } = await supabase.rpc('add_to_cart', {
        product_id: item.productId,
        size_id: sizeId,
        color_id: colorId,
        quantity: item.quantity,
        user_id: user.id,
        client_request_id: generateSessionId()
      });

      if (addError) {
        console.error('❌ Failed to add item to cart:', addError);
        throw addError;
      }

      if (!addResult.success) {
        console.error('❌ Add to cart failed:', addResult.error);
        throw new Error(addResult.error || 'Erro ao adicionar item ao carrinho');
      }

      console.log('✅ Item added to cart successfully:', addResult);

      // Atualizar estado local
      const newItem: CartItem = {
        id: addResult.cartItemId,
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: addResult.sizeName || item.size,
        color: addResult.colorName || item.color,
        image: item.image,
        isAvailable: true, // A função já valida disponibilidade
        availabilityReason: 'Disponível',
        addedAt: new Date().toISOString(),
        inventoryId: addResult.inventoryId // ✅ Novo campo
      };

      // Atualizar estado local imediatamente para UX responsiva
      setItems(prev => [...prev, newItem]);

      // 🎯 TRACKING DE ANALYTICS: Cart Add
      try {
        // Buscar seller_id do produto
        const { data: product } = await supabase
          .from('products')
          .select('seller_id')
          .eq('id', item.productId)
          .single();

        if (product?.seller_id) {
          await trackCartAdd(item.productId, product.seller_id, item.quantity, {
            price: item.price,
            total: item.price * item.quantity,
            size: item.size,
            color: item.color
          });
        }
      } catch (trackError) {
        console.warn('Analytics tracking failed:', trackError);
        // Não falhar a operação por erro de tracking
      }

      // Recarregar carrinho do banco para garantir consistência
      console.log('🔄 Reloading cart from database...');
      await loadCart();
      console.log('✅ Cart reloaded successfully');

    } catch (err) {
      console.error('❌ Error in addItem:', err);
      setError(err instanceof Error ? err.message : 'Erro ao adicionar item ao carrinho');
    }
  }, [trackCartAdd, loadCart, items]);

  // Remover item do carrinho
  const removeItem = useCallback(async (id: string, size?: string, color?: string) => {
    try {
      const { error: removeError } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', id);

      if (removeError) throw removeError;

      setItems(prev => prev.filter(item => item.id !== id));

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover item do carrinho');
    }
  }, []);

  // Atualizar quantidade
  const updateQuantity = useCallback(async (id: string, quantity: number, size?: string, color?: string) => {
    try {
      if (quantity <= 0) {
        await removeItem(id, size, color);
        return;
      }

      // ✅ VALIDAÇÕES DE LIMITE NO FRONTEND
      const MAX_TOTAL_ITEMS = 25; // Limite total de itens no carrinho
      const MAX_ITEMS_PER_PRODUCT = 5; // Limite por produto

      const currentItem = items.find(item => item.id === id);
      if (!currentItem) return;

      // Calcular nova quantidade total do carrinho
      const currentTotalItems = items.reduce((sum, item) => sum + item.quantity, 0);
      const quantityDifference = quantity - currentItem.quantity;
      const newTotalItems = currentTotalItems + quantityDifference;

      if (newTotalItems > MAX_TOTAL_ITEMS) {
        throw new Error(`Limite de ${MAX_TOTAL_ITEMS} itens no carrinho atingido`);
      }

      // Verificar limite por produto
      if (quantity > MAX_ITEMS_PER_PRODUCT) {
        throw new Error(`Limite de ${MAX_ITEMS_PER_PRODUCT} unidades por produto atingido`);
      }

      console.log('✅ Frontend validations passed for updateQuantity');

      const { error: updateError } = await supabase
        .from('cart_items')
        .update({ 
          quantity,
          total_price: quantity * (items.find(item => item.id === id)?.price || 0)
        })
        .eq('id', id);

      if (updateError) throw updateError;

      setItems(prev => prev.map(item => 
        item.id === id 
          ? { ...item, quantity }
          : item
      ));

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar quantidade');
    }
  }, [removeItem, items]);

  // Limpar carrinho
  const clearCart = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: cart } = await supabase
        .from('carts')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (cart) {
        await supabase
          .from('cart_items')
          .delete()
          .eq('cart_id', cart.id);
      }

      setItems([]);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao limpar carrinho');
    }
  }, []);

  // Verificar disponibilidade de item
  const checkItemAvailability = useCallback(async (item: CartItem): Promise<boolean> => {
    try {
      const { data: availability, error: availabilityError } = await supabase
        .rpc('check_availability', {
          product_id: item.productId,
          size_id: item.size,
          color_id: item.color,
          quantity: item.quantity
        });

      if (availabilityError) throw availabilityError;

      return availability?.isAvailable || false;
    } catch (err) {
      console.error('Erro ao verificar disponibilidade:', err);
      return false;
    }
  }, []);

  // Validar carrinho
  const validateCart = useCallback(async (): Promise<{ isValid: boolean; errors: string[]; unavailableItems: CartItem[] }> => {
    const errors: string[] = [];
    const unavailableItems: CartItem[] = [];

    try {
      for (const item of items) {
        const isAvailable = await checkItemAvailability(item);
        if (!isAvailable) {
          unavailableItems.push(item);
          errors.push(`Item ${item.name}: Indisponível`);
        }
      }

      if (items.length === 0) {
        errors.push('Carrinho vazio');
      }

      return {
        isValid: errors.length === 0,
        errors,
        unavailableItems
      };

    } catch (err) {
      return {
        isValid: false,
        errors: [err instanceof Error ? err.message : 'Erro ao validar carrinho'],
        unavailableItems
      };
    }
  }, [items, checkItemAvailability]);

  // Sincronizar com estoque
  const syncWithInventory = useCallback(async () => {
    try {
      for (const item of items) {
        const isAvailable = await checkItemAvailability(item);
        
        if (item.isAvailable !== isAvailable) {
          await supabase
            .from('cart_items')
            .update({ 
              is_available: isAvailable,
              availability_reason: isAvailable ? 'Disponível' : 'Indisponível'
            })
            .eq('id', item.id);

          setItems(prev => prev.map(cartItem => 
            cartItem.id === item.id 
              ? { ...cartItem, isAvailable }
              : cartItem
          ));
        }
      }
    } catch (err) {
      console.error('Erro ao sincronizar com estoque:', err);
    }
  }, [items, checkItemAvailability]);

  // Atualizar disponibilidade
  const refreshAvailability = useCallback(async () => {
    await syncWithInventory();
  }, [syncWithInventory]);

  // Obter total de itens
  const getTotalItems = useCallback((): number => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  // Obter preço total
  const getTotalPrice = useCallback((): number => {
    return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [items]);

  // Obter itens disponíveis
  const getAvailableItems = useCallback((): CartItem[] => {
    return items.filter(item => item.isAvailable);
  }, [items]);

  // Obter itens indisponíveis
  const getUnavailableItems = useCallback((): CartItem[] => {
    return items.filter(item => !item.isAvailable);
  }, [items]);

  // Carregar carrinho ao montar
  useEffect(() => {
    console.log('🚀 useCart mounted, loading cart...');
    loadCart();
  }, [loadCart]);

  return {
    items,
    isLoading,
    error,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    checkItemAvailability,
    validateCart,
    syncWithInventory,
    refreshAvailability,
    getTotalItems,
    getTotalPrice,
    getAvailableItems,
    getUnavailableItems
  };
}

// Hook público (usa Context para estado compartilhado)
export function useCart(): UseCartReturn {
  return useCartContext();
}
