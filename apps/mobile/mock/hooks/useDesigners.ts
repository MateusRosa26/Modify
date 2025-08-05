import { useQuery } from '@tanstack/react-query';
import { sellers } from '../data/sellers';
import { Seller } from '../types/seller';

// Função para calcular o score de um designer
const calculateScore = (seller: Seller): number => {
  const ratingScore = seller.rating * 2; // Peso 2
  const salesScore = (seller.sales || 0) * 1.5; // Peso 1.5
  const reviewScore = seller.reviewCount || 0; // Peso 1
  
  return ratingScore + salesScore + reviewScore;
};

export const useDesigners = () =>
  useQuery<Seller[]>({
    queryKey: ['designers'],
    queryFn: async () => {
      // Filtrar apenas designers e ordenar por score
      const designers = sellers
        .filter(seller => seller.type === 'designer')
        .sort((a, b) => calculateScore(b) - calculateScore(a));
      
      return designers;
    },
  }); 