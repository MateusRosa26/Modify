import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface WishlistCardProps {
  item: {
    id: string;
    name: string;
    price: number;
    image?: string;
    color?: string;
    size?: string;
  };
  onAddToCart: (item: any) => void;
  onRemove: (id: string) => void;
  onPress?: () => void;
}

export const WishlistCard: React.FC<WishlistCardProps> = ({
  item,
  onAddToCart,
  onRemove,
  onPress
}) => {
  return (
    <View className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100">
      <View className="flex-row">
        {/* Product Image */}
        <TouchableOpacity
          onPress={onPress}
          className="mr-4"
          activeOpacity={0.7}
        >
          {item.image && (
            <Image
              source={{ uri: item.image }}
              className="w-20 h-20 rounded-lg"
              resizeMode="cover"
            />
          )}
        </TouchableOpacity>
        
        {/* Product Info */}
        <View className="flex-1">
          <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.7}
          >
            <Text className="font-semibold text-gray-900 text-lg mb-1">
              {item.name}
            </Text>
            {item.color && (
              <Text className="text-gray-600 text-sm mb-1">
                Cor: {item.color}
              </Text>
            )}
            {item.size && (
              <Text className="text-gray-600 text-sm mb-2">
                Tamanho: {item.size}
              </Text>
            )}
            <Text className="text-primary font-bold text-lg mb-3">
              R$ {item.price.toFixed(2)}
            </Text>
          </TouchableOpacity>
          
          {/* Action Buttons */}
          <View className="flex-row space-x-3">
            <TouchableOpacity 
              className="flex-1 bg-primary py-3 rounded-lg items-center"
              onPress={() => onAddToCart(item)}
            >
              <Text className="text-white font-semibold">
                Adicionar ao Carrinho
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="w-12 h-12 bg-red-50 rounded-lg items-center justify-center"
              onPress={() => onRemove(item.id)}
            >
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}; 