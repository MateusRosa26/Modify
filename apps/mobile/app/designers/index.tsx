import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeLayout } from '../../components/SafeLayout';
import { designers } from '../../mock/data/sellers';
import { Product } from '../../mock/types/seller';

// Hook simples para produtos do designer (mock temporário)
const useDesignerProducts = (designerId: string, limit: number = 5) => {
  // Mock temporário - será substituído por hook real
  const mockProducts: Product[] = [
    {
      id: '1',
      sellerId: designerId,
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

export default function DesignersScreen() {
  const router = useRouter();
  const numColumns = 2;
  const width = Dimensions.get('window').width / numColumns;

  const renderDesigner = ({ item: designer }: { item: any }) => {
    const { data: topProducts = [] } = useDesignerProducts(designer.id, 5);

    return (
      <TouchableOpacity
        key={designer.id}
        className="bg-white rounded-lg shadow-sm mb-4 overflow-hidden"
        onPress={() => router.push(`/designer/${designer.id}`)}
      >
        <Image
          source={{ uri: designer.avatar }}
          className="w-full h-32"
          resizeMode="cover"
        />
        <View className="p-4">
          <Text className="text-lg font-semibold text-gray-900 mb-1">
            {designer.name}
          </Text>
          <Text className="text-sm text-gray-600 mb-2">
            {designer.bio}
          </Text>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Text className="text-yellow-500 text-sm">⭐</Text>
              <Text className="text-sm text-gray-600 ml-1">
                {designer.rating}
              </Text>
            </View>
            <Text className="text-sm text-gray-500">
              {designer.sales} vendas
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
            Designers
          </Text>
          <Text className="text-gray-600 mt-1">
            Descubra talentos únicos e peças exclusivas
          </Text>
        </View>
        
        <FlatList
          data={designers}
          renderItem={renderDesigner}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeLayout>
  );
} 