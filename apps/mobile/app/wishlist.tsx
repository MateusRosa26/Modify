import React, { useState, useMemo } from "react";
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
import { StoreWishlistCard, WishlistTypeSwitch } from "../features/wishlist";
import { SafeLayout } from "../components/SafeLayout";

const { width } = Dimensions.get('window');

export default function WishlistScreen() {
  const { items, removeItem, getItemsByType, isLoading, selectedType, setSelectedType } = useWishlist();
  const { addItem } = useCart();
  const router = useRouter();

  // Filtrar itens por tipo selecionado
  const filteredItems = useMemo(() => {
    if (!getItemsByType) return items;
    return getItemsByType(selectedType || 'product');
  }, [items, selectedType, getItemsByType]);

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

  // Loading state
  if (isLoading) {
    return (
      <SafeLayout className="flex-1 bg-background-subtle">
        <View className="flex-1 items-center justify-center">
          <Text className="text-lg text-text-secondary">Carregando favoritos...</Text>
        </View>
      </SafeLayout>
    );
  }

  // Empty state
  if (filteredItems.length === 0) {
    return (
      <SafeLayout className="flex-1 bg-background-subtle">
        {/* Header */}
        <View className="bg-background-surface px-4 py-2 border-b border-neutral-200">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-icon-primary">
                <Ionicons name="arrow-back" size={24} color="currentColor" />
              </Text>
            </TouchableOpacity>
            <Text className="text-xl font-bold text-text-primary">Favoritos</Text>
            <View style={{ width: 24 }} />
          </View>
          
          {/* Switch */}
          <WishlistTypeSwitch 
            selectedType={selectedType} 
            onTypeChange={setSelectedType} 
          />
        </View>

        {/* Empty State */}
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center">
            {/* Icon */}
            <View className="w-24 h-24 bg-neutral-100 rounded-full items-center justify-center mb-6">
              <Ionicons name="heart-outline" size={48} color="#9CA3AF" />
            </View>

            {/* Title */}
            <Text className="text-2xl font-bold text-text-primary mb-3 text-center">
              Sua lista de {(selectedType || 'product') === 'product' ? 'produtos' : 'lojas'} favoritos está vazia
            </Text>

            {/* Description */}
            <Text className="text-text-muted text-center mb-8 leading-6">
              {(selectedType || 'product') === 'product' 
                ? 'Salve seus produtos favoritos aqui para encontrá-los facilmente depois'
                : 'Salve suas lojas favoritas aqui para acompanhar novidades e promoções'
              }
            </Text>

            {/* CTA Button */}
            <TouchableOpacity
              className="bg-cta px-8 py-4 rounded-full"
              onPress={() => router.push((selectedType || 'product') === 'product' ? "/" : "/sellers")}
            >
              <Text className="text-white font-semibold text-lg">
                Descobrir {(selectedType || 'product') === 'product' ? 'Produtos' : 'Lojas'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background-subtle">
      {/* Header */}
      <View className="bg-background-surface px-4 py-2 border-b border-neutral-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-icon-primary">
              <Ionicons name="arrow-back" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
          <Text className="text-xl font-bold text-text-primary">Favoritos</Text>
          <View style={{ width: 24 }} />
        </View>
        
        {/* Switch */}
        {setSelectedType && (
          <WishlistTypeSwitch 
            selectedType={selectedType || 'product'} 
            onTypeChange={setSelectedType} 
          />
        )}
        
        <Text className="text-text-muted mt-1">
          {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'itens'} salvos
        </Text>
      </View>

      {/* Wishlist Items */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          (selectedType || 'product') === 'product' ? (
            <WishlistCard
              item={item}
              onAddToCart={handleAddToCart}
              onRemove={removeItem}
            />
          ) : (
            <StoreWishlistCard
              store={item}
              onRemove={removeItem}
              onPress={() => router.push(`/seller/${item.id}`)}
            />
          )
        )}
      />
    </SafeLayout>
  );
  }
