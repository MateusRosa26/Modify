import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export interface SellerRating {
  averageRating: number;
  totalReviews: number;
}

export function useSellerRatingOptimized(sellerId: string) {
  const {
    data: rating,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["seller-rating-optimized", sellerId],
    queryFn: async (): Promise<SellerRating> => {
      if (!sellerId) {
        return { averageRating: 0, totalReviews: 0 };
      }

      console.log("⭐ Calculando rating otimizado para vendedor:", sellerId);

      // Query direta - sem função do banco
      const { data, error } = await supabase
        .from("product_reviews")
        .select("rating")
        .eq("is_approved", true)
        .in(
          "product_id",
          supabase
            .from("products")
            .select("id")
            .eq("seller_id", sellerId)
        );

      if (error) {
        console.error("❌ Erro ao calcular rating:", error);
        // Fallback: retornar dados padrão sem quebrar
        return { averageRating: 0, totalReviews: 0 };
      }

      if (!data || data.length === 0) {
        console.log("📊 Vendedor sem avaliações");
        return { averageRating: 0, totalReviews: 0 };
      }

      // Calcular média
      const totalRating = data.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / data.length;
      
      console.log(`✅ Rating calculado: ${averageRating.toFixed(1)} (${data.length} avaliações)`);
      
      return {
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: data.length
      };
    },
    enabled: !!sellerId,
    staleTime: 10 * 60 * 1000, // 10 minutos de cache
    gcTime: 30 * 60 * 1000, // 30 minutos de garbage collection
    refetchOnWindowFocus: false,
    retry: 1, // Só tenta 1 vez se falhar
  });

  return {
    rating: rating || { averageRating: 0, totalReviews: 0 },
    isLoading,
    error,
  };
}
