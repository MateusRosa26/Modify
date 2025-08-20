import { useQuery } from '@tanstack/react-query';
import { sellers } from '../data/sellers';
import { Seller } from '../types/seller';

// Função para calcular o score de uma loja
const calculateScore = (seller: Seller): number => {
  const ratingScore = seller.rating * 2; // Peso 2
  const salesScore = (seller.sales || 0) * 1.5; // Peso 1.5
  const reviewScore = seller.reviewCount || 0; // Peso 1
  
  return ratingScore + salesScore + reviewScore;
};

export const useStores = () =>
  useQuery<Seller[]>({
    queryKey: ['stores'],
    queryFn: async () => {
      // Filtrar apenas lojas e ordenar por score
      const stores = sellers
        .filter(seller => seller.type === 'loja')
        .sort((a, b) => calculateScore(b) - calculateScore(a));
      
      return stores;
    },
  }); 