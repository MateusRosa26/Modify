export type CategoryType = 'feminino' | 'masculino' | 'sob-medida' | 'customizacao' | 'upcycling';

export type ProductType = 
  | 'vestidos' | 'calcas' | 'camisetas' | 'blusas' | 'casacos' | 'saias'
  | 'bolsas' | 'sapatos' | 'acessorios' | 'intimos' | 'jaquetas';

export interface SearchFilters {
  category?: CategoryType;
  productType?: ProductType;
  priceRange?: [number, number];
  designer?: string;
  location?: string;
  searchText?: string;
}

export interface SearchState {
  filters: SearchFilters;
  isSearching: boolean;
  results: any[];
  hasSearched: boolean;
}

export interface CategoryItem {
  label: string;
  value: CategoryType;
  icon: string;
  iconLib: 'fa' | 'mci' | 'ion';
}

export interface ProductTypeItem {
  label: string;
  value: ProductType;
  category: CategoryType[];
} 