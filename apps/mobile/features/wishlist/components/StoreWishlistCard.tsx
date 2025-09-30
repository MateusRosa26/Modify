// Card para exibir lojas favoritadas na wishlist
// Baseado no design do WishlistCard existente
import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StoreWishlistCardProps } from '../types/wishlist';

export const StoreWishlistCard: React.FC<StoreWishlistCardProps> = ({
  store,
  onRemove,
  onPress
}) => {
  return (
    <View className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100">
      <View className="flex-row">
        {/* Store Avatar */}
        <TouchableOpacity
          onPress={onPress}
          className="mr-4"
          activeOpacity={0.7}
        >
          {store.avatar && (
            <Image
              source={{ uri: store.avatar }}
              className="w-20 h-20 rounded-lg"
              resizeMode="cover"
            />
          )}
        </TouchableOpacity>
        
        {/* Store Info */}
        <View className="flex-1">
          <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
          >
            <Text className="font-semibold text-gray-900 text-lg mb-1">
              {store.name}
            </Text>
            {store.rating > 0 && (
              <Text className="text-gray-600 text-sm mb-1">
                {'⭐ '}{store.rating.toFixed(1)} ({store.reviewCount || 0} avaliações)
              </Text>
            )}
            {store.bio && (
              <Text className="text-gray-500 text-sm mb-2" numberOfLines={2}>
                {store.bio}
              </Text>
            )}
          </TouchableOpacity>
          
          {/* Action Buttons */}
          <View className="flex-row space-x-3">
            <TouchableOpacity 
              className="flex-1 bg-primary py-3 rounded-lg items-center"
              onPress={onPress}
            >
              <Text className="text-white font-semibold">
                Ver Loja
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="w-12 h-12 bg-red-50 rounded-lg items-center justify-center"
              onPress={() => onRemove(store.id)}
            >
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};
