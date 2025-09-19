import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface RecommendedProduct {
  id: string;
  name: string;
  price: number;
  sale_price?: number;
  status: string;
  is_featured: boolean;
  published_at: string | null;
  sales_count: number;
  favorites_count: number;
  views_count: number;
  category_id: string;
  seller_id: string;
  rating?: number;
  recommendation_score?: number;
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }>;
}

export function useRecommendedProducts() {
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRecommendedProducts();
  }, []);

  const fetchRecommendedProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Query para produtos recomendados (algoritmo simples)
      const { data, error: queryError } = await supabase
        .from('products')
        .select(`
          id,
          name,
          price,
          sale_price,
          status,
          is_featured,
          published_at,
          sales_count,
          favorites_count,
          views_count,
          category_id,
          seller_id,
          product_images (
            id,
            image,
            alt_text,
            is_primary
          )
        `)
        .eq('status', 'ACTIVE')
        .order('sales_count', { ascending: false })
        .limit(20);

      if (queryError) throw queryError;

      // Buscar ratings dos produtos
      const productIds = data?.map(p => p.id) || [];
      const { data: reviewsData } = await supabase
        .from('product_reviews')
        .select('product_id, rating')
        .in('product_id', productIds);

      // Calcular rating médio por produto
      const productRatings = new Map<string, number>();
      if (reviewsData) {
        reviewsData.forEach(review => {
          const existing = productRatings.get(review.product_id);
          if (existing) {
            productRatings.set(review.product_id, (existing + review.rating) / 2);
          } else {
            productRatings.set(review.product_id, review.rating);
          }
        });
      }

      // Calcular recommendation_score e filtrar produtos com alta avaliação
      const productsWithScore = (data || [])
        .map(product => {
          const rating = productRatings.get(product.id) || 0;
          const sales = product.sales_count || 0;
          
          // Fórmula: (rating × 0.7) + (sales × 0.3)
          // Prioriza produtos com alta avaliação
          const recommendation_score = (rating * 0.7) + (sales * 0.3);
          
          return {
            ...product,
            rating,
            recommendation_score,
            images: product.product_images || []
          };
        })
        .filter(product => product.rating >= 4.0 || product.sales_count > 0) // Apenas produtos com rating >= 4.0 ou com vendas
        .sort((a, b) => b.recommendation_score - a.recommendation_score)
        .slice(0, 4); // Apenas 4 produtos recomendados

      setProducts(productsWithScore);
    } catch (err) {
      console.error('Erro ao buscar produtos recomendados:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchRecommendedProducts();
  };

  return {
    products,
    loading,
    error,
    refetch
  };
}