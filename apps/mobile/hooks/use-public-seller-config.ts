// Configurações centralizadas para os hooks de seller público
// Evita duplicação e problemas de build

export const SELLER_HOOKS_CONFIG = {
  // Configurações de cache
  staleTime: 5 * 60 * 1000, // 5 minutos
  gcTime: 10 * 60 * 1000, // 10 minutos
  
  // Configurações de refetch
  refetchOnWindowFocus: false,
  refetchOnMount: false,
  
  // Tamanho da página para paginação
  pageSize: 20,
  
  // Configurações de query keys
  queryKeys: {
    seller: "public-seller",
    products: "public-seller-products",
    portfolio: "public-seller-portfolio",
    reviews: "public-seller-reviews",
  },
} as const;

// Função helper para validar sellerId
export const isValidSellerId = (sellerId: string): boolean => {
  return !!sellerId && sellerId !== "" && sellerId.length > 0;
};

// Função helper para criar query keys
export const createQueryKey = (type: keyof typeof SELLER_HOOKS_CONFIG.queryKeys, sellerId: string): string[] => {
  return [SELLER_HOOKS_CONFIG.queryKeys[type], sellerId];
};
