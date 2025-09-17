import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAnalyticsUnified } from '../hooks/use-analytics-unified';

interface CartItemCardProps {
  item: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
    color?: string;
    size?: string;
    seller_id?: string; // ID do vendedor para analytics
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
  const { trackCartAdd } = useAnalyticsUnified();

  const handleIncrease = () => {
    onIncrease(item.id, item.color, item.size);
    // Track cart add when quantity increases
    if (item.seller_id) {
      trackCartAdd(item.id, item.seller_id, item.quantity + 1);
    }
  };

  const handleDecrease = () => {
    onDecrease(item.id, item.color, item.size);
    // Track cart add when quantity decreases (still counts as cart activity)
    if (item.seller_id && item.quantity > 1) {
      trackCartAdd(item.id, item.seller_id, item.quantity - 1);
    }
  };

  return (
    <View className="bg-cardBg-primary rounded-xl p-4 mb-4 shadow-sm border border-neutral-100">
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
            <Text className="font-semibold text-text-primary text-lg mb-1">
              {item.name}
            </Text>
            {item.color && (
              <Text className="text-text-muted text-sm mb-1">
                Cor: {item.color}
              </Text>
            )}
            {item.size && (
              <Text className="text-text-muted text-sm mb-2">
                Tamanho: {item.size}
              </Text>
            )}
            <Text className="text-text-primary font-bold text-lg mb-3">
              R$ {item.price.toFixed(2)}
            </Text>
          </TouchableOpacity>
          
          {/* Quantity Controls */}
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center bg-neutral-200 rounded-lg" style={{ borderRadius: 8 }}>
              <TouchableOpacity
                onPress={handleDecrease}
                className="w-10 h-10 items-center justify-center"
              >
                <Text className="text-icon-primary">
                  <Ionicons name="remove" size={20} color="currentColor" />
                </Text>
              </TouchableOpacity>
              <Text className="px-4 font-semibold text-text-primary">
                {item.quantity}
            </Text>
              <TouchableOpacity
                onPress={handleIncrease}
                className="w-10 h-10 items-center justify-center"
              >
                <Text className="text-icon-primary">
                  <Ionicons name="add" size={20} color="currentColor" />
                </Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              className="w-10 h-10 bg-error-50 rounded-lg items-center justify-center"
              onPress={() => onRemove(item.id, item.color, item.size)}
            >
              <Text className="text-error-500">
                <Ionicons name="trash-outline" size={16} color="currentColor" />
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}; 