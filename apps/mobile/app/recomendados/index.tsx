import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useRecommendedProducts, RecommendedProduct } from '@modify/hooks/products';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { useCart } from '../../hooks/use-cart';
import { SafeLayout } from '../../components/SafeLayout';

export default function RecomendadosPage() {
  const { products, loading, error, refetch } = useRecommendedProducts();
  const { addItem } = useCart();
  const router = useRouter();

  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<RecommendedProduct | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  const handleProductPress = (product: RecommendedProduct) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  const renderProduct = ({ item: product }: { item: RecommendedProduct }) => (
    <View className="mb-4">
      <ProductCard
        product={product}
        width={160}
        onPress={() => handleProductPress(product)}
      />
    </View>
  );

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Recomendados',
          headerShown: true,
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: '#F5F4EF',
          },
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 20,
          },
          headerTintColor: '#374151',
        }}
      />
      <SafeLayout>
        {/* Lista de Produtos */}
        <FlatList
          data={products}
          keyExtractor={(product) => product.id}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          contentContainerStyle={{ padding: 16, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refetch}
              colors={['#FF9552']}
              tintColor="#FF9552"
            />
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-20">
              {loading ? (
                <>
                  <View className="w-12 h-12 bg-gray-200 rounded-full mb-4" />
                  <Text className="text-gray-600 text-center">Carregando recomendações...</Text>
                </>
              ) : error ? (
                <>
                  <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                  <Text className="text-gray-600 mt-4 text-center">
                    Erro ao carregar recomendações
                  </Text>
                  <TouchableOpacity 
                    onPress={refetch}
                    className="mt-4 bg-primary px-4 py-2 rounded-lg"
                  >
                    <Text className="text-white font-medium">Tentar novamente</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Ionicons name="heart-outline" size={48} color="#9CA3AF" />
                  <Text className="text-gray-600 mt-4 text-center">
                    Nenhuma recomendação encontrada
                  </Text>
                </>
              )}
            </View>
          }
        />

        {/* Product Modal */}
        <ProductModal
          visible={modalVisible}
          product={selectedProduct}
          reviews={[]}
          recommendedProducts={products.filter((p) => p.id !== selectedProduct?.id).slice(0, 5)}
          onClose={() => {
            setModalVisible(false);
            setSelectedProduct(null);
          }}
          onBuy={(product, options) => {
            // Validação flexível: só exige seleção se o produto tem opções disponíveis
            const hasSizes = product.sizes && product.sizes.length > 0;
            const hasColors = product.colors && product.colors.length > 0;
            
            if (hasSizes && !options?.size) {
              Alert.alert("Selecione um tamanho");
              return;
            }
            
            if (hasColors && !options?.color) {
              Alert.alert("Selecione uma cor");
              return;
            }
            addItem({
              id: product.id,
              name: product.name,
              price: product.price,
              quantity: 1,
              color: options.color,
              size: options.size,
              image: product.images?.[0]?.image || product.image || '',
            });
            Alert.alert("Produto adicionado ao carrinho!");
            setModalVisible(false);
            setSelectedProduct(null);
          }}
        />
      </SafeLayout>
    </>
  );
}
