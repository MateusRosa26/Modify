import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface TrendingProduct {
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
  trending_score?: number;
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }>;
}

export function useTrendingProducts() {
  const [products, setProducts] = useState<TrendingProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTrendingProducts();
  }, []);

  const fetchTrendingProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      // Query para produtos em alta com cálculo de trending_score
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

      // Buscar ratings dos produtos (mesmo que vazio, prepara para futuro)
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

      // Calcular trending_score e ordenar
      const productsWithScore = (data || []).map(product => {
        const rating = productRatings.get(product.id) || 0;
        const sales = product.sales_count || 0;
        const views = product.views_count || 0;
        
        // Fórmula: (rating × 0.5) + (sales × 0.3) + (views × 0.2)
        // Rating (50%) > Vendas (30%) > Views (20%)
        const trending_score = (rating * 0.5) + (sales * 0.3) + (views * 0.2);
        
        return {
          ...product,
          rating,
          trending_score,
          images: product.product_images || []
        };
      }).sort((a, b) => b.trending_score - a.trending_score);

      setProducts(productsWithScore);
    } catch (err) {
      console.error('Erro ao buscar produtos em alta:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchTrendingProducts();
  };

  return {
    products,
    loading,
    error,
    refetch
  };
}
