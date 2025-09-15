import { usePublicSeller } from "./use-public-seller";
import { usePublicSellerProducts } from "./use-public-seller-products";
import { usePublicSellerPortfolio } from "./use-public-seller-portfolio";
import { Seller } from "../mock/types/seller";

// Adaptador para converter dados reais de vendedor para o formato mock
export function usePublicSellerAdapter(sellerId: string) {
  const { seller, isLoading: sellerLoading, error: sellerError, refetch: sellerRefetch } = usePublicSeller(sellerId);
  
  // Só buscar dados secundários se o vendedor existir
  const { products, isLoading: productsLoading, error: productsError, refetch: productsRefetch } = usePublicSellerProducts(sellerId);
  const { items: portfolioItems, isLoading: portfolioLoading, error: portfolioError, refetch: portfolioRefetch } = usePublicSellerPortfolio(sellerId);

  // Converter vendedor real para formato mock
  const adaptedSeller: Seller | null = seller ? {
    id: seller.id,
    name: seller.brand_name || seller.user?.first_name || "Vendedor",
    avatar: seller.profile_image || "https://picsum.photos/seed/default/200",
    coverImage: seller.cover_image, // Novo campo para foto de capa
    // Usar rating do banco de dados
    rating: seller.average_rating || 0,
    bio: seller.bio || "",
    type: "designer" as const,
    category: "casual" as const,
    tags: seller.tags || [], // Usar tags reais do vendedor
    sales: seller.total_orders || 0,
    // Usar contagem de reviews do banco (por enquanto 0 até implementarmos)
    reviewCount: 0,
    leadTimeDays: seller.lead_time_days || 14, // Novo campo para tempo de postagem
  } : null;

  // Estados de loading e erro
  const isLoading = sellerLoading || productsLoading || portfolioLoading;
  const error = sellerError || productsError || portfolioError;

  // Função de refetch para todos os dados
  const refetch = () => {
    sellerRefetch();
    productsRefetch();
    portfolioRefetch();
  };

  return {
    seller: adaptedSeller,
    products: products || [], // ← Produtos originais do Supabase
    portfolio: portfolioItems || [],
    isLoading,
    error,
    refetch,
  };
}
