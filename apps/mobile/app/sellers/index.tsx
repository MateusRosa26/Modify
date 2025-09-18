import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { usePublicSellersAdapter } from '../../hooks/use-public-sellers-adapter';
import { useWishlist } from '../../hooks/use-wishlist';
import { SELLER_CATEGORIES, SellerCategory } from '../../constants/seller-categories';
import { getTagStyle } from '../../constants/seller-tags';
import { FontAwesome } from '@expo/vector-icons';

export default function SellersList() {
  const { sellers: allSellers = [], isLoading, error, refetch } = usePublicSellersAdapter();
  const router = useRouter();
  const { isInWishlist, addItem, removeItem } = useWishlist();

  const [selected, setSelected] = useState<string | null>(null);

  const sellers = useMemo(() => {
    if (!selected) return allSellers;
    return allSellers.filter((s) => s.category === selected);
  }, [allSellers, selected]);

  // Loading state
  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="text-gray-600 mt-4">Carregando vendedores...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View className="flex-1 bg-background items-center justify-center p-4">
        <Text className="text-red-500 text-center mb-2">Erro ao carregar vendedores</Text>
        <Text className="text-gray-500 text-center text-sm">{error.message}</Text>
        <TouchableOpacity 
          className="mt-4 bg-blue-500 px-4 py-2 rounded-lg"
          onPress={() => refetch()}
        >
          <Text className="text-white font-semibold">Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Empty state
  if (!sellers || sellers.length === 0) {
    return (
      <View className="flex-1 bg-background items-center justify-center p-4">
        <Text className="text-gray-600 text-center mb-2">Nenhum vendedor encontrado</Text>
        <Text className="text-gray-500 text-center text-sm">Tente novamente mais tarde</Text>
        <TouchableOpacity 
          className="mt-4 bg-blue-500 px-4 py-2 rounded-lg"
          onPress={() => refetch()}
        >
          <Text className="text-white font-semibold">Recarregar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderCylinder = (cat: SellerCategory) => {
    const active = selected === cat.key;
    return (
      <TouchableOpacity
        key={cat.key}
        onPress={() => setSelected(active ? null : cat.key)}
        className={`w-20 h-20 rounded-full items-center justify-center mx-2 ${
          active ? 'bg-secondary' : 'bg-background-surface border border-gray-300'
        }`}
        style={{ elevation: active ? 3 : 0 }}
      >
        <Text className="text-2xl mb-1">{cat.icon}</Text>
        <Text className={active ? 'text-white text-xs font-bold text-center' : 'text-gray-700 text-xs font-semibold text-center'}>
          {cat.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSeller = ({ item }: any) => {
    const isFavorited = isInWishlist(item.id);
    
    const handleToggleFavorite = (e: any) => {
      e.stopPropagation(); // Prevenir navegação
      
      if (isFavorited) {
        removeItem(item.id);
      } else {
        addItem({
          id: item.id,
          name: item.name,
          type: 'store',
          avatar: item.avatar,
          rating: item.rating,
          reviewCount: item.reviewCount,
          bio: item.bio
        });
      }
    };

    return (
      <TouchableOpacity
        className="flex-row items-center mb-5 mx-4 bg-background-surface rounded-xl p-5 shadow"
        onPress={() => router.push(`/seller/${item.id}`)}
        style={{ elevation: 3 }}
      >
        <Image source={{ uri: item.avatar }} className="w-20 h-20 rounded-full mr-4" />
        <View className="flex-1">
          <Text className="text-lg font-semibold text-gray-900 mb-1" numberOfLines={1}>
            {item.name}
          </Text>
          <Text className="text-gray-600 mb-2 text-base">⭐ {item.rating.toFixed(1)}</Text>
          {/* tags com design melhorado usando constantes */}
          <View className="flex-row flex-wrap" style={{ gap: 6 }}>
            {item.tags?.map((t: string, index: number) => {
              const tagStyle = getTagStyle(t);
              return (
                <View 
                  key={t} 
                  className={`px-3 py-2 rounded-full border ${tagStyle.backgroundColor}`}
                >
                  <Text className={`text-sm font-medium ${tagStyle.color}`} numberOfLines={1}>
                    {t}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
        
        {/* Botão Favoritar */}
        <TouchableOpacity
          onPress={handleToggleFavorite}
          className="p-2"
        >
          <FontAwesome
            name={isFavorited ? "heart" : "heart-o"}
            size={20}
            color={isFavorited ? "#e63946" : "#9CA3AF"}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header com título */}
      <View className="bg-background-surface px-4 py-4 border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900 text-center">Lojas & Designers</Text>
        <Text className="text-gray-600 text-center mt-1">Descubra estilos únicos</Text>
        {/* Debug info */}
        <Text className="text-xs text-gray-400 text-center mt-1">
          {sellers.length} vendedor(es) encontrado(s)
        </Text>
      </View>

      {/* Banner com cilindros de filtro - Ajustado o espaçamento */}
      <View className="bg-background-subtle py-6">
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          {SELLER_CATEGORIES.map(renderCylinder)}
        </ScrollView>
      </View>

      {/* Sellers list - Ajustado o espaçamento superior */}
      <FlatList
        data={sellers}
        keyExtractor={(s) => s.id}
        renderItem={renderSeller}
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
} 