// WRAPPER FINO - useRecommendedProducts usando useProductsBase
// Mantém interface idêntica ao hook original
import { useProductsBase, type ProductBase, type ProductsOptions } from './base';

export interface RecommendedProduct extends ProductBase {
  // Manter compatibilidade com interface original
  rating?: number;
  recommendation_score?: number;
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }>;
}

export function useRecommendedProducts() {
  const options: ProductsOptions = {
    filter: {
      status: 'ACTIVE',
    },
    pagination: {
      limit: 50, // Aumentado para páginas dedicadas
    },
    orderBy: {
      field: 'sales_count',
      direction: 'desc',
    },
    include: {
      images: true,
      quality: true,
      seller: true,
      sizeTable: true,
      inventory: true,
    },
  };

  const { products, isLoading, error, refetch } = useProductsBase(options);

  // Calcular recommendation_score e filtrar (lógica original)
  const productsWithScore = products
    .map(product => {
      const sales = product.sales_count || 0;
      const rating = 0; // TODO: Implementar busca de ratings se necessário
      
      // Fórmula original: (rating × 0.7) + (sales × 0.3)
      const recommendation_score = (rating * 0.7) + (sales * 0.3);
      
      return {
        ...product,
        rating,
        recommendation_score,
      };
    })
    .filter(product => (product.rating || 0) >= 4.0 || product.sales_count > 0) // Apenas produtos com rating >= 4.0 ou com vendas
    .sort((a, b) => (b.recommendation_score || 0) - (a.recommendation_score || 0))
    .slice(0, 4); // Apenas 4 produtos recomendados

  return {
    products: productsWithScore as RecommendedProduct[],
    loading: isLoading,
    error: error?.message || null,
    refetch,
  };
}
