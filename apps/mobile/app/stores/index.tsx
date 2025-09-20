import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeLayout } from '../../components/SafeLayout';
import { usePublicSellersAdapter } from '../../hooks/use-public-sellers-adapter';
import { usePublicSellerProducts } from '../../hooks/use-public-seller-products';

export default function StoresScreen() {
  const router = useRouter();
  const { sellers, isLoading } = usePublicSellersAdapter();

  // Ordenar lojas: PRO primeiro, depois PLUS e FREE juntos
  const sortedStores = useMemo(() => {
    if (!sellers) return [];
    
    return [...sellers].sort((a, b) => {
      // Usar dados reais do subscription_plan do Supabase
      const getPlanPriority = (plan: string | undefined) => {
        switch (plan) {
          case 'PRO': return 3;
          case 'PLUS': return 1;
          case 'FREE': return 1;
          default: return 1; // Default para FREE
        }
      };
      
      const priorityA = getPlanPriority(a.subscription_plan || a.active_subscription?.plan?.slug?.toUpperCase());
      const priorityB = getPlanPriority(b.subscription_plan || b.active_subscription?.plan?.slug?.toUpperCase());
      
      if (priorityA !== priorityB) {
        return priorityB - priorityA; // Maior prioridade primeiro
      }
      
      // Se mesma prioridade, ordenar por rating
      return b.rating - a.rating;
    });
  }, [sellers]);

  const renderStore = ({ item: store }: { item: any }) => {
    return <StoreCard store={store} />;
  };

  if (isLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-500">Carregando lojas...</Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout>
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-white px-4 py-6 border-b border-gray-200">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-2xl font-bold text-gray-900">
                Explorar Lojas
              </Text>
              <Text className="text-gray-600 mt-1">
                Descubra lojas únicas e peças exclusivas
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.back()}
              className="p-2"
            >
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>
        
        <FlatList
          data={sortedStores}
          renderItem={renderStore}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeLayout>
  );
}

// Componente de Card da Loja
function StoreCard({ store }: { store: any }) {
  const router = useRouter();
  const { products } = usePublicSellerProducts(store.id);
  
  const displayProducts = products?.slice(0, 3) || [];

  return (
    <TouchableOpacity
      className="bg-white rounded-xl shadow-sm mb-4 overflow-hidden border border-gray-100"
      onPress={() => router.push(`/seller/${store.id}`)}
      activeOpacity={0.8}
    >
      {/* Header da Loja */}
      <View className="p-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center flex-1">
            <Image
              source={{ uri: store.avatar }}
              className="w-16 h-16 rounded-full mr-3"
              resizeMode="cover"
            />
            <View className="flex-1">
              <View className="flex-row items-center mb-1">
                <Text className="text-lg font-bold text-gray-900 flex-1" numberOfLines={1}>
                  {store.name}
                </Text>
              </View>
              
              <View className="flex-row items-center">
                <View className="flex-row items-center">
                  <Ionicons name="star" size={16} color="#FACC15" />
                  <Text className="text-sm font-medium text-gray-700 ml-1">
                    {store.rating.toFixed(1)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Produtos da Loja */}
      {displayProducts.length > 0 && (
        <View className="px-4 pb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-semibold text-gray-700">
              Produtos
            </Text>
            <TouchableOpacity
              onPress={() => router.push(`/seller/${store.id}`)}
              className="flex-row items-center"
            >
              <Text className="text-xs text-blue-500 font-medium mr-1">
                Ver loja
              </Text>
              <Ionicons name="chevron-forward" size={12} color="#3B82F6" />
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
          >
            {displayProducts.map((product: any, index: number) => {
              // Usar a primeira imagem do produto ou imagem padrão
              const productImage = product.images?.[0]?.image || 'https://picsum.photos/seed/product/200';
              
              return (
                <TouchableOpacity
                  key={`${store.id}-${product.id}-${index}`}
                  className="mr-3"
                  onPress={() => router.push(`/product/${product.id}` as any)}
                >
                  <Image
                    source={{ uri: productImage }}
                    className="w-20 h-24 rounded-lg mb-2"
                    resizeMode="cover"
                  />
                  <Text className="text-xs font-medium text-gray-700 mb-1" numberOfLines={1}>
                    {product.name}
                  </Text>
                  <Text className="text-xs font-bold text-gray-900">
                    R$ {product.price.toFixed(2)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </TouchableOpacity>
  );
} 