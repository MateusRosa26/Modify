// WRAPPER FINO - useTrendingProducts usando useProductsBase
// Mantém interface idêntica ao hook original
import { useProductsBase, type ProductBase, type ProductsOptions } from './base';

export interface TrendingProduct extends ProductBase {
  // Manter compatibilidade com interface original
  rating?: number;
  trending_score?: number;
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }>;
}

export function useTrendingProducts() {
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

  // Calcular trending_score e rating (lógica original)
  const productsWithScore = products.map(product => {
    const sales = product.sales_count || 0;
    const views = product.views_count || 0;
    const rating = 0; // TODO: Implementar busca de ratings se necessário
    
    // Fórmula original: (rating × 0.5) + (sales × 0.3) + (views × 0.2)
    const trending_score = (rating * 0.5) + (sales * 0.3) + (views * 0.2);
    
    return {
      ...product,
      rating,
      trending_score,
    };
  }).sort((a, b) => (b.trending_score || 0) - (a.trending_score || 0));

  return {
    products: productsWithScore as TrendingProduct[],
    loading: isLoading,
    error: error?.message || null,
    refetch,
  };
}
