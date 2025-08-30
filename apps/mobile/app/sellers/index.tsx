import React, { useState, useMemo } from "react";
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSellers } from '../../mock/hooks/useSellers';
import { SELLER_CATEGORIES, SellerCategory } from '../../constants/seller-categories';
import { getTagStyle } from '../../constants/seller-tags';

export default function SellersList() {
  const { data: allSellers = [] } = useSellers();
  const router = useRouter();

  const [selected, setSelected] = useState<string | null>(null);

  const sellers = useMemo(() => {
    if (!selected) return allSellers;
    return allSellers.filter((s) => s.category === selected);
  }, [allSellers, selected]);

  const renderCylinder = (cat: SellerCategory) => {
    const active = selected === cat.key;
    return (
      <TouchableOpacity
        key={cat.key}
        onPress={() => setSelected(active ? null : cat.key)}
        className={`w-20 h-20 rounded-full items-center justify-center mx-2 ${
          active ? "bg-secondary" : "bg-white border border-gray-300"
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

  const renderSeller = ({ item }: any) => (
    <TouchableOpacity
      className="flex-row items-center mb-5 mx-4 bg-white rounded-xl p-5 shadow"
      onPress={() => router.push(`/seller/${item.id}`)}
      style={{ elevation: 3 }}
    >
      <Image
        source={{ uri: item.avatar }}
        className="w-20 h-20 rounded-full mr-4"
      />
      <View className="flex-1">
        <Text
          className="text-lg font-semibold text-gray-900 mb-1"
          numberOfLines={1}
        >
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
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-white">
      {/* Header com título */}
      <View className="bg-white px-4 py-4 border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900 text-center">Lojas & Designers</Text>
        <Text className="text-gray-600 text-center mt-1">Descubra estilos únicos</Text>
      </View>

      {/* Banner com cilindros de filtro - Ajustado o espaçamento */}
      <View className="bg-gray-50 py-6">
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
