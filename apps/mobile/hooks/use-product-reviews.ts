import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';

export interface ProductReview {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  content: string;
  quality_rating: number | null;
  fit_rating: number | null;
  satisfaction_rating: number | null;
  is_verified_purchase: boolean;
  is_approved: boolean;
  created_at: string;
  user: {
    id: string;
    first_name: string | null;
    last_name: string | null;
  } | null;
}

export function useProductReviews(productId: string) {
  return useQuery({
    queryKey: ['product-reviews', productId],
    queryFn: async (): Promise<ProductReview[]> => {
      if (!productId) return [];

      const { data, error } = await supabase
        .from('product_reviews')
        .select(`
          id,
          product_id,
          user_id,
          rating,
          content,
          quality_rating,
          fit_rating,
          satisfaction_rating,
          is_verified_purchase,
          is_approved,
          created_at,
          user:users!user_id(
            id,
            first_name,
            last_name
          )
        `)
        .eq('product_id', productId)
        .eq('is_approved', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Erro ao buscar avaliações do produto:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!productId,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

