// WRAPPER FINO - useRecommendedProducts usando useProductsBase
// Agora busca produtos com desconto (sale_price)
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
      field: 'created_at',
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

  // Filtrar apenas produtos com desconto (sale_price > 0 e não nulo)
  const productsWithDiscount = products
    .filter(product => {
      // Produto tem desconto se sale_price existe, é maior que 0 e menor que price
      return product.sale_price != null && 
             product.sale_price > 0 && 
             product.price > 0 &&
             product.sale_price < product.price;
    })
    .sort((a, b) => {
      // Ordenar por maior desconto percentual primeiro
      const discountA = ((a.price - (a.sale_price || 0)) / a.price) * 100;
      const discountB = ((b.price - (b.sale_price || 0)) / b.price) * 100;
      return discountB - discountA;
    })
    .slice(0, 50); // Limitar a 50 produtos para páginas dedicadas

  return {
    products: productsWithDiscount as RecommendedProduct[],
    loading: isLoading,
    error: error?.message || null,
    refetch,
  };
}
