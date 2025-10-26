// WRAPPER FINO - useAllProducts usando useProductsBase
// Mantém interface idêntica ao hook original
import { useProductsBase, type ProductBase, type ProductsOptions } from './base';

export interface AllProduct extends ProductBase {
  // Manter compatibilidade com interface original
  category?: {
    id: string;
    name: string;
    slug: string;
    gender?: string;
  } | null;
  // Removido brand - tabela não existe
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
  seller?: {
    id: string;
    brand_name: string;
    profile_image: string | null;
    bio: string | null;
    average_rating: number;
    total_orders: number;
  } | null;
}

interface ProductFilters {
  gender?: string;
  categoryId?: string | null;
  subcategoryId?: string | null;
}

export function useAllProducts(filters?: ProductFilters, onLoadingChange?: (loading: boolean) => void) {
  const options: ProductsOptions = {
    filter: {
      status: 'ACTIVE',
      gender: filters?.gender,
      categoryId: filters?.categoryId,
      subcategoryId: filters?.subcategoryId,
    },
    pagination: {
      limit: 50, // Manter limite original
    },
    orderBy: {
      field: 'created_at',
      direction: 'desc',
    },
    include: {
      category: true,
      seller: true,
      sizeTable: true,
      images: true,
      inventory: true,
    },
    onLoadingChange,
  };

  const { products, isLoading, error, refetch } = useProductsBase(options);

  return {
    products: products as AllProduct[],
    isLoading,
    error,
  };
}
