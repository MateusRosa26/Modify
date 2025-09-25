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

      // Query direta com imagens incluídas (filtrando no backend)
      const { data: productsData, error: productsError } = await supabase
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
          seller:seller_profiles!seller_id(
            id,
            subscription:public_seller_subscriptions!seller_id(
              subscription_plan,
              is_active
            )
          ),
          images:product_images(
            id,
            image,
            alt_text,
            is_primary
          )
        `)
        .eq('status', 'ACTIVE')
        .not('published_at', 'is', null)
        .eq('seller.subscription.subscription_plan', 'PREMIUM')
        .eq('seller.subscription.is_active', true)
        .order('published_at', { ascending: false })
        .limit(10);

      if (productsError) {
        console.error('❌ Erro ao buscar produtos:', productsError);
        throw productsError;
      }

      // Produtos já filtrados no backend
      const filteredProducts = productsData || [];

      console.log(`✅ ${filteredProducts.length} produtos PREMIUM/PLUS/PRO encontrados`);

      // Mapear dados para interface
      const mappedProducts = filteredProducts.map(product => ({
        ...product,
        subscription_plan: (product.seller as any)?.subscription?.[0]?.subscription_plan || 'FREE',
        images: product.images || []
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