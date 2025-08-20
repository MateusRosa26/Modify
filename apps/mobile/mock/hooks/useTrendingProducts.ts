import { useQuery } from '@tanstack/react-query';
import { productsBySeller } from '../data/products';
import { Product } from '../types/seller';

// Função para calcular o score de trending de um produto
const calculateTrendingScore = (product: Product): number => {
  const rating = product.rating || 0;
  const sales = product.sales || 0;
  const reviewCount = product.reviewCount || 0;
  
  // Fórmula: (rating * 2) + (sales * 0.1) + (reviewCount * 0.05)
  // Rating tem peso 2, vendas peso 0.1, reviews peso 0.05
  return (rating * 2) + (sales * 0.1) + (reviewCount * 0.05);
};

export const useTrendingProducts = (limit?: number) =>
  useQuery<Product[]>({
    queryKey: ['trending-products', limit],
    queryFn: async () => {
      // Pegar todos os produtos de todos os vendedores
      const allProducts = Object.values(productsBySeller).flat();
      
      // Calcular score para cada produto e ordenar
      const productsWithScore = allProducts.map(product => ({
        ...product,
        trendingScore: calculateTrendingScore(product)
      }));
      
      // Ordenar por score decrescente (melhor primeiro)
      const sortedProducts = productsWithScore
        .sort((a, b) => b.trendingScore - a.trendingScore)
        .map(({ trendingScore, ...product }) => product); // Remover score do resultado
      
      // Retornar com limite se especificado
      return limit ? sortedProducts.slice(0, limit) : sortedProducts;
    },
  }); 