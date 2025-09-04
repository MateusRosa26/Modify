import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeLayout } from '../../components/SafeLayout';
import { stores } from '../../mock/data/sellers';
import { Product } from '../../mock/types/seller';

// Hook simples para produtos da loja (mock temporário)
const useStoreProducts = (storeId: string, limit: number = 5) => {
  // Mock temporário - será substituído por hook real
  const mockProducts: Product[] = [
    {
      id: '1',
      sellerId: storeId,
      name: 'Produto Exemplo',
      image: 'https://picsum.photos/seed/1/400',
      images: ['https://picsum.photos/seed/1/400'],
      sizes: ['P', 'M', 'G'],
      colors: ['Preto', 'Branco'],
      price: 99.99,
      rating: 4.5,
      sales: 10,
      reviewCount: 5,
      category: 'feminino',
      productType: 'vestidos',
      tags: [],
    }
  ];
  
  return { data: mockProducts.slice(0, limit) };
};

export default function StoresScreen() {
  const router = useRouter();
  const numColumns = 2;
  const width = Dimensions.get('window').width / numColumns;

  const renderStore = ({ item: store }: { item: any }) => {
    const { data: topProducts = [] } = useStoreProducts(store.id, 5);

    return (
      <TouchableOpacity
        key={store.id}
        className="bg-white rounded-lg shadow-sm mb-4 overflow-hidden"
        onPress={() => router.push(`/store/${store.id}`)}
      >
        <Image
          source={{ uri: store.avatar }}
          className="w-full h-32"
          resizeMode="cover"
        />
        <View className="p-4">
          <Text className="text-lg font-semibold text-gray-900 mb-1">
            {store.name}
          </Text>
          <Text className="text-sm text-gray-600 mb-2">
            {store.bio}
          </Text>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Text className="text-yellow-500 text-sm">⭐</Text>
              <Text className="text-sm text-gray-600 ml-1">
                {store.rating}
              </Text>
            </View>
            <Text className="text-sm text-gray-500">
              {store.sales} vendas
            </Text>
          </View>
          
          {topProducts.length > 0 && (
            <View className="mt-3">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Produtos em Destaque
              </Text>
              <FlatList
                data={topProducts}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item: product }) => (
                  <TouchableOpacity
                    className="mr-3"
                    onPress={() => router.push(`/product/${product.id}`)}
                  >
                    <Image
                      source={{ uri: product.image }}
                      className="w-16 h-16 rounded-md"
                      resizeMode="cover"
                    />
                    <Text className="text-xs text-gray-600 mt-1 text-center">
                      R$ {product.price}
                    </Text>
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id}
              />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeLayout>
      <View className="flex-1 bg-background-subtle">
        <View className="bg-white px-4 py-6 border-b border-gray-200">
          <Text className="text-2xl font-bold text-gray-900">
            Lojas
          </Text>
          <Text className="text-gray-600 mt-1">
            Descubra lojas únicas e peças exclusivas
          </Text>
        </View>
        
        <FlatList
          data={stores}
          renderItem={renderStore}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeLayout>
  );
} 