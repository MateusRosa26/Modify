import { useInfiniteQuery } from "@tanstack/react-query";

// Mock data já que a tabela seller_portfolio não existe
const MOCK_PORTFOLIO_ITEMS = [
  {
    id: "1",
    title: "Vestido Floral Verão",
    description: "Vestido upcycling com tecido floral vintage",
    image_url: "https://picsum.photos/seed/portfolio1/400/500",
    category: "Vestidos",
    created_at: "2024-01-15T10:00:00Z",
  },
  {
    id: "2",
    title: "Jaqueta Denim Customizada",
    description: "Jaqueta jeans upcycling com bordados únicos",
    image_url: "https://picsum.photos/seed/portfolio2/400/500",
    category: "Jaquetas",
    created_at: "2024-01-10T14:30:00Z",
  },
  {
    id: "3",
    title: "Blusa Vintage Anos 90",
    description: "Blusa retrô com detalhes em crochê",
    image_url: "https://picsum.photos/seed/portfolio3/400/500",
    category: "Blusas",
    created_at: "2024-01-05T09:15:00Z",
  },
];

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  image_url: string;
  category: string;
  created_at: string;
}

export function usePublicSellerPortfolio(sellerId: string) {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["public-seller-portfolio", sellerId],
    queryFn: async ({ pageParam = 1 }) => {
      console.log("🎨 Buscando portfolio do vendedor público:", sellerId, "página:", pageParam);
      
      // Simular paginação com dados mock
      const pageSize = 6;
      const startIndex = (pageParam - 1) * pageSize;
      const endIndex = startIndex + pageSize;
      const items = MOCK_PORTFOLIO_ITEMS.slice(startIndex, endIndex);

      // Simular delay de rede
      await new Promise(resolve => setTimeout(resolve, 100));

      console.log(`✅ ${items.length} itens de portfolio encontrados na página ${pageParam}`);

      return {
        items,
        nextPage: endIndex < MOCK_PORTFOLIO_ITEMS.length ? pageParam + 1 : undefined,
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

  const items = data?.pages.flatMap(page => page.items) || [];

  return {
    items,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  };
}

