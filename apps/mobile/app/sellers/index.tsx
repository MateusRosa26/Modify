import React, { useState, useMemo } from "react";
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
// Evitar quebra: lista vazia até implementarmos o hook real
const useSellers = () => ({ data: [] as any[] });

const categories = [
  { key: "personalizacao", label: "Personalização" },
  { key: "exclusivas", label: "Exclusivas" },
  { key: "designer", label: "Designer" },
  { key: "loja", label: "Lojas" },
] as const;

export default function SellersList() {
  const { data: allSellers = [] } = useSellers();
  const router = useRouter();

  const [selected, setSelected] = useState<
    (typeof categories)[number]["key"] | null
  >(null);

  const sellers = useMemo(() => {
    if (!selected) return allSellers;
    if (selected === "loja")
      return allSellers.filter((s) => (s.category ?? "loja") === "loja");
    return allSellers.filter((s) => s.category === selected);
  }, [allSellers, selected]);

  const width = Dimensions.get("window").width;

  const renderCylinder = (cat: (typeof categories)[number]) => {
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
        <Text
          className={
            active
              ? "text-white text-base font-bold text-center"
              : "text-gray-700 text-base font-semibold text-center"
          }
        >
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
        <Text className="text-gray-600 mb-2 text-base">
          ⭐ {item.rating.toFixed(1)}
        </Text>
        {/* tags */}
        <View className="flex-row flex-wrap" style={{ gap: 6 }}>
          {item.tags?.map((t: string, index: number) => (
            <View
              key={t}
              className={`px-3 py-2 rounded-full ${
                index % 3 === 0
                  ? "bg-blue-50 border border-blue-200"
                  : index % 3 === 1
                    ? "bg-green-50 border border-green-200"
                    : "bg-purple-50 border border-purple-200"
              }`}
            >
              <Text
                className={`text-sm ${
                  index % 3 === 0
                    ? "text-blue-600"
                    : index % 3 === 1
                      ? "text-green-600"
                      : "text-purple-600"
                }`}
                numberOfLines={1}
              >
                {t}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-white">
      {/* Banner com cilindros de filtro */}
      <View style={{ width }} className="flex-row">
        <View className="flex-1 bg-secondary/10 items-center py-6 flex-row justify-center">
          {renderCylinder(categories[0])}
          {renderCylinder(categories[1])}
        </View>
        <View className="flex-1 bg-secondary/20 items-center py-6 flex-row justify-center">
          {renderCylinder(categories[2])}
          {renderCylinder(categories[3])}
        </View>
      </View>

      {/* Sellers list */}
      <FlatList
        data={sellers}
        keyExtractor={(s) => s.id}
        renderItem={renderSeller}
        contentContainerStyle={{ paddingVertical: 16, paddingBottom: 32 }}
      />
    </View>
  );
}
