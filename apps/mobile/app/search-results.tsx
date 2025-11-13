import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSearch } from '../hooks/use-search';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { SearchBar } from '../components/SearchBar';
import { Product } from '../types/product';
import { CategoryType } from '../types/search';
import { useAnalyticsUnified } from '../hooks/use-analytics-unified';

export default function SearchResults() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const { trackProductView } = useAnalyticsUnified();
  const { filters, results, isSearching, hasSearched, clearFilters, search, searchByCategory } = useSearch();
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);
  
  // Executar busca automaticamente quando a página carrega com query param
  const hasSearchedOnMount = React.useRef(false);
  React.useEffect(() => {
    if (params.q && params.q.trim() && !hasSearchedOnMount.current) {
      console.log('🔍 SearchResults - Executando busca automática com:', params.q);
      hasSearchedOnMount.current = true;
      search({
        searchText: params.q.trim()
      });
    }
  }, [params.q]);

  // Debug: Log dos resultados
  React.useEffect(() => {
    console.log('🔍 SearchResults - Resultados:', {
      count: results.length,
      hasSearched,
      isSearching,
      firstProduct: results[0] ? {
        id: results[0].id,
        name: results[0].name,
        hasImages: !!results[0].images,
        imagesCount: results[0].images?.length || 0,
        hasSeller: !!results[0].seller
      } : null
    });
  }, [results, hasSearched, isSearching]);

  const handleProductPress = (product: Product) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  const handleBack = () => {
    router.back();
  };

  // Handlers para SearchBar na página de resultados
  const handleCategorySelect = async (category: CategoryType) => {
    await searchByCategory(category);
  };

  const handleTextSearch = async (searchText: string) => {
    if (searchText.trim()) {
      await search({
        ...filters,
        searchText: searchText.trim()
      });
    }
  };

  const getFilterText = () => {
    const filterParts: string[] = [];
    
    if (filters.category) {
      filterParts.push(filters.category);
    }
    if (filters.productType) {
      filterParts.push(filters.productType);
    }
    if (filters.searchText) {
      filterParts.push(`"${filters.searchText}"`);
    }
    
    return filterParts.join(' • ') || 'Todos os produtos';
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-background-surface px-4 py-3 pt-12 border-b border-neutral-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={handleBack}>
            <Text className="text-icon-neutral">
              <Ionicons name="arrow-back" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-text-primary flex-1 text-center">
            Resultados
          </Text>
          <TouchableOpacity onPress={clearFilters}>
            <Text className="text-brand-500 font-medium">Limpar</Text>
          </TouchableOpacity>
        </View>
        
        {/* Filtros aplicados */}
        <Text className="text-sm text-text-muted mt-2 text-center">
          {getFilterText()}
        </Text>
        
        {/* Contador de resultados */}
        {hasSearched && (
          <Text className="text-xs text-text-muted mt-1 text-center">
            {isSearching ? 'Buscando...' : `${results.length} produto${results.length !== 1 ? 's' : ''} encontrado${results.length !== 1 ? 's' : ''}`}
          </Text>
        )}
      </View>

      {/* SearchBar para refinar busca */}
      <View className="px-4 pb-2 bg-background-surface border-b border-neutral-100">
        <SearchBar 
          onCategorySelect={handleCategorySelect}
          onSearch={handleTextSearch}
          className="mb-0"
          selectedCategory={filters.category}
          initialValue={params.q || filters.searchText || ''}
        />
      </View>

      {/* Conteúdo */}
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ 
          padding: 16,
          paddingBottom: 100 
        }}
        showsVerticalScrollIndicator={false}
      >
        {isSearching ? (
          <View className="flex-1 justify-center items-center py-20">
            <Text className="text-text-muted text-lg">Buscando produtos...</Text>
          </View>
        ) : !hasSearched ? (
          <View className="flex-1 justify-center items-center py-20">
            <Text className="text-icon-primary">
              <Ionicons name="search" size={48} color="currentColor" />
            </Text>
            <Text className="text-text-muted text-lg mt-4">Faça uma busca para ver resultados</Text>
          </View>
        ) : results.length === 0 ? (
          <View className="flex-1 justify-center items-center py-20">
            <Text className="text-icon-secondary">
              <Ionicons name="sad-outline" size={48} color="currentColor" />
            </Text>
            <Text className="text-text-muted text-lg mt-4">Nenhum produto encontrado</Text>
            <Text className="text-text-muted text-sm mt-2 text-center">
              Tente ajustar os filtros ou usar termos diferentes
            </Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between">
            {results.map((product) => {
              const screenWidth = Dimensions.get('window').width;
              const cardWidth = (screenWidth - 48) / 2; // 48 = padding (16*2) + gap (16)
              return (
                <View key={product.id} className="w-[48%] mb-4">
                  <ProductCard
                    product={product}
                    width={cardWidth}
                    onPress={() => handleProductPress(product)}
                  />
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]}
        recommendedProducts={results.filter(p => p.id !== selectedProduct?.id).slice(0, 5)}
        onClose={() => {
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />
    </View>
  );
} 