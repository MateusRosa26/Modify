import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, FlatList, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeLayout } from '../../components/SafeLayout';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { StoreFilters, StoreFilter } from '../../components/StoreFilters';
import { CommentsCarousel } from '../../components/CommentsCarousel';
import { usePublicSellerAdapter } from '../../hooks/use-public-seller-adapter';
import { PublicSellerProduct } from '../../hooks/use-public-seller-products';
import { Ionicons } from '@expo/vector-icons';

export default function SellerStoreScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();
  const [filters, setFilters] = useState<StoreFilter>({});
  const [selectedProduct, setSelectedProduct] = useState<PublicSellerProduct | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  
  const { 
    seller, 
    products, 
    portfolio, 
    reviews, 
    isLoading, 
    error,
    refetch
  } = usePublicSellerAdapter(sellerId!);

  // Função para abrir modal do produto
  const handleProductPress = (product: PublicSellerProduct) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  // Função para fechar modal
  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedProduct(null);
  };

  // Função para comprar produto (placeholder)
  const handleBuyProduct = (product: PublicSellerProduct, options: { color?: string; size?: string }) => {
    console.log('Comprar produto:', product.name, 'opções:', options);
    // TODO: Implementar lógica de compra
    handleCloseModal();
  };

  // Calcular estatísticas para filtros
  const { categories, genderCounts, filteredProducts } = useMemo(() => {
    if (!products || products.length === 0) {
      return { categories: [], genderCounts: { FEMININO: 0, MASCULINO: 0, UNISEX: 0 }, filteredProducts: [] };
    }

    // Contar produtos por gênero (incluindo unisex em cada categoria)
    const genderCounts = {
      FEMININO: 0,
      MASCULINO: 0,
      UNISEX: 0
    };

    products.forEach(product => {
      const gender = product.gender || 'UNISEX';
      
      // Contar produtos específicos de cada gênero
      if (gender === 'FEMININO') {
        genderCounts.FEMININO++;
      } else if (gender === 'MASCULINO') {
        genderCounts.MASCULINO++;
      } else if (gender === 'UNISEX') {
        genderCounts.UNISEX++;
      }
      
      // Produtos unisex também aparecem em masculino e feminino
      if (gender === 'UNISEX') {
        genderCounts.FEMININO++;
        genderCounts.MASCULINO++;
      }
    });

    // Contar produtos por categoria
    const categoryCounts = products.reduce((acc, product) => {
      const category = product.category?.name || 'outros';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Criar array de categorias com contagem
    const categories = Object.entries(categoryCounts).map(([category, count]) => ({
      id: category,
      name: category.charAt(0).toUpperCase() + category.slice(1),
      slug: category,
      productCount: count
    }));

    // Aplicar filtros
    let filtered = products;
    
    if (filters.gender) {
      filtered = filtered.filter(product => {
        const productGender = product.gender || 'UNISEX';
        
        // Se o filtro for unisex, mostrar apenas produtos unisex
        if (filters.gender === 'UNISEX') {
          return productGender === 'UNISEX';
        }
        
        // Se o filtro for masculino ou feminino, mostrar produtos específicos + unisex
        return productGender === filters.gender || productGender === 'UNISEX';
      });
    }
    
    if (filters.category) {
      filtered = filtered.filter(product => product.category?.name === filters.category);
    }

    return {
      categories,
      genderCounts,
      filteredProducts: filtered
    };
  }, [products, filters]);

  // Agrupar produtos por categoria
  const productsByCategory = useMemo(() => {
    if (!filteredProducts || filteredProducts.length === 0) return {};

    return filteredProducts.reduce((acc, product) => {
      const category = product.category?.name || 'outros';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(product);
      return acc;
    }, {} as Record<string, PublicSellerProduct[]>);
  }, [filteredProducts]);

  if (isLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center">
          <Text className="text-lg text-gray-600">Carregando loja...</Text>
        </View>
      </SafeLayout>
    );
  }

  if (error || !seller) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center px-4">
          <Text className="text-lg text-red-600 text-center mb-4">
            Erro ao carregar a loja
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            className="bg-blue-500 px-4 py-2 rounded-lg"
          >
            <Text className="text-white font-medium">Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </SafeLayout>
    );
  }

  const numColumns = 2;
  const width = Dimensions.get('window').width / numColumns;

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Hero Section com Foto de Capa */}
        <View className="relative h-64">
          {/* Foto de Capa */}
          <Image
            source={{ uri: seller.avatar }}
            className="w-full h-full"
            resizeMode="cover"
          />
          
          {/* Botão Voltar */}
          <View className="absolute top-12 left-4 w-10 h-10 bg-black/50 rounded-full items-center justify-center">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-full h-full items-center justify-center"
            >
              <Ionicons name="arrow-back" size={18} color="white" />
            </TouchableOpacity>
          </View>
          
          {/* Logo/Nome da Loja sobreposto */}
          <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl px-6 py-4">
            <View className="flex-row items-center mb-3">
              {/* Avatar pequeno */}
              <Image
                source={{ uri: seller.avatar }}
                className="w-16 h-16 rounded-full mr-4"
              />
              <View className="flex-1">
                <Text className="text-2xl font-bold text-gray-900 mb-1">
                  {seller.name}
                </Text>
                <Text className="text-gray-600 mb-2" numberOfLines={2}>
                  {seller.bio}
                </Text>
              </View>
            </View>
            
            {/* Estatísticas da Loja */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Text className="text-yellow-500 text-lg">⭐</Text>
                <Text className="text-lg font-semibold text-gray-900 ml-1">
                  {seller.rating.toFixed(1)}
                </Text>
                <Text className="text-sm text-gray-500 ml-2">
                  ({seller.reviewCount} avaliações)
                </Text>
              </View>
              <View className="flex-row items-center">
                <Text className="text-sm text-gray-500">
                  {seller.sales} vendas
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Filtros */}
        <StoreFilters
          filters={filters}
          onFilterChange={setFilters}
          categories={categories}
          genderCounts={genderCounts}
        />

        {/* Catálogo Geral */}
        <View className="px-4 py-6">
          <Text className="text-xl font-bold text-gray-900 mb-4">
            Catálogo Geral
          </Text>
          
          {Object.entries(productsByCategory).map(([category, categoryProducts]) => (
            <View key={category} className="mb-8">
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-lg font-semibold text-gray-800 capitalize">
                  {category}
                </Text>
                <TouchableOpacity
                  onPress={() => router.push(`/seller/${sellerId}/products?category=${category}`)}
                  className="bg-blue-50 px-3 py-1 rounded-full"
                >
                  <Text className="text-sm text-blue-600 font-medium">
                    Ver todos ({categoryProducts.length})
                  </Text>
                </TouchableOpacity>
              </View>
              
              <FlatList
                data={categoryProducts.slice(0, 4)} // Mostrar apenas 4 produtos por categoria
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                renderItem={({ item: product }) => (
                  <View className="mr-4" style={{ width: width - 16 }}>
                    <ProductCard
                      product={product}
                      width={width - 16}
                      onPress={() => handleProductPress(product)}
                    />
                  </View>
                )}
                contentContainerStyle={{ paddingRight: 16 }}
              />
            </View>
          ))}
        </View>

        {/* Carousel de comentários */}
        <View className="mt-14">
          <CommentsCarousel
            data={reviews.map(review => ({
              id: review.id,
              sellerId: sellerId!,
              productId: '', // Placeholder já que não temos productId
              author: review.user_name,
              rating: review.rating,
              comment: review.content,
              image: '' // Sem imagem por enquanto
            }))}
            interval={7000}
            onPress={() => router.push(`/seller/${sellerId}/reviews`)}
          />
        </View>
      </ScrollView>

      {/* Modal do Produto */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={reviews || []}
        onClose={handleCloseModal}
        onBuy={handleBuyProduct}
      />
    </View>
  );
}
