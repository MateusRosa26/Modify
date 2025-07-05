import React from 'react';
import { View, Text, Image } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

interface Props {
  name: string;
  avatar: string;
  rating: number;
}

export const SellerHeader: React.FC<Props> = ({ name, avatar, rating }) => {
  return (
    <View className="flex-row items-center px-4 py-4 bg-background border-b border-gray-200">
      <Image
        source={{ uri: avatar }}
        className="w-24 h-24 rounded-full mr-4"
      />
      <View className="flex-1 items-center">
        <Text className="text-lg font-semibold text-gray-900" numberOfLines={1}>
          {name}
        </Text>
      </View>
      <View className="flex-row items-center">
        <FontAwesome name="star" size={18} color="#FACC15" />
        <Text className="ml-1 font-medium text-gray-800">{rating.toFixed(1)}</Text>
      </View>
    </View>
  );
}; 