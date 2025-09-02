import React, { useCallback } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePublicSellerReviews } from '../../../hooks/use-public-seller-reviews';
import { Review } from '../../../mock/types/seller';
import { FontAwesome } from '@expo/vector-icons';

export default function SellerReviewsScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const {
    reviews: rawReviews,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = usePublicSellerReviews(sellerId!);

  // Adaptar reviews para formato mock
  const reviews: Review[] = rawReviews.map(review => ({
    id: review.id,
    sellerId: sellerId!, // Usar o sellerId da URL
    productId: "", // Placeholder já que não temos product_id
    author: review.user_name,
    rating: review.rating,
    comment: review.content || "",
    image: "", // Sem imagem por enquanto
  }));
  const router = useRouter();

  const renderItem = useCallback(({ item }: { item: Review }) => {
    return (
      <View className="bg-white rounded-xl shadow-sm mx-4 mb-4 p-4" style={{ elevation: 2 }}>
        {/* Header */}
        <View className="flex-row justify-between items-center mb-2">
          <Text className="font-semibold text-gray-900 mr-2" numberOfLines={1}>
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
            <Image source={{ uri: item.image }} className="w-20 h-20 rounded-lg mr-4" />
          ) : (
            <View className="w-20 h-20 rounded-lg mr-4 bg-gray-200 items-center justify-center">
              <FontAwesome name="user" size={32} color="#9CA3AF" />
            </View>
          )}
          <Text className="flex-1 text-gray-700">{item.comment}</Text>
        </View>
      </View>
    );
  }, []);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  if (error) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-red-500 text-center mb-2">Erro ao carregar avaliações</Text>
        <Text className="text-gray-500 text-center text-sm">{error.message}</Text>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background pt-4">
      <View className="px-4 mb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()} className="py-2 pr-4">
          <Text className="text-secondary">Voltar</Text>
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-black">Avaliações</Text>
        <View style={{ width: 60 }} />
      </View>

      <FlatList
        data={reviews}
        keyExtractor={(r) => r.id}
        renderItem={renderItem}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          isFetchingNextPage ? <ActivityIndicator className="my-4" /> : null
        }
      />
    </View>
  );
} 