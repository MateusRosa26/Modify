import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CartItemCardProps {
  item: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    color?: string;
    size?: string;
  };
  onIncrease: (id: string, color?: string, size?: string) => void;
  onDecrease: (id: string, color?: string, size?: string) => void;
  onRemove: (id: string, color?: string, size?: string) => void;
  onPress?: () => void;
}

export const CartItemCard: React.FC<CartItemCardProps> = ({
  item,
  onIncrease,
  onDecrease,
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
          
          {/* Quantity Controls */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center bg-gray-100 rounded-lg">
              <TouchableOpacity
                onPress={() => onDecrease(item.id, item.color, item.size)}
                className="w-10 h-10 items-center justify-center"
              >
                <Ionicons name="remove" size={20} color="#374151" />
              </TouchableOpacity>
              <Text className="px-4 font-semibold text-gray-900">
                {item.quantity}
              </Text>
              <TouchableOpacity
                onPress={() => onIncrease(item.id, item.color, item.size)}
                className="w-10 h-10 items-center justify-center"
              >
                <Ionicons name="add" size={20} color="#374151" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              className="w-10 h-10 bg-red-50 rounded-lg items-center justify-center"
              onPress={() => onRemove(item.id, item.color, item.size)}
            >
              <Ionicons name="trash-outline" size={16} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}; 