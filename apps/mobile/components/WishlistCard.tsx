import React from 'react';
import { View, Text, Image, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { WishlistItem } from '../mock/types/user';

interface WishlistCardProps {
  item: WishlistItem;
  onRemove?: (itemId: string) => void;
  onAddToCart?: (item: WishlistItem) => void;
}

export const WishlistCard: React.FC<WishlistCardProps> = ({
  item,
  onRemove,
  onAddToCart,
}) => {
  const router = useRouter();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const handleViewProduct = () => {
    router.push(`/products/${item.productId}`);
  };

  const handleViewSeller = () => {
    router.push(`/seller/${item.sellerId}`);
  };

  const handleRemoveFromWishlist = () => {
    Alert.alert(
      'Remover da Wishlist',
      'Tem certeza que deseja remover este item da sua lista de desejos?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            if (onRemove) {
              onRemove(item.id);
            }
          },
        },
      ]
    );
  };

  const handleAddToCart = () => {
    if (onAddToCart) {
      onAddToCart(item);
    } else {
      // Fallback: navigate to product page
      handleViewProduct();
    }
  };

  return (
    <View className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <View className={`px-3 py-1 rounded-full ${item.available ? 'bg-green-100' : 'bg-red-100'}`}>
            <Text className={`text-xs font-medium ${item.available ? 'text-green-800' : 'text-red-800'}`}>
              {item.available ? 'Disponível' : 'Indisponível'}
            </Text>
          </View>
        </View>
        
        <TouchableOpacity
          onPress={handleRemoveFromWishlist}
          className="p-2"
        >
          <Ionicons name="heart" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Produto */}
      <TouchableOpacity 
        onPress={handleViewProduct}
        className="flex-row mb-4"
      >
        <Image
          source={{ uri: item.productImage }}
          className="w-20 h-20 rounded-lg mr-4"
        />
        <View className="flex-1">
          <Text className="text-primary font-semibold text-base mb-1" numberOfLines={2}>
            {item.productName}
          </Text>
          <TouchableOpacity onPress={handleViewSeller}>
            <Text className="text-gray-600 text-sm mb-2">
              por {item.sellerName}
            </Text>
          </TouchableOpacity>
          <Text className="text-xl font-bold text-primary mb-2">
            R$ {item.price.toFixed(2)}
          </Text>
          
          {/* Detalhes do produto */}
          <View className="flex-row flex-wrap gap-2">
            {item.size && (
              <View className="bg-gray-100 px-2 py-1 rounded">
                <Text className="text-gray-700 text-xs">Tam: {item.size}</Text>
              </View>
            )}
            {item.color && (
              <View className="bg-gray-100 px-2 py-1 rounded">
                <Text className="text-gray-700 text-xs">{item.color}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>

      {/* Informações adicionais */}
      <View className="mb-4">
        <Text className="text-gray-500 text-xs">
          Adicionado em {formatDate(item.addedDate)}
        </Text>
      </View>

      {/* Ações */}
      <View className="flex-row items-center justify-between border-t border-gray-100 pt-3">
        <TouchableOpacity
          onPress={handleViewProduct}
          className="flex-row items-center"
        >
          <Ionicons name="eye-outline" size={16} color="#7A8450" />
          <Text className="text-primary text-sm font-medium ml-2">Ver Produto</Text>
        </TouchableOpacity>

        {item.available ? (
          <TouchableOpacity
            onPress={handleAddToCart}
            className="flex-row items-center bg-primary px-4 py-2 rounded-full"
          >
            <Ionicons name="bag-add-outline" size={16} color="white" />
            <Text className="text-white text-sm font-medium ml-2">Adicionar ao Carrinho</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleViewSeller}
            className="flex-row items-center bg-gray-300 px-4 py-2 rounded-full"
          >
            <Ionicons name="chatbubble-outline" size={16} color="#666" />
            <Text className="text-gray-600 text-sm font-medium ml-2">Consultar Vendedor</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}; 