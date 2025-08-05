import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions
} from "react-native";
import { useWishlist } from "../hooks/use-wishlist";
import { useCart } from "../hooks/use-cart";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { WishlistCard } from "../components/WishlistCard";

const { width } = Dimensions.get('window');

export default function WishlistScreen() {
  const { items, removeItem } = useWishlist();
  const { addItem } = useCart();
  const router = useRouter();

  const handleAddToCart = (item: any) => {
    addItem({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      color: item.color || undefined,
      size: item.size || undefined,
      image: item.image,
    });
  };

  if (items.length === 0) {
    return (
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-white px-4 py-6 border-b border-gray-200">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#374151" />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-gray-900">Favoritos</Text>
            <View style={{ width: 24 }} />
          </View>
        </View>

        {/* Empty State */}
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center">
            {/* Icon */}
            <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-6">
              <Ionicons name="heart-outline" size={48} color="#9CA3AF" />
            </View>

            {/* Title */}
            <Text className="text-2xl font-bold text-gray-900 mb-3 text-center">
              Sua lista de favoritos está vazia
            </Text>

            {/* Description */}
            <Text className="text-gray-600 text-center mb-8 leading-6">
              Salve seus produtos favoritos aqui para encontrá-los facilmente depois
            </Text>

            {/* CTA Button */}
            <TouchableOpacity
              className="bg-primary px-8 py-4 rounded-full"
              onPress={() => router.push("/")}
            >
              <Text className="text-white font-semibold text-lg">
                Descobrir Produtos
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-6 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900">Favoritos</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text className="text-gray-600 mt-1">
          {items.length} {items.length === 1 ? 'item' : 'itens'} salvos
        </Text>
      </View>

            {/* Wishlist Items */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <WishlistCard
            item={item}
            onAddToCart={handleAddToCart}
            onRemove={removeItem}
          />
        )}
      />
    </View>
  );
}
