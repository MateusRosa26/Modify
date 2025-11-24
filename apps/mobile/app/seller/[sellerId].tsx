import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, FlatList, Dimensions, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, Stack, useFocusEffect } from 'expo-router';
import { SafeLayout } from '../../components/SafeLayout';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { StoreFilters, StoreFilter } from '../../components/StoreFilters';
import { CommentsCarousel } from '../../components/CommentsCarousel';
import { ReportSellerButton } from '../../components/ReportSellerButton';
import { usePublicSellerAdapter } from '../../hooks/use-public-seller-adapter';
import { PublicSellerProduct } from '../../hooks/products';
import { useWishlist } from '../../hooks/use-wishlist';
import { useAnalyticsUnified } from '../../hooks/use-analytics-unified';
import { usePublicSellerSections } from '../../hooks/use-public-seller-sections';
import { Ionicons } from '@expo/vector-icons';
import { FontAwesome } from '@expo/vector-icons';
import { useEffect, useCallback } from 'react';

export default function SellerStoreScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();
  const [filters, setFilters] = useState<StoreFilter>({});
  const [selectedProduct, setSelectedProduct] = useState<PublicSellerProduct | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  
  const { 
    seller, 
    products, 
    portfolio, 
    isLoading: isLoadingAdapter, 
    error,
    refetch
  } = usePublicSellerAdapter(sellerId!);
  
  const { data: sections, isLoading: isLoadingSections, error: sectionsError } = usePublicSellerSections(sellerId!);
  
  // Debug: log inicial
  useEffect(() => {
    console.log("🎯 SellerStoreScreen - sellerId:", sellerId);
    console.log("🎯 SellerStoreScreen - sections hook status:", {
      isLoading: isLoadingSections,
      hasError: !!sectionsError,
      sectionsCount: sections?.length || 0,
      sellerId: sellerId
    });
  }, [sellerId, isLoadingSections, sectionsError, sections]);
  
  // Debug: log das seções
  useEffect(() => {
    console.log("🏪 ========== DEBUG SEÇÕES ==========");
    console.log("🏪 Seções carregadas:", sections?.length || 0);
    if (sections && sections.length > 0) {
      console.log("🏪 Detalhes das seções:", sections.map(s => ({
        id: s.id,
        name: s.name,
        type: s.section_type,
        productsCount: s.products.length,
        slug: s.slug
      })));
      sections.forEach(s => {
        console.log(`🏪   - ${s.name} (${s.section_type}): ${s.products.length} produtos`);
      });
    } else {
      console.warn("⚠️ NENHUMA SEÇÃO ENCONTRADA!");
    }
    if (sectionsError) {
      console.error("❌ Erro ao carregar seções:", sectionsError);
      console.error("❌ Detalhes do erro:", JSON.stringify(sectionsError, null, 2));
    }
    console.log("🏪 ====================================");
  }, [sections, sectionsError]);

  // Analytics
  const { trackStoreView } = useAnalyticsUnified();

  // 🎯 TRACKING DE ANALYTICS: Store View
  useEffect(() => {
    if (sellerId && seller) {
      trackStoreView(sellerId, {
        seller_name: seller.brand_name,
        products_count: products?.length || 0
      });
    }
  }, [sellerId, seller, trackStoreView, products?.length]);

  // 🔄 Refetch dados quando a tela ganha foco (para atualizar rating após avaliação)
  useFocusEffect(
    useCallback(() => {
      console.log('🔄 Tela de loja ganhou foco, fazendo refetch dos dados...');
      refetch();
    }, [refetch])
  );

  // Wishlist para favoritar loja
  const { isInWishlist, addItem, removeItem } = useWishlist();
  const isStoreFavorited = isInWishlist(sellerId!);

  // Função para abrir modal do produto
  const handleProductPress = (product: PublicSellerProduct) => {
    console.log('🔍 Opening product modal:', {
      productId: product.id,
      productName: product.name,
      hasQuality: !!product.quality,
      quality: product.quality
    });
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
    // Validação flexível: só exige seleção se o produto tem opções disponíveis
    const hasSizes = product.sizes && product.sizes.length > 0;
    const hasColors = product.colors && product.colors.length > 0;
    
    if (hasSizes && !options?.size) {
      Alert.alert("Selecione um tamanho");
      return;
    }
    
    if (hasColors && !options?.color) {
      Alert.alert("Selecione uma cor");
      return;
    }
    
    console.log('Comprar produto:', product.name, 'opções:', options);
    // TODO: Implementar lógica de compra
    handleCloseModal();
  };

  // Função para favoritar/desfavoritar loja
  const handleToggleStoreFavorite = () => {
    if (!seller) return;

    if (isStoreFavorited) {
      removeItem(sellerId!);
    } else {
      addItem({
        id: sellerId!,
        name: seller.name,
        type: 'store',
        avatar: seller.avatar,
        rating: seller.rating,
        reviewCount: seller.reviewCount,
        bio: seller.bio
      });
    }
  };

  // Função para verificar se a descrição precisa de "ver mais"
  const getDescriptionText = () => {
    const bio = seller?.bio || 'Especialista em upcycling e moda sustentável. Transformando peças vintage em criações únicas e modernas.';
    return bio;
  };

  // Função para verificar se a descrição é muito longa (aproximadamente mais de 2 linhas)
  const isDescriptionLong = (text: string) => {
    return text.length > 80; // Aproximadamente 1 linha e meia de texto
  };

  // Função para truncar texto para 1 linha e meia
  const getTruncatedText = (text: string) => {
    if (text.length <= 80) return text;
    return text.substring(0, 80) + '...';
  };

  // Calcular estatísticas para filtros
  const { categories, genderCounts, filteredProducts } = useMemo(() => {
    console.log('🏪 Produtos recebidos para filtros:', products?.length);
    console.log('🏪 Primeiro produto:', products?.[0]);
    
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
      console.log('🏷️ Produto categoria:', product.name, '→', product.category);
      const category = product.category?.name || 'outros';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log('📊 Category counts:', categoryCounts);

    // Criar array de categorias com contagem
    const categories = Object.entries(categoryCounts).map(([category, count]) => ({
      id: category,
      name: category.charAt(0).toUpperCase() + category.slice(1),
      slug: category,
      productCount: count
    }));

    console.log('🎯 Categorias finais:', categories);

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
    
    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase();
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchLower) ||
        (product.description && product.description.toLowerCase().includes(searchLower))
      );
    }

    return {
      categories,
      genderCounts,
      filteredProducts: filtered
    };
  }, [products, filters]);

  // Agrupar produtos por categoria (fallback quando não há seções)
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

  const isLoading = isLoadingAdapter || isLoadingSections;

  if (isLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center">
          <Text className="text-lg text-text-secondary">Carregando loja...</Text>
        </View>
      </SafeLayout>
    );
  }

  if (error || !seller) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center px-4">
          <Text className="text-lg text-error-600 text-center mb-4">
            Erro ao carregar a loja
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            className="bg-cta px-4 py-2 rounded-lg"
          >
            <Text className="text-text-inverted font-medium">Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      </SafeLayout>
    );
  }

  const numColumns = 2;
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const width = screenWidth / numColumns;
  
  // Dimensões responsivas
  const heroHeight = screenHeight * 0.20; // 20% da altura da tela
  const baseCardHeight = screenHeight * 0.26; // 26% da altura da tela (altura base - mais reduzida)
  const expandedCardHeight = screenHeight * 0.33; // 33% da altura da tela (quando expandido)
  const cardHeight = isDescriptionExpanded ? expandedCardHeight : baseCardHeight; // Altura dinâmica
  const cardStartPosition = heroHeight * 0.7; // Card começa aos 70% da foto
  
  // Distância responsiva dos filtros - sempre mantém a mesma distância do CARD
  const spacingFromCard = screenHeight * 0.06; // Aumentar bastante a distância entre card e filtros
  
  // Posição do card no final (para calcular onde os filtros devem ficar)
  const cardEndPosition = cardStartPosition + cardHeight;
  
  // Posição dos filtros baseada no card
  const filtersTopPosition = cardEndPosition + spacingFromCard;

  return (
    <>
      <Stack.Screen 
        options={{
          headerShown: false,
        }}
      />
      <View className="flex-1 bg-background">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Hero Section com Foto de Capa */}
        <View className="relative" style={{ height: heroHeight }}>
          {/* Foto de Capa */}
          <Image
            source={{ uri: seller.coverImage || seller.avatar }}
            className="w-full h-full"
            resizeMode="cover"
          />
          
          {/* Botão Voltar */}
          <View className="absolute top-12 left-4 w-10 h-10 bg-background-inverted/50 rounded-full items-center justify-center">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-full h-full items-center justify-center"
            >
              <Ionicons name="arrow-back" size={18} color="white" />
            </TouchableOpacity>
          </View>

          {/* Botão Favoritar Loja */}
          <View className="absolute top-12 right-4 w-10 h-10 bg-background-inverted/50 rounded-full items-center justify-center">
            <TouchableOpacity
              onPress={handleToggleStoreFavorite}
              className="w-full h-full items-center justify-center"
            >
              <FontAwesome
                name={isStoreFavorited ? "heart" : "heart-o"}
                size={18}
                color={isStoreFavorited ? "#e63946" : "white"}
              />
            </TouchableOpacity>
          </View>

          
                     {/* Card com informações da loja */}
           <View 
             className="absolute bg-cardBg-primary rounded-2xl shadow-lg z-10"
             style={{ 
               left: screenWidth * 0.04,
               right: screenWidth * 0.04,
               top: cardStartPosition,
               minHeight: cardHeight, // Usar minHeight em vez de height fixo
               paddingHorizontal: screenWidth * 0.05,
               paddingTop: screenHeight * 0.06,
               paddingBottom: screenHeight * 0.012 // Reduzir ainda mais o padding inferior
             }}
           >
           
           {/* Botão de Denúncia - Canto superior direito do card */}
           <View className="absolute top-4 right-4 z-50">
             <ReportSellerButton
               sellerId={sellerId!}
               sellerName={seller?.brand_name || 'Loja'}
             />
           </View>
           
           {/* Avatar SOBREPOSTO NA FRENTE do card */}
           <View 
             className="absolute z-30 items-center" 
             style={{ 
               left: 0,
               right: 0,
               top: -screenHeight * 0.07
             }}
           >
             <View 
               className="bg-background-surface rounded-full shadow-xl"
               style={{ 
                 width: screenWidth * 0.28, 
                 height: screenWidth * 0.28,
                 padding: screenWidth * 0.015
               }}
             >
               <Image
                 source={{ uri: seller.avatar }}
                 className="w-full h-full rounded-full"
                 resizeMode="cover"
               />
             </View>
           </View>
           
            {/* Título da loja - DENTRO do card */}
            <Text 
              className="text-2xl font-bold text-text-primary text-center"
              style={{ marginBottom: screenHeight * 0.015 }}
            >
              {seller.name}
            </Text>
            
            {/* Linha separadora */}
            <View className="h-px bg-neutral-300 mx-4" style={{ marginBottom: screenHeight * 0.015 }} />
            
            {/* Rating */}
            <View 
              className="flex-row items-center justify-center"
              style={{ marginBottom: screenHeight * 0.012 }}
            >
              <Text className="text-rating">⭐</Text>
              <Text 
                className="text-base font-semibold text-text-primary"
                style={{ marginLeft: screenWidth * 0.01 }}
              >
                {seller.rating.toFixed(1)}
              </Text>
              <Text 
                className="text-sm text-text-muted"
                style={{ marginLeft: screenWidth * 0.02 }}
              >
                ({seller.reviewCount} avaliações)
              </Text>
            </View>
            
            {/* Linha separadora */}
            <View className="h-px bg-neutral-300 mx-4" style={{ marginBottom: screenHeight * 0.015 }} />
            
            {/* Tags */}
            {(() => {
              console.log("🏷️ Seller tags no render:", seller?.tags);
              console.log("🏷️ Tags length:", seller?.tags?.length);
              return null;
            })()}
            {seller.tags && seller.tags.length > 0 && (
              <View 
                className="flex-row flex-wrap justify-center"
                style={{ marginBottom: screenHeight * 0.012 }}
              >
                {seller.tags.slice(0, 3).map((tag) => (
                  <View
                    key={tag.id}
                    className="px-3 py-1 rounded-full mr-2 mb-1"
                    style={{ backgroundColor: tag.background_color }}
                  >
                    <Text
                      className="text-xs font-medium"
                      style={{ color: tag.color }}
                    >
                      {tag.label}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            

            {/* Linha separadora */}
            <View className="h-px bg-gray-200 mx-4 mb-3" />
            
            {/* Descrição - DENTRO DO CARD BRANCO */}
            <View style={{ 
              paddingHorizontal: screenWidth * 0.02,
              paddingBottom: screenHeight * 0.003, // Reduzir ainda mais o padding inferior da descrição
              paddingTop: screenHeight * 0.005,
              flex: 1 // Permitir que o container se expanda
            }}>
              <Text 
                className="text-text-secondary text-center text-sm"
                numberOfLines={isDescriptionExpanded ? undefined : 2}
                ellipsizeMode="tail"
              >
                {isDescriptionExpanded ? getDescriptionText() : getTruncatedText(getDescriptionText())}
                {isDescriptionLong(getDescriptionText()) && (
                  <Text
                    className="text-brand-500 text-sm font-medium ml-1"
                    onPress={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                  >
                    {isDescriptionExpanded ? ' Ver menos' : ' Ver mais'}
                  </Text>
                )}
              </Text>
            </View>
          </View>
        </View>

        {/* Filtros posicionados dinamicamente baseado no card */}
        <View 
          style={{ 
            position: 'absolute',
            top: filtersTopPosition,
            left: 0,
            right: 0,
            zIndex: 5
          }}
        >
          <StoreFilters
            filters={filters}
            onFilterChange={setFilters}
            categories={categories}
            genderCounts={genderCounts}
          />
        </View>

        {/* Espaçamento para os filtros posicionados absolutamente */}
        <View style={{ height: filtersTopPosition + 50 }} />
        
        {/* Seções da Loja ou Catálogo Geral (fallback) */}
        <View className="px-4 py-6">
          {/* Usar seções se existirem */}
          {sections && sections.length > 0 ? (
            sections.map((section) => {
              const displayProducts = section.products.slice(0, section.display_limit || 4);
              
              // TEMPORÁRIO: Mostrar seções MANUAL mesmo sem produtos para debug
              // Se for seção MANUAL sem produtos, mostrar mensagem
              if (displayProducts.length === 0 && section.section_type !== "MANUAL") {
                return null;
              }
              
              return (
                <View key={section.id} className="mb-8">
                  <View className="flex-row items-center justify-between mb-3">
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-text-primary">
                        {section.name}
                      </Text>
                      {/* Mostrar descrição apenas para seções MANUAL */}
                      {section.description && section.section_type !== "AUTO" && (
                        <Text className="text-text-secondary text-sm mt-1">
                          {section.description}
                        </Text>
                      )}
                    </View>
                    {displayProducts.length > 0 && (
                      <TouchableOpacity
                        onPress={() => router.push(`/seller/${sellerId}/products?section=${section.slug}`)}
                        className="bg-brand-50 px-3 py-1 rounded-full ml-2"
                      >
                        <Text className="text-sm text-brand-600 font-medium">
                          Ver todos ({section.products.length})
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  
                  {displayProducts.length > 0 ? (
                    <FlatList
                      data={displayProducts}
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
                  ) : section.section_type === "MANUAL" ? (
                    <View className="bg-neutral-50 rounded-lg p-4 border border-neutral-200">
                      <Text className="text-text-secondary text-center">
                        Esta seção ainda não tem produtos adicionados.
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })
          ) : (
            /* Fallback: agrupar por categoria quando não há seções */
            Object.entries(productsByCategory).map(([category, categoryProducts]) => (
              <View key={category} className="mb-8">
                <View className="flex-row items-center justify-between mb-3">
                  <Text className="text-lg font-semibold text-text-primary capitalize">
                    {category}
                  </Text>
                  <TouchableOpacity
                    onPress={() => router.push(`/seller/${sellerId}/products?category=${category}`)}
                    className="bg-brand-50 px-3 py-1 rounded-full"
                  >
                    <Text className="text-sm text-brand-600 font-medium">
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
            ))
          )}
        </View>

        {/* Carousel de comentários */}
        <View className="mt-14">
          <CommentsCarousel
            sellerId={sellerId!}
            interval={7000}
          />
        </View>
      </ScrollView>

      {/* Modal do Produto */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]} // Reviews vazios por enquanto
        onClose={handleCloseModal}
        onBuy={handleBuyProduct}
      />

    </View>
    </>
  );
}
