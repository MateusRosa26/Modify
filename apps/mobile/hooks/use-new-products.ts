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

      // Query para produtos novidades (PLUS/PRO das últimas 24h + fallback)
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
          seller_profiles!inner (
            user_id,
            users!inner (
              subscription_plan,
              active_subscription:user_subscriptions!user_id(
                status,
                plan:subscription_plans(slug, name)
              )
            )
          ),
          product_images (
            id,
            image,
            alt_text,
            is_primary
          )
        `)
        .eq('status', 'ACTIVE')
        .in('seller_profiles.users.active_subscription.plan.slug', ['plus', 'premium'])
        .gte('published_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('published_at', { ascending: false })
        .limit(10);

      if (queryError) throw queryError;

      let finalProducts = data || [];

      // Se não há produtos das últimas 24h, buscar produtos mais recentes PLUS/PRO
      if (finalProducts.length < 10) {
        const { data: fallbackData } = await supabase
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
            seller_profiles!inner (
              user_id,
              users!inner (
                subscription_plan
              )
            ),
            product_images (
              id,
              image,
              alt_text,
              is_primary
            )
          `)
          .eq('status', 'ACTIVE')
          .in('seller_profiles.users.active_subscription.plan.slug', ['plus', 'premium'])
          .order('published_at', { ascending: false })
          .limit(10 - finalProducts.length);

        if (fallbackData) {
          finalProducts = [...finalProducts, ...fallbackData];
        }
      }

      // Se ainda não há produtos PLUS/PRO, buscar produtos mais recentes (fallback final)
      if (finalProducts.length < 10) {
        const { data: generalData } = await supabase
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
            seller_profiles!inner (
              user_id,
              users!inner (
                subscription_plan
              )
            ),
            product_images (
              id,
              image,
              alt_text,
              is_primary
            )
          `)
          .eq('status', 'ACTIVE')
          .order('published_at', { ascending: false })
          .limit(10 - finalProducts.length);

        if (generalData) {
          finalProducts = [...finalProducts, ...generalData];
        }
      }

      // Mapear dados para interface
      const mappedProducts = finalProducts.map(product => ({
        ...product,
        subscription_plan: 'FREE', // Fallback seguro - trigger manterá users.subscription_plan atualizado
        images: product.product_images || []
      }));

      setProducts(mappedProducts);
    } catch (err) {
      console.error('Erro ao buscar produtos novidades:', err);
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
