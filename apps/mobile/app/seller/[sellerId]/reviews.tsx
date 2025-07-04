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
import { useSellerReviews } from '../../../mock/hooks/useSellerReviews';
import { Review } from '../../../mock/types/seller';
import { FontAwesome } from '@expo/vector-icons';

export default function SellerReviewsScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useSellerReviews(sellerId!);

  const reviews = (data?.pages.flat() as Review[]) ?? [];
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
          <Image source={{ uri: item.image }} className="w-20 h-20 rounded-lg mr-4" />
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
        <Text className="text-lg font-semibold text-primary">Avaliações</Text>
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