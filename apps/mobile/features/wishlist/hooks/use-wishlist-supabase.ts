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
      console.log('🔍 [WISHLIST DEBUG] Query executando. User ID:', user?.id);
      if (!user?.id) {
        console.log('⚠️ [WISHLIST DEBUG] Usuário não autenticado');
        return [];
      }

      console.log('📡 [WISHLIST DEBUG] Fazendo query no Supabase...');
      const { data, error } = await supabase
        .from('wishlist_items')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ [WISHLIST DEBUG] Erro ao buscar wishlist:', error);
        throw error;
      }

      console.log('✅ [WISHLIST DEBUG] Dados recebidos do Supabase:', data?.length || 0, 'itens');

      // Converter dados do Supabase para formato compatível
      const converted = (data || []).map(item => ({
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

      console.log('🔄 [WISHLIST DEBUG] Itens convertidos:', converted.length);
      return converted;
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos (cacheTime foi renomeado para gcTime)
  });

  // Adicionar item à wishlist
  const addItem = useMutation({
    mutationFn: async (item: WishlistItem) => {
      console.log('📝 [WISHLIST DEBUG] addItem chamado com:', JSON.stringify(item, null, 2));
      console.log('👤 [WISHLIST DEBUG] User ID:', user?.id);
      
      if (!user?.id) {
        console.error('❌ [WISHLIST DEBUG] Usuário não autenticado!');
        throw new Error('Usuário não autenticado');
      }

      const itemToUpsert = {
        user_id: user.id,
        item_type: item.type || 'product',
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
      };

      console.log('💾 [WISHLIST DEBUG] Dados para upsert:', JSON.stringify(itemToUpsert, null, 2));

      const { data, error } = await supabase
        .from('wishlist_items')
        .upsert(itemToUpsert)
        .select();

      if (error) {
        console.error('❌ [WISHLIST DEBUG] Erro ao adicionar à wishlist:', error);
        console.error('❌ [WISHLIST DEBUG] Detalhes do erro:', JSON.stringify(error, null, 2));
        throw error;
      }

      console.log('✅ [WISHLIST DEBUG] Item adicionado com sucesso:', data);
    },
    onSuccess: () => {
      console.log('🔄 [WISHLIST DEBUG] onSuccess chamado, invalidando queries...');
      queryClient.invalidateQueries({ queryKey: ['wishlist', user?.id] });
    },
    onError: (error) => {
      console.error('❌ [WISHLIST DEBUG] onError na mutation:', error);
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
