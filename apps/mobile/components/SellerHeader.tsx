import React from 'react';
import { View, Text, Image } from 'react-native';
import { StarIcon } from 'react-native-heroicons/solid';
import { cn } from '@modify/utils';

interface Props {
  name: string;
  avatar: string;
  rating: number;
}

export const SellerHeader: React.FC<Props> = ({ name, avatar, rating }) => {
  return (
    <View className="flex-row items-center px-4 py-3 bg-white">
      <Image
        source={{ uri: avatar }}
        className="w-14 h-14 rounded-full mr-4"
      />
      <View className="flex-1">
        <Text className="text-lg font-semibold text-gray-900" numberOfLines={1}>
          {name}
        </Text>
      </View>
      <View className="flex-row items-center">
        <StarIcon color="#FACC15" size={18} />
        <Text className="ml-1 font-medium text-gray-800">{rating.toFixed(1)}</Text>
      </View>
    </View>
  );
}; 