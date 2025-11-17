import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthSupabase } from './use-auth-supabase';

export interface OrderReview {
  id: string;
  product_id: string;
  rating: number;
  content: string;
  created_at: string;
  product: {
    id: string;
    name: string;
    images: string[];
  };
}

export function useOrderReviews(orderId: string) {
  return useQuery({
    queryKey: ['order-reviews', orderId],
    queryFn: async (): Promise<OrderReview[]> => {
      if (!orderId) return [];

      const { data, error } = await supabase
        .from('product_reviews')
        .select(`
          id,
          product_id,
          rating,
          content,
          created_at,
          product:products(id, name, images)
        `)
        .eq('order_id', orderId)
        .eq('is_approved', true);

      if (error) throw error;
      return data || [];
    },
    enabled: !!orderId,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useCreateOrderReview() {
  const queryClient = useQueryClient();
  const { user } = useAuthSupabase();

  return useMutation({
    mutationFn: async ({ 
      orderId, 
      productId, 
      rating, 
      content,
      qualityRating,
      fitRating,
      satisfactionRating
    }: { 
      orderId: string; 
      productId: string; 
      rating: number; 
      content: string;
      qualityRating: number;
      fitRating: number;
      satisfactionRating: number;
    }) => {
      // Validar autenticação
      if (!user?.id) {
        const error = new Error('Usuário não autenticado. Faça login para enviar uma avaliação.');
        console.error('❌ Erro de autenticação ao criar avaliação:', error);
        throw error;
      }

      // Log para debug
      console.log('📝 Criando avaliação:', {
        userId: user.id,
        orderId,
        productId,
        rating,
        qualityRating,
        fitRating,
        satisfactionRating,
        hasContent: !!content?.trim()
      });

      const now = new Date().toISOString();
      
      const { data, error } = await supabase
        .from('product_reviews')
        .insert({
          user_id: user.id, // ✅ CRÍTICO: Campo obrigatório e necessário para RLS
          order_id: orderId,
          product_id: productId,
          rating,
          content: content.trim(),
          quality_rating: qualityRating,
          fit_rating: fitRating,
          satisfaction_rating: satisfactionRating,
          is_verified_purchase: true,
          is_approved: true,
          created_at: now, // ✅ Campo obrigatório (NOT NULL)
          updated_at: now  // ✅ Campo obrigatório (NOT NULL)
        })
        .select()
        .single();

      if (error) {
        // Log detalhado do erro
        console.error('❌ Erro ao criar avaliação:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
          userId: user.id,
          productId,
          orderId
        });
        throw error;
      }

      console.log('✅ Avaliação criada com sucesso:', data.id);
      return data;
    },
    onSuccess: (_, variables) => {
      // Invalidar cache das avaliações do pedido
      queryClient.invalidateQueries({ queryKey: ['order-reviews', variables.orderId] });
      
      // Invalidar cache do rating da loja (precisa buscar o seller_id)
      queryClient.invalidateQueries({ queryKey: ['seller-rating-optimized'] });
      
      // Invalidar cache das avaliações do produto
      queryClient.invalidateQueries({ queryKey: ['product-reviews', variables.productId] });
    },
  });
}
