import React, { useMemo, useState, useRef, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ScrollView, ActivityIndicator, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FontAwesome } from '@expo/vector-icons';
import { usePublicSellersAdapter } from '../../hooks/use-public-sellers-adapter';
import { usePublicSellerProducts } from '../../hooks/products';
import { useWishlist } from '../../hooks/use-wishlist';
import { useSellerTags } from '../../hooks/use-seller-tags';
import { getTagStyle } from '../../constants/seller-tags';

// Cache local para esta view (persiste entre montagens)
let storesCache: {
  data: any[] | null;
  lastFetched: number | null;
  selectedTag: string | null;
} = {
  data: null,
  lastFetched: null,
  selectedTag: null,
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

// Ordem customizada dos filtros de lojas
const TAG_ORDER = [
  'casual',
  'praia',
  'streetwear',
  'minimalista',
  'esportivo',
  'alfaiataria',
  'festa',
  'surf-skate',
  'intima',
  'boho',
  'vintage',
  'homewear',
  'luxo',
  'sustentavel',
  'dark',
  'y2k',
  'infantil',
];

export const ExploreStoresContent = React.memo(() => {
  const router = useRouter();
  const { sellers: fetchedSellers, isLoading: fetchedIsLoading, error: fetchedError, refetch } = usePublicSellersAdapter();
  const { isInWishlist, addItem, removeItem } = useWishlist();
  const { tags: availableTags, isLoading: tagsLoading } = useSellerTags();
  
  // Verificar se o cache é válido
  const isCacheValid = storesCache.lastFetched && (Date.now() - storesCache.lastFetched < CACHE_DURATION);
  
  // Usar cache se válido, senão usar dados buscados
  const sellers = isCacheValid && storesCache.data ? storesCache.data : fetchedSellers;
  const isLoading = isCacheValid && storesCache.data ? false : fetchedIsLoading;
  const error = fetchedError;
  
  // Atualizar cache quando dados forem buscados com sucesso
  useEffect(() => {
    if (fetchedSellers && !fetchedIsLoading && !fetchedError) {
      storesCache.data = fetchedSellers;
      storesCache.lastFetched = Date.now();
    }
  }, [fetchedSellers, fetchedIsLoading, fetchedError]);
  
  // Dimensões da tela para responsividade
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const baseFontSize = screenWidth * 0.04;
  
  const [selectedTag, setSelectedTag] = useState<string | null>(storesCache.selectedTag || null);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const [isAtStart, setIsAtStart] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);
  
  // Atualizar cache quando selectedTag mudar
  useEffect(() => {
    storesCache.selectedTag = selectedTag;
  }, [selectedTag]);

  // Filtrar e ordenar lojas
  const filteredAndSortedStores = useMemo(() => {
    if (!sellers) return [];
    
    let filteredSellers = sellers;
    if (selectedTag) {
      filteredSellers = sellers.filter(seller => 
        seller.tags?.some(tag => tag.value === selectedTag)
      );
    }
    
    return [...filteredSellers].sort((a, b) => {
      const getPlanPriority = (plan: string | undefined) => {
        switch (plan) {
          case 'PRO': return 3;
          case 'PLUS': return 1;
          case 'FREE': return 1;
          default: return 1;
        }
      };
      
      const priorityA = getPlanPriority(a.subscription_plan || a.active_subscription?.plan?.slug?.toUpperCase());
      const priorityB = getPlanPriority(b.subscription_plan || b.active_subscription?.plan?.slug?.toUpperCase());
      
      if (priorityA !== priorityB) {
        return priorityB - priorityA;
      }
      
      return b.rating - a.rating;
    });
  }, [sellers, selectedTag]);

  const filteredTags = useMemo(() => {
    if (!availableTags || !sellers) return [];
    
    // Extrair todas as tags que estão sendo usadas pelas lojas
    const tagsInUse = new Set<string>();
    sellers.forEach(seller => {
      if (seller.tags && Array.isArray(seller.tags)) {
        seller.tags.forEach((tag: any) => {
          const tagValue = tag.value || tag;
          if (tagValue) {
            tagsInUse.add(tagValue.toLowerCase());
          }
        });
      }
    });
    
    console.log('🏷️ Tags em uso pelas lojas:', Array.from(tagsInUse));
    console.log('🏷️ Total de tags disponíveis:', availableTags.length);
    
    // Filtrar apenas tags que têm lojas correspondentes
    const tagsWithStores = availableTags.filter(tag => {
      const tagValue = tag.value.toLowerCase();
      const hasStores = tagsInUse.has(tagValue);
      if (!hasStores) {
        console.log(`⚠️ Tag "${tag.label}" (${tag.value}) não tem lojas correspondentes`);
      }
      return hasStores;
    });
    
    console.log('🏷️ Tags com lojas:', tagsWithStores.length);
    
    // Ordenar tags de acordo com a ordem customizada
    const sortedTags = [...tagsWithStores].sort((a, b) => {
      const indexA = TAG_ORDER.indexOf(a.value.toLowerCase());
      const indexB = TAG_ORDER.indexOf(b.value.toLowerCase());
      
      // Se ambos estão na lista de ordem, ordenar por índice
      if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
      }
      
      // Se apenas A está na lista, A vem primeiro
      if (indexA !== -1) return -1;
      
      // Se apenas B está na lista, B vem primeiro
      if (indexB !== -1) return 1;
      
      // Se nenhum está na lista, manter ordem alfabética
      return a.label.localeCompare(b.label);
    });
    
    return sortedTags;
  }, [availableTags, sellers]);

  const shouldShowScrollIndicator = useMemo(() => {
    return filteredTags.length > 4;
  }, [filteredTags.length]);

  const renderStore = ({ item: store }: { item: any }) => {
    return <StoreCard store={store} />;
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-background-DEFAULT">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="text-gray-600 mt-4">Carregando lojas...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center p-4 bg-background-DEFAULT">
        <Text className="text-red-500 text-center mb-2">Erro ao carregar lojas</Text>
        <Text className="text-gray-500 text-center text-sm">{error.message}</Text>
        <TouchableOpacity 
          className="mt-4 bg-blue-500 px-4 py-2 rounded-lg"
          onPress={() => refetch()}
        >
          <Text className="text-white font-semibold">Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background-DEFAULT">
      {/* Botão de limpar filtros */}
      {selectedTag && (
        <View className="flex-row justify-center py-2">
          <TouchableOpacity
            onPress={() => setSelectedTag(null)}
            style={{
              paddingHorizontal: screenWidth * 0.04,
              paddingVertical: screenHeight * 0.01,
              backgroundColor: '#F5F5F5',
              borderRadius: screenWidth * 0.1,
            }}
            activeOpacity={0.7}
          >
            <Text 
              style={{
                fontSize: baseFontSize * 0.8,
                fontWeight: '500',
                color: '#404040',
              }}
            >
              Limpar filtros
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Filtros por tags */}
      {!tagsLoading && filteredTags.length > 0 && (
        <View 
          className="bg-background-surface border-b border-neutral-200"
          style={{
            paddingVertical: screenHeight * 0.015,
          }}
        >
          <View className="relative">
            <ScrollView 
              ref={scrollViewRef}
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ 
                paddingHorizontal: screenWidth * 0.04,
              }}
              onScroll={(event) => {
                const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
                setScrollPosition(contentOffset.x);
                const isAtEndNow = contentOffset.x + layoutMeasurement.width >= contentSize.width - 10;
                const isAtStartNow = contentOffset.x <= 10;
                setIsAtEnd(isAtEndNow);
                setIsAtStart(isAtStartNow);
              }}
              scrollEventThrottle={16}
            >
              <TouchableOpacity
                onPress={() => setSelectedTag(null)}
                style={{
                  paddingHorizontal: screenWidth * 0.04,
                  paddingVertical: screenHeight * 0.008,
                  borderRadius: screenWidth * 0.1,
                  marginRight: screenWidth * 0.02,
                  backgroundColor: !selectedTag ? '#3B82F6' : '#E5E5E5',
                }}
              >
                <Text style={{
                  fontSize: baseFontSize * 0.8,
                  fontWeight: '500',
                  color: !selectedTag ? '#FFFFFF' : '#404040',
                }}>
                  Todas
                </Text>
              </TouchableOpacity>
              {filteredTags.map((tag) => {
                const isSelected = selectedTag === tag.value;
                return (
                  <TouchableOpacity
                    key={tag.id}
                    onPress={() => setSelectedTag(isSelected ? null : tag.value)}
                    style={{
                      paddingHorizontal: screenWidth * 0.04,
                      paddingVertical: screenHeight * 0.008,
                      borderRadius: screenWidth * 0.1,
                      marginRight: screenWidth * 0.02,
                      backgroundColor: isSelected ? '#3B82F6' : '#F5F5F5',
                    }}
                  >
                    <Text style={{
                      fontSize: baseFontSize * 0.8,
                      fontWeight: '500',
                      color: isSelected ? '#FFFFFF' : '#404040',
                    }}>
                      {tag.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            
            {shouldShowScrollIndicator && !isAtEnd && (
              <View 
                className="absolute right-0 top-0 bottom-0 flex items-center justify-center"
                style={{ width: screenWidth * 0.12 }}
              >
                <View 
                  style={{
                    position: 'absolute',
                    top: 0,
                    right: 0,
                    bottom: 0,
                    width: screenWidth * 0.12,
                    backgroundColor: 'rgba(255,255,255,0.9)',
                  }}
                />
                <TouchableOpacity
                  onPress={() => {
                    const nextPosition = scrollPosition + screenWidth * 0.8;
                    scrollViewRef.current?.scrollTo({
                      x: nextPosition,
                      animated: true
                    });
                  }}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: screenWidth * 0.03,
                    padding: screenWidth * 0.01,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: 2,
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="chevron-forward" 
                    size={screenWidth * 0.035} 
                    color="#6B7280"
                  />
                </TouchableOpacity>
              </View>
            )}

            {shouldShowScrollIndicator && isAtEnd && !isAtStart && (
              <View 
                className="absolute left-0 top-0 bottom-0 flex items-center justify-center"
                style={{ width: screenWidth * 0.12 }}
              >
                <View 
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    bottom: 0,
                    width: screenWidth * 0.12,
                    backgroundColor: 'rgba(255,255,255,0.9)',
                  }}
                />
                <TouchableOpacity
                  onPress={() => {
                    scrollViewRef.current?.scrollTo({
                      x: 0,
                      animated: true
                    });
                  }}
                  style={{
                    backgroundColor: 'white',
                    borderRadius: screenWidth * 0.03,
                    padding: screenWidth * 0.01,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: 2,
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons 
                    name="chevron-back" 
                    size={screenWidth * 0.035} 
                    color="#6B7280"
                  />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      )}
      
      <FlatList
        data={filteredAndSortedStores}
        renderItem={renderStore}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ 
          padding: screenWidth * 0.04,
          paddingBottom: screenHeight * 0.1,
        }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
});

ExploreStoresContent.displayName = 'ExploreStoresContent';

// Componente de Card da Loja
function StoreCard({ store }: { store: any }) {
  const router = useRouter();
  const { products } = usePublicSellerProducts(store.id);
  const { isInWishlist, addItem, removeItem } = useWishlist();
  
  const displayProducts = products?.slice(0, 3) || [];
  const isFavorited = isInWishlist(store.id);
  
  const handleToggleFavorite = (e: any) => {
    e.stopPropagation();
    if (isFavorited) {
      removeItem(store.id);
    } else {
      addItem({
        id: store.id,
        name: store.name,
        type: 'store',
        avatar: store.avatar,
        rating: store.rating,
        reviewCount: store.reviewCount,
        bio: store.bio
      });
    }
  };

  return (
    <TouchableOpacity
      className="bg-white rounded-xl shadow-sm mb-4 overflow-hidden border border-gray-100"
      onPress={() => router.push(`/seller/${store.id}`)}
      activeOpacity={0.8}
    >
      <View className="p-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center flex-1">
            <Image
              source={{ uri: store.avatar }}
              className="w-16 h-16 rounded-full mr-3"
              resizeMode="cover"
            />
            <View className="flex-1">
              <View className="flex-row items-center mb-1">
                <Text className="text-lg font-bold text-gray-900 flex-1" numberOfLines={1}>
                  {store.name}
                </Text>
              </View>
              
              <View className="flex-row items-center mb-2">
                <View className="flex-row items-center">
                  <Ionicons name="star" size={16} color="#FACC15" />
                  <Text className="text-sm font-medium text-gray-700 ml-1">
                    {store.rating.toFixed(1)}
                  </Text>
                </View>
              </View>
              
              {store.tags && store.tags.length > 0 && (
                <View className="flex-row flex-wrap" style={{ gap: 6 }}>
                  {store.tags.slice(0, 3).map((tag: any, index: number) => {
                    const tagStyle = getTagStyle(tag.value || tag);
                    return (
                      <View 
                        key={tag.id || tag} 
                        className={`px-2 py-1 rounded-full border ${tagStyle.backgroundColor}`}
                      >
                        <Text className={`text-xs font-medium ${tagStyle.color}`} numberOfLines={1}>
                          {tag.label || tag.value || tag}
                        </Text>
                      </View>
                    );
                  })}
                  {store.tags.length > 3 && (
                    <View className="px-2 py-1 rounded-full bg-gray-100">
                      <Text className="text-xs font-medium text-gray-600">
                        +{store.tags.length - 3}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          </View>
          
          <TouchableOpacity
            onPress={handleToggleFavorite}
            className="p-2"
          >
            <FontAwesome
              name={isFavorited ? "heart" : "heart-o"}
              size={20}
              color={isFavorited ? "#e63946" : "#9CA3AF"}
            />
          </TouchableOpacity>
        </View>
      </View>

      {displayProducts.length > 0 && (
        <View className="px-4 pb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-semibold text-gray-700">
              Produtos
            </Text>
            <TouchableOpacity
              onPress={() => router.push(`/seller/${store.id}`)}
              className="flex-row items-center"
            >
              <Text className="text-xs text-blue-500 font-medium mr-1">
                Ver loja
              </Text>
              <Ionicons name="chevron-forward" size={12} color="#3B82F6" />
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
          >
            {displayProducts.map((product: any, index: number) => {
              const productImage = product.images?.[0]?.image || 'https://picsum.photos/seed/product/200';
              
              return (
                <TouchableOpacity
                  key={`${store.id}-${product.id}-${index}`}
                  className="mr-3"
                  onPress={() => router.push(`/product/${product.id}` as any)}
                >
                  <View className="relative">
                    <Image
                      source={{ uri: productImage }}
                      className="w-20 h-24 rounded-lg mb-2"
                      resizeMode="cover"
                    />
                    
                    {product.sale_price && product.sale_price > 0 && product.sale_price < product.price && (
                      <View className="absolute top-1 right-1 bg-red-500 px-1.5 py-0.5 rounded-full">
                        <Text className="text-white text-xs font-bold">
                          -{Math.round(((product.price - product.sale_price) / product.price) * 100)}%
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-xs font-medium text-gray-700 mb-1" numberOfLines={1}>
                    {product.name}
                  </Text>
                  
                  {product.sale_price && product.sale_price > 0 ? (
                    <View>
                      <Text className="text-xs font-bold text-green-600">
                        R$ {product.sale_price.toFixed(2).replace('.', ',')}
                      </Text>
                      <Text className="text-xs text-gray-500 line-through">
                        R$ {product.price.toFixed(2).replace('.', ',')}
                      </Text>
                    </View>
                  ) : (
                    <Text className="text-xs font-bold text-gray-900">
                      R$ {product.price.toFixed(2).replace('.', ',')}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </TouchableOpacity>
  );
}

