import React, { useEffect, useRef } from 'react';
import { FlatList, View, Text, Image, Dimensions, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useSellerReviewsCarousel } from '../hooks/use-seller-reviews-carousel';
import { useRouter } from 'expo-router';

interface Props {
  sellerId: string; // Obrigatório - ID do vendedor
  interval?: number; // ms
}

export const CommentsCarousel: React.FC<Props> = ({ sellerId, interval = 7000 }) => {
  const width = Dimensions.get('window').width;
  const listRef = useRef<FlatList>(null);
  const indexRef = useRef(0);
  const router = useRouter();

  // Buscar dados reais do Supabase
  const { reviews: reviewsData, isLoading } = useSellerReviewsCarousel(sellerId);

  // Função para navegar para página de avaliações
  const handlePress = () => {
    console.log("🎯 Clique no carrossel detectado, navegando para:", `/seller/${sellerId}/reviews`);
    router.push(`/seller/${sellerId}/reviews`);
  };

  useEffect(() => {
    if (reviewsData.length === 0) return;
    const id = setInterval(() => {
      indexRef.current = (indexRef.current + 1) % reviewsData.length;
      listRef.current?.scrollToIndex({ index: indexRef.current, animated: true });
    }, interval);
    return () => clearInterval(id);
  }, [reviewsData, interval]);

  if (isLoading) {
    return (
      <View className="items-center justify-center py-8">
        <Text className="text-gray-500">Carregando avaliações...</Text>
      </View>
    );
  }

  // Mostrar mensagem quando não há avaliações
  if (!reviewsData.length) {
    return (
      <View className="items-center justify-center py-8 px-4">
        <TouchableOpacity 
          activeOpacity={0.9} 
          onPress={handlePress}
          style={{ width: width * 0.85 }}
        >
          <View className="bg-white rounded-xl shadow-lg p-6 items-center">
            <FontAwesome name="star-o" size={32} color="#9CA3AF" />
            <Text className="text-lg font-semibold text-gray-900 mt-3 text-center">
              Esta loja ainda não possui avaliações
            </Text>
            <Text className="text-sm text-gray-500 mt-2 text-center">
              Seja o primeiro a avaliar os produtos desta loja!
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      horizontal
      pagingEnabled
      data={reviewsData}
      keyExtractor={(r) => r.id}
      renderItem={({ item }) => (
        <TouchableOpacity activeOpacity={0.9} onPress={handlePress} style={{ width }} className="items-center justify-center px-4">
          <View
            style={{ width: width * 0.85, elevation: 4 }}
            className="bg-white rounded-xl shadow-lg p-4"
          >
            {/* Header */}
            <View className="flex-row justify-between items-center mb-2">
              <Text className="font-semibold text-gray-900 mr-4" numberOfLines={1}>
                {item.author}
              </Text>
              <View className="flex-row items-center">
                <FontAwesome name="star" size={14} color="#FACC15" />
                <Text className="ml-1 text-gray-800 text-sm">{item.rating.toFixed(1)}</Text>
              </View>
            </View>
            {/* Body */}
            <View className="flex-row items-start">
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  className="w-16 h-16 rounded-lg mr-4"
                />
              ) : (
                <View className="w-16 h-16 rounded-lg mr-4 bg-gray-200 items-center justify-center">
                  <FontAwesome name="user" size={24} color="#9CA3AF" />
                </View>
              )}
              <Text className="flex-1 text-gray-700" numberOfLines={4}>
                {item.comment}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
      showsHorizontalScrollIndicator={false}
    />
  );
}; 