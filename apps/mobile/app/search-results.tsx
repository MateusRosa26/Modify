import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSearch } from "../hooks/use-search";
import { ProductCard } from "../components/ProductCard";
import { ProductModal } from "../components/ProductModal";
import { SearchBar } from "../components/SearchBar";
import { Product } from "../mock/types/seller";
import { CategoryType } from "../types/search";

export default function SearchResults() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    category?: string;
    searchText?: string;
  }>();
  const {
    filters,
    results,
    isSearching,
    hasSearched,
    clearFilters,
    search,
    searchByCategory,
    allProducts,
    trendingProducts,
  } = useSearch();
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  );
  const [modalVisible, setModalVisible] = React.useState(false);

  const handleProductPress = (product: Product) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  const handleBack = () => {
    router.back();
  };

  // Handlers para SearchBar na página de resultados
  const handleCategorySelect = (category: CategoryType) => {
    searchByCategory(category);
  };

  const handleTextSearch = (searchText: string) => {
    if (searchText.trim()) {
      search({
        ...filters,
        searchText: searchText.trim(),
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

    return filterParts.join(" • ") || "Todos os produtos";
  };

  // Aplicar parâmetros de navegação na primeira renderização
  React.useEffect(() => {
    if (
      params?.category &&
      (!filters.category || filters.category !== params.category)
    ) {
      searchByCategory(params.category as any);
    } else if (params?.searchText) {
      search({ ...filters, searchText: String(params.searchText) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params?.category, params?.searchText]);

  const displayProducts = hasSearched ? results : allProducts;

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white px-4 py-3 pt-12 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900 flex-1 text-center">
            Resultados
          </Text>
          <TouchableOpacity onPress={clearFilters}>
            <Text className="text-primary font-medium">Limpar</Text>
          </TouchableOpacity>
        </View>

        {/* Filtros aplicados */}
        <Text className="text-sm text-gray-600 mt-2 text-center">
          {getFilterText()}
        </Text>

        {/* Contador de resultados */}
        {(hasSearched || displayProducts.length > 0) && (
          <Text className="text-xs text-gray-500 mt-1 text-center">
            {isSearching
              ? "Buscando..."
              : `${displayProducts.length} produto${displayProducts.length !== 1 ? "s" : ""} encontrado${displayProducts.length !== 1 ? "s" : ""}`}
          </Text>
        )}
      </View>

      {/* SearchBar para refinar busca */}
      <View className="px-4 pb-2 bg-white border-b border-gray-100">
        <SearchBar
          onCategorySelect={handleCategorySelect}
          onSearch={handleTextSearch}
          navigateOnSubmit={false}
          selectedCategoryOverride={filters.category as any}
          className="mb-0"
        />
      </View>

      {/* Conteúdo */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {isSearching ? (
          <View className="flex-1 justify-center items-center py-20">
            <Text className="text-gray-500 text-lg">Buscando produtos...</Text>
          </View>
        ) : displayProducts.length === 0 ? (
          <View className="flex-1 justify-center items-center py-20">
            <Ionicons name="sad-outline" size={48} color="#9CA3AF" />
            <Text className="text-gray-500 text-lg mt-4">
              Nenhum produto encontrado
            </Text>
            <Text className="text-gray-400 text-sm mt-2 text-center">
              Tente ajustar os filtros ou usar termos diferentes
            </Text>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between">
            {displayProducts.map((product) => (
              <View key={product.id} className="w-[48%] mb-4">
                <ProductCard
                  product={product}
                  width={undefined}
                  onPress={() => handleProductPress(product)}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]}
        recommendedProducts={results
          .filter((p) => p.id !== selectedProduct?.id)
          .slice(0, 5)}
        onClose={() => {
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />
    </View>
  );
}
