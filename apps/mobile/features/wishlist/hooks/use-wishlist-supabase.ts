// Hook para integração com Supabase - mantém interface compatível
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../../lib/supabase";
import { useAuthSupabase } from "../../../hooks/use-auth-supabase";
import { WishlistItem, WishlistType } from "../types/wishlist";

// Hook principal com Supabase
export const useWishlistSupabase = () => {
  const { user } = useAuthSupabase();
  const queryClient = useQueryClient();
  const [selectedType, setSelectedType] = useState<WishlistType>('product');

  // Buscar itens da wishlist
  const { data: items = [], isLoading, error, refetch } = useQuery({
    queryKey: ['wishlist', user?.id],
    queryFn: async (): Promise<WishlistItem[]> => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('wishlist_items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar wishlist:', error);
        throw error;
      }

      // Converter dados do Supabase para formato compatível
      return (data || []).map(item => ({
        id: item.item_id,
        name: item.item_data.name,
        price: item.item_data.price,
        image: item.item_data.image || item.item_data.avatar,
        type: item.item_type,
        rating: item.item_data.rating,
        reviewCount: item.item_data.reviewCount,
        bio: item.item_data.bio,
        avatar: item.item_data.avatar,
        color: item.item_data.color,
        size: item.item_data.size
      }));
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos (cacheTime foi renomeado para gcTime)
  });

  // Adicionar item à wishlist
  const addItem = useMutation({
    mutationFn: async (item: WishlistItem) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('wishlist_items')
        .upsert({
          user_id: user.id,
          item_type: item.type,
          item_id: item.id,
          item_data: {
            name: item.name,
            price: item.price,
            image: item.image,
            rating: item.rating,
            reviewCount: item.reviewCount,
            bio: item.bio,
            avatar: item.avatar,
            color: item.color,
            size: item.size
          }
        });

      if (error) {
        console.error('Erro ao adicionar à wishlist:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist', user?.id] });
    }
  });

  // Remover item da wishlist
  const removeItem = useMutation({
    mutationFn: async (itemId: string) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('wishlist_items')
        .delete()
        .eq('user_id', user.id)
        .eq('item_id', itemId);

      if (error) {
        console.error('Erro ao remover da wishlist:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist', user?.id] });
    }
  });

  // Verificar se item está na wishlist
  const isInWishlist = (itemId: string): boolean => {
    return (items as WishlistItem[]).some(item => item.id === itemId);
  };

  // Filtrar itens por tipo
  const getItemsByType = (type: WishlistType): WishlistItem[] => {
    return (items as WishlistItem[]).filter(item => item.type === type);
  };

  return {
    items,
    addItem: addItem.mutate,
    removeItem: removeItem.mutate,
    isInWishlist,
    getItemsByType,
    isLoading,
    error,
    refetch,
    selectedType,
    setSelectedType
  };
};
