import { usePublicSellers } from "./use-public-sellers";
import { Seller } from "../mock/types/seller";

// Adaptador para converter dados reais de vendedores para o formato mock
export function usePublicSellersAdapter() {
  const { sellers, isLoading, error, refetch } = usePublicSellers();

  // Converter vendedores reais para formato mock
  const adaptedSellers: Seller[] = (sellers || []).map((seller) => ({
    id: seller.id,
    name: seller.brand_name || seller.user?.first_name || "Vendedor", // Usar brand_name ou fallback para first_name
    avatar: seller.profile_image || "https://picsum.photos/seed/default/200",
    rating: seller.average_rating || 0,
    bio: seller.bio || "",
    type: "designer" as const, // Default para designer
    category: "casual" as const, // Default para casual
    tags: [], // Tags serão adicionadas baseadas em dados reais
    sales: seller.total_orders || 0,
    reviewCount: 0, // Será calculado baseado nos reviews
    subscription_plan: seller.user?.subscription_plan || 'FREE', // Plano real do banco
  }));

  return {
    sellers: adaptedSellers,
    isLoading,
    error,
    refetch,
    // Dados brutos para debug
    rawSellers: sellers,
  };
}
