import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export interface PublicSellerListItem {
  id: string;
  user_id: string;
  brand_name: string | null; // Campo real da tabela
  bio: string | null;
  profile_image: string | null; // Campo real da tabela
  average_rating: number; // Campo real da tabela
  total_orders: number; // Campo real da tabela
  lead_time_days: number; // Campo real da tabela
  created_at: string;
  updated_at: string;
  tags?: string[]; // Tags do vendedor
  // Dados do usuário relacionado
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    subscription_plan: 'FREE' | 'PLUS' | 'PRO';
  } | null;
}

export function usePublicSellers() {
  const {
    data: sellers,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["public-sellers-list"],
    queryFn: async (): Promise<PublicSellerListItem[]> => {
      console.log("🔍 Buscando lista de vendedores públicos");

      // Buscar todos os seller_profiles com dados do usuário incluindo subscription_plan e tags
      const { data: sellersData, error: sellersError } = await supabase
        .from("seller_profiles")
        .select(
          `
          id,
          user_id,
          brand_name,
          bio,
          profile_image,
          average_rating,
          total_orders,
          lead_time_days,
          created_at,
          updated_at,
          user:users!user_id(
            id,
            email,
            first_name,
            last_name,
            subscription_plan,
            active_subscription:user_subscriptions!user_id(
              status,
              plan:subscription_plans(slug, name)
            )
          ),
          tags:seller_profile_tags(
            tag_value
          )
        `
        )
        .eq("is_active", true) // Apenas vendedores ativos
        .order("average_rating", { ascending: false }) // Ordenar por rating
        .order("total_orders", { ascending: false }); // Depois por pedidos

      if (sellersError) {
        console.error("❌ Erro ao buscar vendedores:", sellersError);
        throw new Error("Erro ao buscar lista de vendedores");
      }

      const sellers = (sellersData || []) as any[];
      console.log(`✅ ${sellers.length} vendedores encontrados`);
      console.log("🔍 Estrutura dos dados:", sellers[0]);

      // Processar tags para cada seller
      const processedSellers = sellers.map(seller => ({
        ...seller,
        tags: seller.tags?.map((tag: any) => tag.tag_value).filter(Boolean) || []
      }));

      return processedSellers;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  return {
    sellers,
    isLoading,
    error,
    refetch,
  };
}
