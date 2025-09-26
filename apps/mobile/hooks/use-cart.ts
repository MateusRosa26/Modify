// =====================================================
// HOOK: useCart
// Gerenciar carrinho com integração ao sistema de estoque
// =====================================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAnalyticsUnified } from './use-analytics-unified';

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

export function useCart(): UseCartReturn {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { trackCartAdd } = useAnalyticsUnified();

  // Carregar carrinho do usuário
  const loadCart = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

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
          is_available,
          availability_reason,
          reservation_id,
          added_at,
          products(name, images)
        `)
        .eq('cart_id', cartData.id)
        .order('added_at', { ascending: false });

      if (itemsError) throw itemsError;

      const mappedItems: CartItem[] = cartItems?.map(item => ({
        id: item.id,
        productId: item.product_id,
        name: (item.products as any)?.name || 'Produto',
        price: item.unit_price,
        quantity: item.quantity,
        size: item.selected_size,
        color: item.selected_color,
        image: Array.isArray((item.products as any)?.images) ? (item.products as any).images[0] : undefined,
        isAvailable: item.is_available,
        availabilityReason: item.availability_reason,
        reservationId: item.reservation_id,
        addedAt: item.added_at
      })) || [];

      setItems(mappedItems);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar carrinho');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Adicionar item ao carrinho
  const addItem = useCallback(async (item: Omit<CartItem, 'id' | 'addedAt' | 'isAvailable' | 'availabilityReason' | 'reservationId'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      // Verificar disponibilidade
      const { data: availability, error: availabilityError } = await supabase
        .rpc('check_availability', {
          product_id: item.productId,
          size_id: item.size,
          color_id: item.color,
          quantity: item.quantity
        });

      if (availabilityError) throw availabilityError;

      // Buscar ou criar carrinho
      let { data: cart, error: cartError } = await supabase
        .from('carts')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (cartError && cartError.code === 'PGRST116') {
        const { data: newCart, error: createCartError } = await supabase
          .from('carts')
          .insert({ 
            user_id: user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select()
          .single();

        if (createCartError) throw createCartError;
        cart = newCart;
      } else if (cartError) {
        throw cartError;
      }

      // Adicionar item ao carrinho
      const { data: cartItem, error: addError } = await supabase
        .from('cart_items')
        .insert({
          cart_id: cart.id,
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.price,
          total_price: item.price * item.quantity,
          selected_size: item.size,
          selected_color: item.color,
          is_available: availability?.isAvailable || false,
          availability_reason: availability?.reason || 'Disponível',
          added_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (addError) throw addError;

      // Atualizar estado local
      const newItem: CartItem = {
        id: cartItem.id,
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        image: item.image,
        isAvailable: availability?.isAvailable || false,
        availabilityReason: availability?.reason,
        addedAt: cartItem.added_at
      };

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

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar item ao carrinho');
    }
  }, [trackCartAdd]);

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
  }, [removeItem]);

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
