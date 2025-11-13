import { useState, useCallback, useMemo } from 'react';
import { SearchFilters, SearchState, CategoryType, ProductType } from '../types/search';
import { Product } from '../mock/types/seller';
import { productsBySeller } from '../mock/data/products';
import { sellers } from '../mock/data/sellers';
import { supabase } from '../lib/supabase';

const initialFilters: SearchFilters = {
  category: undefined,
  productType: undefined,
  priceRange: undefined,
  seller: undefined,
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

  // Função de busca - INTEGRADA COM SUPABASE
  const search = useCallback(async (filters: SearchFilters) => {
    console.log('🔍 useSearch - Iniciando busca com filtros:', filters);
    setState(prev => ({ ...prev, isSearching: true, filters }));

    try {
      // Se não há searchText, não fazer busca (retornar vazio)
      if (!filters.searchText || !filters.searchText.trim()) {
        console.log('⚠️ useSearch - Nenhum texto de busca fornecido');
        setState(prev => ({
          ...prev,
          isSearching: false,
          results: [],
          hasSearched: false,
        }));
        return;
      }

      const searchTerm = filters.searchText.trim();
      console.log('🔍 useSearch - Buscando no Supabase por:', searchTerm);

      // TESTE: Primeiro verificar se há produtos no banco (sem filtros de busca)
      const { data: testProducts, error: testError } = await supabase
        .from('products')
        .select('id, name, status, published_at')
        .eq('status', 'ACTIVE')
        .not('published_at', 'is', null)
        .limit(5);
      
      console.log('🔍 useSearch - Teste: Produtos ativos no banco:', {
        count: testProducts?.length || 0,
        products: testProducts?.map(p => ({ id: p.id, name: p.name }))
      });

      // Construir query base - fazer duas queries separadas e combinar
      // Isso é mais confiável que usar .or() com múltiplos campos
      const selectFields = `
        id,
        name,
        description,
        price,
        sale_price,
        status,
        category_id,
        seller_id,
        sales_count,
        favorites_count,
        views_count,
        published_at,
        images:product_images(
          id,
          image,
          alt_text,
          is_primary
        ),
        category:product_categories!category_id(
          id,
          name,
          slug
        ),
        seller:seller_profiles!seller_id(
          id,
          brand_name,
          profile_image
        )
      `;

      // Query 1: Buscar por nome - usar lowercase para garantir case-insensitive
      const searchTermLower = searchTerm.toLowerCase();
      
      // Criar variações do termo de busca (singular/plural)
      // Se termina com 's', também buscar sem o 's'
      const searchVariations = [searchTermLower];
      if (searchTermLower.endsWith('s') && searchTermLower.length > 1) {
        searchVariations.push(searchTermLower.slice(0, -1)); // Remove o 's' final
      }
      // Se não termina com 's', também buscar com 's'
      else if (!searchTermLower.endsWith('s')) {
        searchVariations.push(searchTermLower + 's');
      }
      
      console.log('🔍 useSearch - Variações de busca:', searchVariations);

      // Fazer queries para cada variação e combinar
      const queriesByName = searchVariations.map(variation => 
        supabase
          .from('products')
          .select(selectFields)
          .eq('status', 'ACTIVE')
          .not('published_at', 'is', null)
          .ilike('name', `%${variation}%`)
      );

      const queriesByDescription = searchVariations.map(variation => 
        supabase
          .from('products')
          .select(selectFields)
          .eq('status', 'ACTIVE')
          .not('published_at', 'is', null)
          .ilike('description', `%${variation}%`)
      );

      console.log('🔍 useSearch - Executando queries separadas...');

      // Executar todas as queries em paralelo
      const allResults = await Promise.all([
        ...queriesByName,
        ...queriesByDescription
      ]);

      // Separar resultados por nome e descrição
      const resultsByName = allResults.slice(0, searchVariations.length);
      const resultsByDescription = allResults.slice(searchVariations.length);
      
      // Combinar todos os resultados de nome
      const productsByName: any[] = [];
      resultsByName.forEach(result => {
        if (result.data) {
          productsByName.push(...result.data);
        }
      });
      
      // Combinar todos os resultados de descrição
      const productsByDescription: any[] = [];
      resultsByDescription.forEach(result => {
        if (result.data) {
          productsByDescription.push(...result.data);
        }
      });
      
      // Verificar erros
      const errors = [...resultsByName, ...resultsByDescription]
        .map(r => r.error)
        .filter(e => e);
      const error = errors.length > 0 ? errors[0] : null;
      
      // Log detalhado dos resultados
      console.log('🔍 useSearch - Resultados brutos:', {
        porNome: {
          count: productsByName.length,
          produtos: productsByName.slice(0, 3).map((p: any) => p.name) || []
        },
        porDescricao: {
          count: productsByDescription.length,
          produtos: productsByDescription.slice(0, 3).map((p: any) => p.name) || []
        },
        errors: errors.length
      });
      
      // Criar um Map para remover duplicatas por ID
      const productsMap = new Map();
      
      [...productsByName, ...productsByDescription].forEach((product: any) => {
        if (!productsMap.has(product.id)) {
          productsMap.set(product.id, product);
        }
      });
      
      const supabaseProducts = Array.from(productsMap.values());
      
      console.log('🔍 useSearch - Resultados combinados:', {
        porNome: productsByName.length,
        porDescricao: productsByDescription.length,
        totalUnicos: supabaseProducts.length,
        produtosEncontrados: supabaseProducts.slice(0, 5).map((p: any) => p.name)
      });

      // Aplicar filtro de preço se necessário (após combinar resultados)
      let filteredProducts = supabaseProducts;
      if (filters.priceRange) {
        const [min, max] = filters.priceRange;
        filteredProducts = filteredProducts.filter((p: any) => 
          p.price >= min && p.price <= max
        );
      }

      console.log('🔍 useSearch - Resultado Supabase:', {
        count: filteredProducts?.length || 0,
        error: error ? {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint
        } : undefined,
        searchTerm,
        products: filteredProducts?.slice(0, 3).map((p: any) => ({ 
          id: p.id, 
          name: p.name,
          hasDescription: !!p.description,
          description: p.description?.substring(0, 50) || 'sem descrição'
        }))
      });

      // Se houver erro, logar detalhes completos
      if (error) {
        console.error('❌ useSearch - Erro completo:', JSON.stringify(error, null, 2));
      }

      if (error) {
        console.error('❌ Erro na busca Supabase:', error);
        setState(prev => ({
          ...prev,
          isSearching: false,
          results: [],
          hasSearched: true,
        }));
        return;
      }

      // Mapear produtos do Supabase para o formato Product esperado pelo ProductCard
      const mappedProducts = (filteredProducts || []).map((p: any) => ({
        id: p.id, // UUID válido do Supabase
        name: p.name,
        price: p.price,
        sale_price: p.sale_price || undefined,
        status: p.status,
        category_id: p.category_id,
        seller_id: p.seller_id,
        sales_count: p.sales_count || undefined,
        favorites_count: p.favorites_count || undefined,
        views_count: p.views_count || undefined,
        published_at: p.published_at,
        images: p.images || [],
        seller: p.seller ? {
          id: p.seller.id,
          brand_name: p.seller.brand_name || undefined,
          profile_image: p.seller.profile_image || undefined
        } : undefined
      }));

      console.log('✅ useSearch - Produtos mapeados:', mappedProducts.length);

      setState(prev => ({
        ...prev,
        isSearching: false,
        results: mappedProducts,
        hasSearched: true,
      }));
    } catch (error) {
      console.error('❌ Erro na busca:', error);
      setState(prev => ({
        ...prev,
        isSearching: false,
        results: [],
        hasSearched: true,
      }));
    }
  }, []);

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
  const searchByCategory = useCallback(async (category: CategoryType) => {
    const filters: SearchFilters = { category };
    await search(filters);
  }, [search]);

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