import React from 'react';
import { View, Text, Image } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useAnalyticsUnified } from '../hooks/use-analytics-unified';

interface Props {
  name: string;
  avatar: string;
  rating: number;
  bio?: string; // Descrição da loja
  seller_id?: string; // ID do vendedor para analytics
}

export const SellerHeader: React.FC<Props> = ({ name, avatar, rating, bio, seller_id }) => {
  const { trackStoreView } = useAnalyticsUnified();

  // Track store view when component mounts
  React.useEffect(() => {
    if (seller_id) {
      trackStoreView(seller_id);
    }
  }, [seller_id, trackStoreView]);

  return (
    <View className="px-4 py-4 bg-background border-b border-gray-200">
      {/* Header principal com avatar, nome e rating */}
      <View className="flex-row items-center mb-3">
        <Image
          source={{ uri: avatar }}
          className="w-24 h-24 rounded-full mr-4"
        />
        <View className="flex-1 items-center justify-center" style={{ marginLeft: -28 }}>
          <Text className="text-lg font-semibold text-gray-900 text-center" numberOfLines={1}>
            {name}
          </Text>
        </View>
        <View className="flex-row items-center">
          <FontAwesome name="star" size={18} color="#FACC15" />
          <Text className="ml-1 font-medium text-gray-800">{rating.toFixed(1)}</Text>
        </View>
      </View>
      
      {/* Descrição da loja */}
      {bio && (
        <View className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
          <Text className="text-sm text-gray-700 leading-5" numberOfLines={3}>
            {bio}
          </Text>
        </View>
      )}
    </View>
  );
}; 