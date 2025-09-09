import { useState, useCallback, useMemo } from 'react';
import { SearchFilters, SearchState, CategoryType, ProductType } from '../types/search';
import { Product } from '../mock/types/seller';
import { productsBySeller } from '../mock/data/products';
import { sellers } from '../mock/data/sellers';

const initialFilters: SearchFilters = {
  category: undefined,
  productType: undefined,
  priceRange: undefined,
  designer: undefined,
  location: undefined,
  searchText: undefined,
};

const initialState: SearchState = {
  filters: initialFilters,
  isSearching: false,
  results: [],
  hasSearched: false,
};

export function useSearch() {
  const [state, setState] = useState<SearchState>(initialState);

  // Função para obter todos os produtos
  const allProducts = useMemo(() => {
    const products: Product[] = [];
    Object.values(productsBySeller).forEach(sellerProducts => {
      products.push(...sellerProducts);
    });
    return products;
  }, []);

  // Função para obter produtos em alta (ordenados por rating e vendas)
  const trendingProducts = useMemo(() => {
    const calculateTrendingScore = (product: Product): number => {
      const rating = product.rating || 0;
      const sales = product.sales || 0;
      const reviewCount = product.reviewCount || 0;
      
      // Fórmula: (rating * 2) + (sales * 0.1) + (reviewCount * 0.05)
      return (rating * 2) + (sales * 0.1) + (reviewCount * 0.05);
    };

    return [...allProducts]
      .map(product => ({ ...product, trendingScore: calculateTrendingScore(product) }))
      .sort((a, b) => b.trendingScore - a.trendingScore)
      .map(({ trendingScore, ...product }) => product);
  }, [allProducts]);

  // Função de busca
  const search = useCallback((filters: SearchFilters) => {
    // Evitar busca duplicada se já estiver buscando
    setState(prev => {
      if (prev.isSearching) return prev;
      return { ...prev, isSearching: true, filters };
    });

    // Simular delay de busca para melhor UX
    setTimeout(() => {
      let filteredProducts = [...allProducts];

      // Filtro por categoria
      if (filters.category) {
        filteredProducts = filteredProducts.filter(product => 
          product.category === filters.category
        );
      }

      // Filtro por tipo de produto
      if (filters.productType) {
        filteredProducts = filteredProducts.filter(product => 
          product.productType === filters.productType
        );
      }

      // Filtro por texto
      if (filters.searchText && filters.searchText.trim()) {
        const searchTerm = filters.searchText.toLowerCase().trim();
        filteredProducts = filteredProducts.filter(product => 
          product.name.toLowerCase().includes(searchTerm) ||
          product.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
        );
      }

      // Filtro por faixa de preço
      if (filters.priceRange) {
        const [min, max] = filters.priceRange;
        filteredProducts = filteredProducts.filter(product => 
          product.price >= min && product.price <= max
        );
      }

      // Filtro por designer/seller
      if (filters.designer) {
        const seller = sellers.find(s => s.name === filters.designer);
        if (seller) {
          filteredProducts = filteredProducts.filter(product => 
            product.sellerId === seller.id
          );
        }
      }

      setState(prev => ({
        ...prev,
        isSearching: false,
        results: filteredProducts,
        hasSearched: true,
      }));
    }, 300);
  }, [allProducts]);

  // Função para limpar filtros
  const clearFilters = useCallback(() => {
    setState(initialState);
  }, []);

  // Função para atualizar um filtro específico
  const updateFilter = useCallback((key: keyof SearchFilters, value: any) => {
    setState(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [key]: value,
      },
    }));
  }, []);

  // Função para definir categoria
  const setCategory = useCallback((category: CategoryType | undefined) => {
    updateFilter('category', category);
  }, [updateFilter]);

  // Função para definir tipo de produto
  const setProductType = useCallback((productType: ProductType | undefined) => {
    updateFilter('productType', productType);
  }, [updateFilter]);

  // Função para busca rápida por categoria
  const searchByCategory = useCallback((category: CategoryType) => {
    // Evitar busca duplicada se a categoria já estiver selecionada
    if (state.filters.category === category && state.hasSearched) {
      return;
    }
    
    // Manter filtros existentes e apenas atualizar a categoria
    const newFilters: SearchFilters = { 
      ...state.filters, 
      category 
    };
    search(newFilters);
  }, [search, state.filters, state.hasSearched]);

  return {
    // Estado
    filters: state.filters,
    results: state.results,
    isSearching: state.isSearching,
    hasSearched: state.hasSearched,
    
    // Ações
    search,
    clearFilters,
    updateFilter,
    setCategory,
    setProductType,
    searchByCategory,
    
    // Dados auxiliares
    allProducts,
    trendingProducts,
    resultsCount: state.results.length,
  };
} 