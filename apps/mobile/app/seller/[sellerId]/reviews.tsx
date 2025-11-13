import React, { useCallback } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useSellerReviewsCarousel } from '../../../hooks/use-seller-reviews-carousel';
import { FontAwesome } from '@expo/vector-icons';
import { Ionicons } from '@expo/vector-icons';
import { SafeLayout } from '../../../components/SafeLayout';

export default function SellerReviewsScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();
  
  const {
    reviews,
    isLoading,
    error,
  } = useSellerReviewsCarousel(sellerId!);

  const renderItem = useCallback(({ item }) => {
    return (
      <View className="bg-white rounded-xl shadow-sm mx-4 mb-4 p-4" style={{ elevation: 2 }}>
        {/* Header */}
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-1">
            <Text className="font-semibold text-gray-900" numberOfLines={1}>
              {item.author}
            </Text>
            {item.is_verified && (
              <View className="flex-row items-center mt-1">
                <FontAwesome name="check-circle" size={12} color="#10B981" />
                <Text className="ml-1 text-xs text-green-600">Compra verificada</Text>
              </View>
            )}
          </View>
          <View className="flex-row items-center">
            <FontAwesome name="star" size={14} color="#FACC15" />
            <Text className="ml-1 text-gray-800 text-sm font-semibold">{item.rating.toFixed(1)}</Text>
          </View>
        </View>
        {/* Body */}
        <View className="flex-row items-start">
          {item.image ? (
            <Image 
              source={{ uri: item.image }} 
              className="w-20 h-20 rounded-lg mr-4" 
              resizeMode="cover"
            />
          ) : (
            <View className="w-20 h-20 rounded-lg mr-4 bg-gray-200 items-center justify-center">
              <FontAwesome name="image" size={24} color="#9CA3AF" />
            </View>
          )}
          <View className="flex-1">
            <Text className="text-gray-700 leading-5">{item.comment}</Text>
          </View>
        </View>
      </View>
    );
  }, []);

  // Adicionar estado vazio quando não há avaliações
  if (!isLoading && reviews.length === 0) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeLayout className="flex-1 bg-background">
          <View className="px-4 mb-4 pt-4">
            <TouchableOpacity onPress={() => router.back()} className="py-2 pr-4 self-start">
              <Ionicons name="arrow-back" size={24} color="#000" />
            </TouchableOpacity>
          </View>
          <View className="flex-1 items-center justify-center px-4">
            <FontAwesome name="star-o" size={48} color="#9CA3AF" />
            <Text className="text-xl font-semibold text-gray-900 mt-4 text-center">
              Esta loja ainda não possui avaliações
            </Text>
            <Text className="text-gray-500 mt-2 text-center">
              Seja o primeiro a avaliar os produtos desta loja!
            </Text>
          </View>
        </SafeLayout>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeLayout className="flex-1 bg-background">
          <View className="flex-1 items-center justify-center p-4">
            <Text className="text-red-500 text-center mb-2">Erro ao carregar avaliações</Text>
            <Text className="text-gray-500 text-center text-sm">{error.message}</Text>
          </View>
        </SafeLayout>
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeLayout className="flex-1 bg-background">
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator />
          </View>
        </SafeLayout>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeLayout className="flex-1 bg-background">
        <View className="px-4 mb-4 pt-4">
          <TouchableOpacity onPress={() => router.back()} className="py-2 pr-4 self-start">
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
        </View>
        <FlatList
          data={reviews}
          keyExtractor={(r) => r.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </SafeLayout>
    </>
  );
} 