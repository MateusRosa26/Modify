import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface AllProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  sale_price: number | null;
  short_description: string | null;
  status: string;
  is_featured: boolean;
  is_upcycled: boolean;
  product_type: string;
  condition: string;
  stock_quantity: number | null;
  gender: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  sales_count: number;
  favorites_count: number;
  views_count: number;
  // Relacionamentos
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  brand?: {
    id: string;
    name: string;
    logo: string | null;
  } | null;
  size_table?: {
    id: string;
    name: string;
  } | null;
  images?: {
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }[];
  seller?: {
    id: string;
    brand_name: string;
    profile_image: string | null;
    bio: string | null;
    average_rating: number;
    total_orders: number;
  } | null;
}

interface ProductFilters {
  gender?: string | null;
  categoryId?: string | null;
  subcategoryId?: string | null;
}

// Cache para evitar queries desnecessárias
const productsCache = new Map<string, AllProduct[]>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

export function useAllProducts(filters?: ProductFilters, onLoadingChange?: (loading: boolean) => void) {
  const [products, setProducts] = useState<AllProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Memoizar os filtros para evitar re-renders desnecessários
  const memoizedFilters = useMemo(() => filters, [
    filters?.gender,
    filters?.categoryId,
    filters?.subcategoryId
  ]);

  // Função otimizada para buscar produtos
  const fetchAllProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      onLoadingChange?.(true);
      setError(null);

      // Criar chave de cache baseada nos filtros
      const cacheKey = JSON.stringify(memoizedFilters || {});
      
      // Verificar cache primeiro
      if (productsCache.has(cacheKey)) {
        const cachedData = productsCache.get(cacheKey);
        if (cachedData) {
          console.log('🚀 Usando cache para produtos');
          setProducts(cachedData);
          setIsLoading(false);
          return;
        }
      }

      console.log('🛍️ Buscando produtos com filtros:', memoizedFilters);

        let query = supabase
          .from('products')
          .select(`
            id,
            name,
            description,
            price,
            sale_price,
            short_description,
            status,
            is_featured,
            is_upcycled,
            product_type,
            condition,
            stock_quantity,
            gender,
            created_at,
            updated_at,
            published_at,
            sales_count,
            favorites_count,
            views_count,
            category:product_categories!category_id(
              id,
              name,
              slug
            ),
            brand:brands(
              id,
              name,
              logo
            ),
            size_table:category_size_tables!size_chart_id(
              id,
              name
            ),
            images:product_images(
              id,
              image,
              alt_text,
              is_primary
            ),
            seller:seller_profiles(
              id,
              brand_name,
              profile_image,
              bio,
              average_rating,
              total_orders
            )
          `)
          .eq('status', 'ACTIVE')
          .not('published_at', 'is', null);

        // Aplicar filtros
        if (memoizedFilters?.gender) {
          query = query.eq('gender', memoizedFilters.gender);
        }

        if (memoizedFilters?.categoryId) {
          query = query.eq('category_id', memoizedFilters.categoryId);
        }

        if (memoizedFilters?.subcategoryId) {
          query = query.eq('subcategory_id', memoizedFilters.subcategoryId);
        }

        const { data: productsData, error: productsError } = await query
          .order('published_at', { ascending: false })
          .limit(50); // Limitar a 50 produtos para melhor performance

        if (productsError) {
          console.error('❌ Erro ao buscar produtos:', productsError);
          throw productsError;
        }

        console.log(`✅ ${productsData?.length || 0} produtos encontrados`);

        // Mapear dados para interface
        const mappedProducts = (productsData || []).map(product => ({
          ...product,
          category: product.category?.[0] || null,
          brand: product.brand?.[0] || null,
          size_table: product.size_table?.[0] || null,
          images: product.images || [],
          seller: product.seller?.[0] || null,
        })) as AllProduct[];

        // Salvar no cache
        productsCache.set(cacheKey, mappedProducts);
        
        // Limpar cache antigo (manter apenas os últimos 10)
        if (productsCache.size > 10) {
          const firstKey = productsCache.keys().next().value;
          productsCache.delete(firstKey);
        }

        setProducts(mappedProducts);
      } catch (err) {
        console.error('❌ Erro ao buscar produtos:', err);
        setError(err instanceof Error ? err : new Error('Erro desconhecido'));
      } finally {
        setIsLoading(false);
        onLoadingChange?.(false);
      }
    }, [memoizedFilters, onLoadingChange]);

  useEffect(() => {
    // Debounce para evitar queries excessivas
    const timeoutId = setTimeout(() => {
      fetchAllProducts();
    }, 300); // 300ms de debounce

    return () => clearTimeout(timeoutId);
  }, [memoizedFilters, fetchAllProducts]);

  return {
    products,
    isLoading,
    error,
  };
}
