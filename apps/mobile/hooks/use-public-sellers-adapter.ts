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
    type: "seller" as const, // Default para seller
    category: "casual" as const, // Default para casual
    tags: (seller.tags || []).map((tag: string) => ({ 
      id: tag, 
      value: tag, 
      label: tag, 
      color: 'text-gray-700', 
      background_color: 'bg-gray-50 border-gray-200' 
    })), // Tags reais do banco de dados
    sales: seller.total_orders || 0,
    reviewCount: 0, // Será calculado baseado nos reviews
    subscription_plan: seller.user?.subscription_plan || 'FREE', // Priorizar users.subscription_plan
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
