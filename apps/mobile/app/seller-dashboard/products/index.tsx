import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  ScrollView,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  useSellerProducts,
  SellerProduct,
} from "../../../hooks/use-seller-products";

type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

const ProductItem = ({ product }: { product: SellerProduct }) => {
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "sold":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Ativo";
      case "draft":
        return "Rascunho";
      case "sold":
        return "Vendido";
      default:
        return "Status";
    }
  };

  const handleViewDetails = () => {
    router.push(`/seller-dashboard/products/${product.id}/`);
  };

  const handleEdit = () => {
    router.push(`/seller-dashboard/products/${product.id}/edit`);
  };

  const handleOptions = () => {
    Alert.alert(
      'Opções do Produto',
      'Escolha uma ação:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Ver Detalhes', onPress: handleViewDetails },
        { text: 'Editar', onPress: handleEdit },
      ]
    );
  };

  return (
    <TouchableOpacity 
      className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
      onPress={handleViewDetails}
    >
      <View className="flex-row">
        {/* Product Image Placeholder */}
        <View className="w-20 h-20 bg-gray-200 rounded-lg mr-4 items-center justify-center">
          <Ionicons name="image-outline" size={24} color="#9CA3AF" />
        </View>

        {/* Product Info */}
        <View className="flex-1">
          <View className="flex-row items-start justify-between mb-2">
            <Text
              className="font-semibold text-text flex-1 mr-2"
              numberOfLines={2}
            >
              {product.name}
            </Text>
            <Text className="font-bold text-black">{product.price}</Text>
          </View>

                                <View className="flex-row items-center justify-between mb-2">
                        <View
                          className={`px-2 py-1 rounded-full ${getStatusColor(product.status)}`}
                        >
                          <Text className="text-xs font-medium">
                            {getStatusText(product.status)}
                          </Text>
                        </View>
                        <View className="flex-row items-center">
                          <Ionicons name="eye-outline" size={14} color="#6B7280" />
                          <Text className="text-xs text-text-secondary ml-1 mr-3">
                            {product.views_count}
                          </Text>
                          <Ionicons name="heart-outline" size={14} color="#6B7280" />
                          <Text className="text-xs text-text-secondary ml-1">
                            {product.favorites_count}
                          </Text>
                        </View>
                      </View>

                      {/* Cores disponíveis */}
                      {product.colors && product.colors.length > 0 && (
                        <View className="mb-2">
                          <Text className="text-xs text-gray-500 mb-1">Cores:</Text>
                          <View className="flex-row flex-wrap">
                            {product.colors.slice(0, 3).map((color, index) => (
                              <View
                                key={index}
                                className="mr-1 px-2 py-1 bg-blue-50 rounded-full flex-row items-center"
                              >
                                <View className="w-2 h-2 rounded-full mr-1 bg-gray-400" />
                                <Text className="text-xs text-blue-700">{color}</Text>
                              </View>
                            ))}
                            {product.colors.length > 3 && (
                              <View className="px-2 py-1 bg-gray-100 rounded-full">
                                <Text className="text-xs text-gray-600">
                                  +{product.colors.length - 3}
                                </Text>
                              </View>
                            )}
                          </View>
                        </View>
                      )}

          <View className="flex-row items-center justify-between">
            <TouchableOpacity 
              className="bg-primary/10 px-3 py-1 rounded-lg"
              onPress={(e) => {
                e.stopPropagation();
                handleEdit();
              }}
            >
              <Text className="text-black text-xs font-medium">Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                handleOptions();
              }}
            >
              <Ionicons name="ellipsis-horizontal" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function SellerProducts() {
  const { products, isLoading, error, refetch } = useSellerProducts();
  const [filter, setFilter] = useState<"all" | ProductStatus>("all");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    if (!products) return [];
    if (filter === "all") return products;
    return products.filter((p) => p.status === filter);
  }, [filter, products]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-6 bg-white border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-bold text-text">Meus Produtos</Text>
            <Text className="text-text-secondary">
              {products?.length || 0} produtos no catálogo
            </Text>
          </View>
          <TouchableOpacity
            className="bg-primary rounded-xl p-3"
            onPress={() => router.push("/seller-dashboard/products/add/")}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter/Sort Bar */}
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2">
            <TouchableOpacity className="bg-primary rounded-full px-4 py-2">
              <Text className="text-white text-sm font-medium">Todos</Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-gray-100 rounded-full px-4 py-2">
              <Text className="text-gray-700 text-sm font-medium">Ativos</Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-gray-100 rounded-full px-4 py-2">
              <Text className="text-gray-700 text-sm font-medium">
                Rascunhos
              </Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-gray-100 rounded-full px-4 py-2">
              <Text className="text-gray-700 text-sm font-medium">
                Vendidos
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Lista */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 16,
          paddingBottom: 32,
        }}
        renderItem={({ item }) => <ProductItem product={item} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-12">
            <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="cube-outline" size={32} color="#9CA3AF" />
            </View>
            <Text className="text-xl font-semibold text-text mb-2">
              Nenhum produto ainda
            </Text>
            <Text className="text-text-secondary text-center mb-6 px-8">
              Adicione seu primeiro produto para começar a vender na plataforma
            </Text>
            <TouchableOpacity
              className="bg-primary rounded-xl px-6 py-3"
              onPress={() =>
                router.push("/seller-dashboard/products/add/")
              }
            >
              <Text className="text-white font-medium">
                Adicionar Primeiro Produto
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}
