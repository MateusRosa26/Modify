import { usePublicSeller } from "./use-public-seller";
import { usePublicSellerProducts } from "./use-public-seller-products";
import { usePublicSellerPortfolio } from "./use-public-seller-portfolio";
import { useSellerRatingOptimized } from "./use-seller-rating-optimized";
import { Seller } from "../mock/types/seller";

// Adaptador para converter dados reais de vendedor para o formato mock
export function usePublicSellerAdapter(sellerId: string) {
  const { seller, isLoading: sellerLoading, error: sellerError, refetch: sellerRefetch } = usePublicSeller(sellerId);
  
  // Só buscar dados secundários se o vendedor existir
  const { products, isLoading: productsLoading, error: productsError, refetch: productsRefetch } = usePublicSellerProducts(sellerId);
  const { items: portfolioItems, isLoading: portfolioLoading, error: portfolioError, refetch: portfolioRefetch } = usePublicSellerPortfolio(sellerId);
  
  // Rating otimizado - NÃO bloqueia carregamento
  const { rating: calculatedRating, isLoading: ratingLoading } = useSellerRatingOptimized(sellerId);

  // Converter vendedor real para formato mock
  const adaptedSeller: Seller | null = seller ? {
    id: seller.id,
    name: seller.brand_name || seller.user?.first_name || "Vendedor",
    avatar: seller.profile_image || "https://picsum.photos/seed/default/200",
    // Usar rating calculado se disponível, senão usar campo do banco
    rating: calculatedRating.averageRating || seller.average_rating || 0,
    bio: seller.bio || "",
    type: "designer" as const,
    category: "casual" as const,
    tags: [],
    sales: seller.total_orders || 0,
    // Usar APENAS contagem calculada (não usar mock)
    reviewCount: calculatedRating.totalReviews,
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
