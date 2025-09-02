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
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const width = screenWidth / numColumns;
  
  // Dimensões responsivas
  const heroHeight = screenHeight * 0.28; // 28% da altura da tela
  const cardHeight = screenHeight * 0.18; // 18% da altura da tela (mais compacto)
  const cardStartPosition = heroHeight * 0.7; // Card começa aos 70% da foto

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Hero Section com Foto de Capa */}
        <View className="relative" style={{ height: heroHeight }}>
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
          
                     {/* Card com informações da loja */}
           <View 
             className="absolute bg-white rounded-2xl shadow-lg z-10 justify-center"
             style={{ 
               left: screenWidth * 0.04,
               right: screenWidth * 0.04,
               top: cardStartPosition,
               height: cardHeight,
               paddingHorizontal: screenWidth * 0.04,
               paddingVertical: screenHeight * 0.02
             }}
           >
           
           {/* Avatar SOBREPOSTO NA FRENTE do card */}
           <View 
             className="absolute z-30 items-center" 
             style={{ 
               left: 0,
               right: 0,
               top: -screenHeight * 0.05
             }}
           >
             <View 
               className="bg-white rounded-full shadow-xl"
               style={{ 
                 width: screenWidth * 0.2, 
                 height: screenWidth * 0.2,
                 padding: screenWidth * 0.01
               }}
             >
               <Image
                 source={{ uri: seller.avatar }}
                 className="w-full h-full rounded-full"
                 resizeMode="cover"
               />
             </View>
           </View>
           
           {/* Título da loja - ACIMA do avatar */}
           <View 
             className="absolute z-30 items-center" 
             style={{ 
               left: 0,
               right: 0,
               top: -screenHeight * 0.09
             }}
           >
             <Text 
               className="text-2xl font-bold text-white text-center shadow-lg"
               style={{ textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: {width: 1, height: 1}, textShadowRadius: 3 }}
             >
               {seller.name}
             </Text>
           </View>
            
            {/* Rating */}
            <View 
              className="flex-row items-center justify-center"
              style={{ marginBottom: screenHeight * 0.015 }}
            >
              <Text className="text-yellow-500">⭐</Text>
              <Text 
                className="text-base font-semibold text-gray-900"
                style={{ marginLeft: screenWidth * 0.01 }}
              >
                {seller.rating.toFixed(1)}
              </Text>
              <Text 
                className="text-sm text-gray-500"
                style={{ marginLeft: screenWidth * 0.02 }}
              >
                ({seller.reviewCount} avaliações)
              </Text>
            </View>
            
            {/* Descrição */}
            <Text className="text-gray-600 text-center text-sm" numberOfLines={2}>
              {seller.bio || 'Especialista em upcycling e moda sustentável. Transformando peças vintage em criações únicas e modernas.'}
            </Text>
          </View>
        </View>

        {/* Espaçamento após o card - responsivo */}
        <View style={{ height: screenHeight * 0.12 }} />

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
