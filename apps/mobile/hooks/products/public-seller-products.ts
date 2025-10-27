// WRAPPER FINO - usePublicSellerProducts usando useProductsBase
// Mantém interface idêntica ao hook original
import { useProductsBase, type ProductBase, type ProductsOptions } from './base';

export interface PublicSellerProduct extends ProductBase {
  // Manter compatibilidade com interface original
  category?: {
    id: string;
    name: string;
    slug: string;
    gender: string;
  } | null;
  brand?: {
    id: string;
    name: string;
    logo: string | null;
  } | null;
  size_table_id?: string | null;
  size_table?: {
    id: string;
    name: string;
    sizes: Array<{
      size: string;
      description: string;
    }>;
  } | null;
  images?: {
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }[];
}

export function usePublicSellerProducts(sellerId: string) {
  const options: ProductsOptions = {
    filter: {
      sellerId,
      status: 'ACTIVE',
      isPublic: true, // Apenas produtos públicos
    },
    pagination: {
      limit: 10, // Manter limite original
    },
    orderBy: {
      field: 'is_featured',
      direction: 'desc', // Produtos em destaque primeiro
    },
    include: {
      category: true,
      sizeTable: true,
      images: true,
      inventory: true,
      quality: true,
    },
  };

  const { products, isLoading, error, refetch } = useProductsBase(options);

  // Mapear para interface original
  const mappedProducts = products.map(product => ({
    ...product,
    size_table_id: product.size_table?.id || null,
    // Mapear categories para category para manter compatibilidade
    category: product.categories || null,
  })) as PublicSellerProduct[];

  return {
    products: mappedProducts,
    isLoading,
    error,
    fetchNextPage: () => {}, // TODO: Implementar paginação infinita se necessário
    hasNextPage: false, // TODO: Implementar lógica de paginação
    isFetchingNextPage: false,
    refetch,
  };
}
