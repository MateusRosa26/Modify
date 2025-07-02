import React from 'react';
import { Modal, View, Text, Image, TouchableOpacity, ScrollView, FlatList } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Product, Review } from '../mock/types/seller';

interface Props {
  visible: boolean;
  product: Product | null;
  reviews: Review[];
  onClose: () => void;
  onBuy?: (product: Product) => void;
}

export const ProductModal: React.FC<Props> = ({ visible, product, reviews, onClose, onBuy }) => {
  if (!product) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/40 justify-end">
        <View className="bg-white rounded-t-2xl p-4 max-h-[90%]">
          <ScrollView>
            {/* Header */}
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-xl font-semibold flex-1 mr-2" numberOfLines={2}>{product.name}</Text>
              <TouchableOpacity onPress={onClose} className="p-2">
                <FontAwesome name="close" size={22} color="#374151" />
              </TouchableOpacity>
            </View>
            {/* Images Carousel */}
            {product.images?.length ? (
              <FlatList
                data={product.images}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(uri, idx) => `${uri}-${idx}`}
                renderItem={({ item }) => (
                  <Image source={{ uri: item }} className="w-[300px] h-[300px] mr-4 rounded-lg" />
                )}
                contentContainerStyle={{ paddingVertical: 4 }}
                className="mb-3"
              />
            ) : (
              <Image source={{ uri: product.image }} className="w-full aspect-square rounded-lg mb-3" />
            )}
            {/* Price */}
            <Text className="text-2xl font-bold text-primary mb-2">R$ {product.price.toFixed(2)}</Text>
            {/* Description Placeholder */}
            <Text className="text-gray-700 mb-4">Descrição detalhada do produto ainda não disponível.</Text>
            {/* Color Options Placeholder */}
            <View className="mb-4">
              <Text className="font-medium mb-1">Cores disponíveis</Text>
              <Text className="text-gray-500">Em breve</Text>
            </View>
            {/* Reviews */}
            {reviews.length > 0 && (
              <View className="mb-4">
                <Text className="font-medium mb-2">Avaliações</Text>
                {reviews.slice(0, 3).map((rev) => (
                  <View key={rev.id} className="mb-3">
                    <View className="flex-row items-center mb-1">
                      <FontAwesome name="star" size={14} color="#FACC15" />
                      <Text className="ml-1 text-sm font-medium">{rev.rating.toFixed(1)}</Text>
                      <Text className="ml-2 text-sm text-gray-800">{rev.author}</Text>
                    </View>
                    <Text className="text-gray-700">{rev.comment}</Text>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
          {/* Buttons */}
          <View className="flex-row mt-3">
            <TouchableOpacity
              className="flex-1 bg-gray-200 py-3 rounded-lg mr-2 items-center"
              onPress={onClose}
            >
              <Text className="font-medium text-gray-800">Voltar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-1 bg-primary py-3 rounded-lg items-center"
              onPress={() => product && onBuy?.(product)}
            >
              <Text className="font-medium text-white">Comprar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}; 