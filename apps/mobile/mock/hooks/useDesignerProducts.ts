import { useQuery } from '@tanstack/react-query';
import { productsBySeller } from '../data/products';
import { Product } from '../types/seller';

export const useDesignerProducts = (sellerId: string, limit: number = 5) =>
  useQuery<Product[]>({
    queryKey: ['designer-products', sellerId, limit],
    queryFn: async () => {
      const products = productsBySeller[sellerId] || [];
      
      // Simular ordenação por rating (em um caso real, os produtos teriam ratings)
      // Por enquanto, ordenamos por preço (produtos mais caros = mais premium)
      const sortedProducts = products
        .sort((a, b) => b.price - a.price)
        .slice(0, limit);
      
      return sortedProducts;
    },
    enabled: !!sellerId,
  }); 