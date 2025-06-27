import React from 'react';
import { ScrollView, View, Text, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSellers } from '../../mock/hooks/useSellers';

export default function SellersList() {
  const { data = [] } = useSellers();
  const router = useRouter();

  return (
    <ScrollView className="flex-1 bg-white px-4 py-6">
      <Text className="text-2xl font-semibold mb-4">Lojas</Text>
      {data.map((seller) => (
        <TouchableOpacity
          key={seller.id}
          className="flex-row items-center mb-4"
          onPress={() => router.push(`/seller/${seller.id}`)}
        >
          <Image source={{ uri: seller.avatar }} className="w-16 h-16 rounded-full mr-3" />
          <View className="flex-1">
            <Text className="text-lg font-medium" numberOfLines={1}>
              {seller.name}
            </Text>
            <Text className="text-gray-600">⭐ {seller.rating.toFixed(1)}</Text>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
} 