// Hook customizado para produtos novos (últimos 7 dias, apenas PRO e PLUS, prioridade PRO)
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { ProductBase } from './base';

export interface NewProduct extends ProductBase {
  subscription_plan: string;
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }>;
}

export function useNewProducts() {
  const { data: products = [], isLoading, error, refetch } = useQuery({
    queryKey: ['new-products'],
    queryFn: async () => {
      // Calcular data de 7 dias atrás
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      // Query base para buscar produtos
      const baseSelect = `
        id,
        name,
        description,
        price,
        sale_price,
        status,
        is_featured,
        stock_quantity,
        track_inventory,
        total_stock,
        is_in_stock,
        gender,
        cuidados_conservacao,
        tipo_estampa,
        size_data,
        color_data,
        color_images,
        color_variants,
        created_at,
        updated_at,
        published_at,
        seller_id,
        category_id,
        discount_type,
        discount_value,
        discount_valid_until,
        discount_created_at,
        sales_count,
        views_count,
        favorites_count,
        categories:category_id(
          id,
          name,
          slug
        ),
        seller:seller_id(
          id,
          brand_name,
          is_verified,
          user_id
        ),
        images:product_images(
          id,
          image,
          alt_text,
          is_primary
        ),
        quality:product_quality(
          id,
          finishing_points,
          performance_points,
          construction_points,
          grammage_points,
          total_points,
          is_verified,
          quality_levels:quality_level_id(
            id,
            name,
            description,
            display_name
          ),
          fabric_matrix:fabric_id(
            id,
            name,
            description,
            fabric_type,
            display_name
          ),
          finishing:product_quality_finishing(
            id,
            finishing_id,
            quality_finishing(id, name, display_name, description)
          ),
          performance:product_quality_performance(
            id,
            performance_id,
            quality_performance(id, name, display_name, description)
          ),
          construction:product_quality_construction(
            id,
            construction_id,
            quality_construction(id, name, display_name, description)
          )
        ),
        size_table:size_chart_id(
          id,
          name,
          sizes
        ),
        inventory:product_inventory(
          id,
          size_name,
          color_name,
          quantity,
          available_quantity,
          is_active,
          size_table_id,
          subcategory_size_table_id,
          standard_color_id,
          seller_custom_color_id
        )
      `;

      // 1. Buscar produtos dos últimos 7 dias
      const { data: productsLast7Days, error: productsError } = await supabase
        .from('products')
        .select(baseSelect)
        .eq('status', 'ACTIVE')
        .gte('published_at', sevenDaysAgo.toISOString())
        .not('published_at', 'is', null)
        .order('published_at', { ascending: false })
        .limit(200);

      if (productsError) {
        throw productsError;
      }

      // 2. Buscar subscription_plan dos sellers
      const allProducts = productsLast7Days || [];
      const sellerUserIds = [...new Set(allProducts.map(p => p.seller?.user_id).filter(Boolean))];
      
      let subscriptionPlanMap = new Map<string, string>();
      if (sellerUserIds.length > 0) {
        const { data: usersData, error: usersError } = await supabase
          .from('users')
          .select('id, subscription_plan')
          .in('id', sellerUserIds);

        if (!usersError && usersData) {
          subscriptionPlanMap = new Map(
            usersData.map(user => [user.id, user.subscription_plan || 'FREE'])
          );
        }
      }

      // 3. Filtrar apenas PRO e PLUS dos últimos 7 dias
      const filteredLast7Days = allProducts
        .map(product => ({
          ...product,
          subscription_plan: subscriptionPlanMap.get(product.seller?.user_id || '') || 'FREE',
        }))
        .filter(product => {
          const plan = product.subscription_plan;
          return plan === 'PRO' || plan === 'PLUS' || plan === 'PREMIUM';
        });

      // 4. Ordenar: PRO primeiro, depois PLUS, depois por published_at DESC
      filteredLast7Days.sort((a, b) => {
        const planA = a.subscription_plan === 'PREMIUM' ? 'PRO' : a.subscription_plan;
        const planB = b.subscription_plan === 'PREMIUM' ? 'PRO' : b.subscription_plan;
        
        if (planA === 'PRO' && planB !== 'PRO') return -1;
        if (planA !== 'PRO' && planB === 'PRO') return 1;
        
        const dateA = new Date(a.published_at || a.created_at).getTime();
        const dateB = new Date(b.published_at || b.created_at).getTime();
        return dateB - dateA;
      });

      // 5. Se tiver menos de 10 produtos, buscar fallback (produtos mais antigos)
      if (filteredLast7Days.length < 10) {
        const needed = 10 - filteredLast7Days.length;
        const existingIds = new Set(filteredLast7Days.map(p => p.id));

        // Buscar produtos mais antigos que NÃO são dos últimos 7 dias
        const { data: fallbackProducts, error: fallbackError } = await supabase
          .from('products')
          .select(baseSelect)
          .eq('status', 'ACTIVE')
          .lt('published_at', sevenDaysAgo.toISOString())
          .not('published_at', 'is', null)
          .order('published_at', { ascending: false })
          .limit(200);

        if (!fallbackError && fallbackProducts) {
          // Buscar subscription_plan dos sellers do fallback
          const fallbackSellerUserIds = [...new Set(fallbackProducts.map(p => p.seller?.user_id).filter(Boolean))];
          let fallbackSubscriptionPlanMap = subscriptionPlanMap; // Reutilizar o map existente
          
          const newSellerIds = fallbackSellerUserIds.filter(id => !subscriptionPlanMap.has(id));
          if (newSellerIds.length > 0) {
            const { data: fallbackUsersData, error: fallbackUsersError } = await supabase
              .from('users')
              .select('id, subscription_plan')
              .in('id', newSellerIds);

            if (!fallbackUsersError && fallbackUsersData) {
              fallbackUsersData.forEach(user => {
                fallbackSubscriptionPlanMap.set(user.id, user.subscription_plan || 'FREE');
              });
            }
          }

          // Mapear produtos do fallback com subscription_plan
          const mappedFallback = fallbackProducts
            .map(product => ({
              ...product,
              subscription_plan: fallbackSubscriptionPlanMap.get(product.seller?.user_id || '') || 'FREE',
            }))
            .filter(product => !existingIds.has(product.id));

          // Separar PRO/PLUS e FREE
          const proPlusFallback = mappedFallback.filter(p => {
            const plan = p.subscription_plan;
            return plan === 'PRO' || plan === 'PLUS' || plan === 'PREMIUM';
          });
          
          const freeFallback = mappedFallback.filter(p => {
            const plan = p.subscription_plan;
            return plan !== 'PRO' && plan !== 'PLUS' && plan !== 'PREMIUM';
          });

          // Ordenar PRO/PLUS: PRO primeiro, depois PLUS, depois por data
          proPlusFallback.sort((a, b) => {
            const planA = a.subscription_plan === 'PREMIUM' ? 'PRO' : a.subscription_plan;
            const planB = b.subscription_plan === 'PREMIUM' ? 'PRO' : b.subscription_plan;
            
            if (planA === 'PRO' && planB !== 'PRO') return -1;
            if (planA !== 'PRO' && planB === 'PRO') return 1;
            
            const dateA = new Date(a.published_at || a.created_at).getTime();
            const dateB = new Date(b.published_at || b.created_at).getTime();
            return dateB - dateA;
          });

          // Ordenar FREE por data
          freeFallback.sort((a, b) => {
            const dateA = new Date(a.published_at || a.created_at).getTime();
            const dateB = new Date(b.published_at || b.created_at).getTime();
            return dateB - dateA;
          });

          // Primeiro tentar completar com PRO/PLUS
          let additionalProducts = proPlusFallback.slice(0, needed);
          
          // Se não tiver PRO/PLUS suficientes, completar com FREE
          if (additionalProducts.length < needed) {
            const remaining = needed - additionalProducts.length;
            additionalProducts = [...additionalProducts, ...freeFallback.slice(0, remaining)];
          }

          return [...filteredLast7Days, ...additionalProducts];
        }
      }

      // 6. Retornar produtos (10 ou mais dos últimos 7 dias, ou menos se não houver fallback)
      return filteredLast7Days;
    },
  });

  return {
    products: products as NewProduct[],
    loading: isLoading,
    error: error?.message || null,
    refetch,
  };
}
