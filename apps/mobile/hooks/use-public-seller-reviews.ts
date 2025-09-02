import { useInfiniteQuery } from "@tanstack/react-query";

// Mock data já que a tabela seller_reviews não existe
const MOCK_REVIEWS = [
  {
    id: "1",
    user_name: "Maria Silva",
    rating: 5,
    title: "Excelente trabalho!",
    content: "O vestido ficou perfeito, exatamente como eu queria. A qualidade do upcycling é incrível!",
    created_at: "2024-01-20T15:30:00Z",
    is_verified: true,
  },
  {
    id: "2",
    user_name: "João Santos",
    rating: 4,
    title: "Muito bom!",
    content: "A jaqueta customizada ficou ótima. O processo foi rápido e o resultado superou as expectativas.",
    created_at: "2024-01-18T10:15:00Z",
    is_verified: true,
  },
  {
    id: "3",
    user_name: "Ana Costa",
    rating: 5,
    title: "Recomendo muito!",
    content: "Primeira vez comprando upcycling e adorei! A blusa vintage é linda e única.",
    created_at: "2024-01-15T14:45:00Z",
    is_verified: false,
  },
  {
    id: "4",
    user_name: "Pedro Lima",
    rating: 4,
    title: "Ótima experiência",
    content: "Produto de qualidade e atendimento excelente. Vou comprar novamente!",
    created_at: "2024-01-12T09:20:00Z",
    is_verified: true,
  },
];

export interface Review {
  id: string;
  user_name: string;
  rating: number;
  title: string;
  content: string;
  created_at: string;
  is_verified: boolean;
}

export function usePublicSellerReviews(sellerId: string) {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["public-seller-reviews", sellerId],
    queryFn: async ({ pageParam = 1 }) => {
      console.log("⭐ Buscando reviews do vendedor público:", sellerId, "página:", pageParam);
      
      // Simular paginação com dados mock
      const pageSize = 5;
      const startIndex = (pageParam - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const reviews = MOCK_REVIEWS.slice(startIndex, endIndex);

      // Simular delay de rede
      await new Promise(resolve => setTimeout(resolve, 100));

      console.log(`✅ ${reviews.length} reviews encontrados na página ${pageParam}`);

      return {
        reviews,
        nextPage: endIndex < MOCK_REVIEWS.length ? pageParam + 1 : undefined,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    enabled: !!sellerId,
    staleTime: 5 * 60 * 1000, // 5 minutos
    gcTime: 10 * 60 * 1000, // 10 minutos
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const reviews = data?.pages.flatMap(page => page.reviews) || [];

  return {
    reviews,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  };
}
