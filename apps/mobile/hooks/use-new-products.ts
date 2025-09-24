import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface NewProduct {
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
  subscription_plan: string;
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }>;
}

export function useNewProducts() {
  const [products, setProducts] = useState<NewProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNewProducts();
  }, []);

  const fetchNewProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🆕 Buscando produtos novidades...');

      // Query otimizada usando função RPC
      const { data: productsData, error: productsError } = await supabase
        .rpc('get_new_products_optimized', {
          p_subscription_plans: ['PREMIUM', 'PLUS', 'PRO'],
          p_published_only: true,
          p_limit: 10,
          p_offset: 0
        });

      if (productsError) {
        console.error('❌ Erro ao buscar produtos:', productsError);
        throw productsError;
      }

      console.log(`✅ ${productsData?.length || 0} produtos PREMIUM/PLUS encontrados`);

      // Mapear dados para interface
      const mappedProducts = (productsData || []).map(product => ({
        ...product,
        subscription_plan: product.subscription_plan || 'FREE',
        images: [] // RPC não retorna imagens por enquanto
      }));

      setProducts(mappedProducts);
    } catch (err) {
      console.error('❌ Erro ao buscar produtos novidades:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchNewProducts();
  };

  return {
    products,
    loading,
    error,
    refetch
  };
}