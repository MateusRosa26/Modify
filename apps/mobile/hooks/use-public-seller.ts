import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export interface PublicSeller {
  id: string;
  user_id: string;
  brand_name: string | null; // Campo real da tabela
  bio: string | null;
  profile_image: string | null; // Campo real da tabela
  cover_image: string | null; // Campo real da tabela
  average_rating: number; // Campo real da tabela
  total_reviews: number; // Campo real da tabela
  total_orders: number; // Campo real da tabela
  lead_time_days: number; // Campo real da tabela
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Dados do usuário relacionado
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
  } | null;
  // Tags do vendedor
  tags?: Array<{
    id: string;
    value: string;
    label: string;
    color: string;
    background_color: string;
  }>;
}

export function usePublicSeller(sellerId: string) {
  const {
    data: seller,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["public-seller", sellerId],
    queryFn: async (): Promise<PublicSeller> => {
      console.log("🔍 Buscando dados do vendedor público:", sellerId);

      const { data: sellerData, error: sellerError } = await supabase
        .from("seller_profiles")
        .select(
          `
          id,
          user_id,
          brand_name,
          bio,
          profile_image,
          cover_image,
          average_rating,
          total_reviews,
          total_orders,
          lead_time_days,
          is_verified,
          is_active,
          created_at,
          updated_at,
          user:users!user_id(
            id,
            email,
            first_name,
            last_name
          )
        `
        )
        .eq("id", sellerId)
        .eq("is_active", true)
        .single();

      if (sellerError) {
        console.error("❌ Erro ao buscar vendedor:", sellerError);
        throw new Error("Erro ao buscar dados do vendedor");
      }

      if (!sellerData) {
        throw new Error("Vendedor não encontrado");
      }

      // Buscar tags do vendedor
      console.log("🔍 Buscando tags para seller_profile_id:", sellerData.id);
      
      const { data: tagsData, error: tagsError } = await supabase
        .from("seller_profile_tags")
        .select(`
          tag_value
        `)
        .eq("seller_profile_id", sellerData.id);

      console.log("📊 Tags data:", tagsData);
      console.log("❌ Tags error:", tagsError);

      let tagsWithDetails = [];
      if (tagsData && tagsData.length > 0) {
        // Buscar detalhes das tags
        const tagValues = tagsData.map(tag => tag.tag_value);
        console.log("🏷️ Tag values:", tagValues);
        
        const { data: tagDetailsData, error: tagDetailsError } = await supabase
          .from("seller_tags")
          .select("id, value, label, color, background_color")
          .in("value", tagValues);

        console.log("📋 Tag details data:", tagDetailsData);
        console.log("❌ Tag details error:", tagDetailsError);
        
        tagsWithDetails = tagDetailsData || [];
      } else {
        console.log("⚠️ Nenhuma tag encontrada para o vendedor");
      }

      if (tagsError) {
        console.warn("⚠️ Erro ao buscar tags do vendedor:", tagsError);
      }

      // Adicionar tags aos dados do vendedor
      const sellerWithTags = {
        ...sellerData,
        tags: tagsWithDetails || []
      };

      console.log("✅ Vendedor encontrado:", sellerData.brand_name);
      console.log("🏷️ Tags encontradas:", tagsWithDetails);
      console.log("🔍 Dados completos do vendedor:", sellerWithTags);
      return sellerWithTags as unknown as PublicSeller;
    },
    enabled: !!sellerId,
    staleTime: 30 * 1000, // 30 segundos (reduzido para atualizar rating mais rápido)
    gcTime: 5 * 60 * 1000, // 5 minutos
    refetchOnWindowFocus: true, // Refetch quando a janela ganha foco
    refetchOnMount: true, // Refetch ao montar
  });

  return {
    seller,
    isLoading,
    error,
    refetch,
  };
}

