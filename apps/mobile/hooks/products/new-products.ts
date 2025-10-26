// WRAPPER FINO - useNewProducts usando useProductsBase
// Mantém interface idêntica ao hook original
import { useProductsBase, type ProductBase, type ProductsOptions } from './base';

export interface NewProduct extends ProductBase {
  // Manter compatibilidade com interface original
  subscription_plan: string;
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }>;
}

export function useNewProducts() {
  const options: ProductsOptions = {
    filter: {
      status: 'ACTIVE',
      // Filtrar produtos novos (criados nos últimos 30 dias)
      // TODO: Implementar filtro de data se necessário
    },
    pagination: {
      limit: 50, // Aumentado para páginas dedicadas
    },
    orderBy: {
      field: 'published_at',
      direction: 'desc',
    },
    include: {
      images: true,
      seller: true, // Para buscar subscription_plan
      quality: true,
      sizeTable: true,
      inventory: true,
    },
  };

  const { products, isLoading, error, refetch } = useProductsBase(options);

  // Mapear para interface original com subscription_plan
  const mappedProducts = products.map(product => ({
    ...product,
    subscription_plan: 'PREMIUM', // TODO: Buscar subscription_plan real do seller
  }));

  return {
    products: mappedProducts as NewProduct[],
    loading: isLoading,
    error: error?.message || null,
  };
}
