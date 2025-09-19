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
import { useTrendingProducts } from '../../hooks/use-trending-products';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { useCart } from '../../hooks/use-cart';
import { TrendingProduct } from '../../hooks/use-trending-products';
import { SafeLayout } from '../../components/SafeLayout';

export default function TrendingProductsPage() {
  const { products, loading, error, refetch } = useTrendingProducts();
  const { addItem } = useCart();
  const router = useRouter();

  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<TrendingProduct | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  const handleProductPress = (product: TrendingProduct) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  const renderProduct = ({ item: product }: { item: TrendingProduct }) => (
    <View className="mb-4">
      <ProductCard
        product={product}
        width={160}
        onPress={() => handleProductPress(product)}
      />
      {/* Informações de rating, vendas e trending score */}
      <View className="mt-2 px-2">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="star" size={14} color="#FACC15" />
            <Text className="text-gray-600 text-sm ml-1">
              {product.rating?.toFixed(1) || 'N/A'}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="trending-up" size={14} color="#10B981" />
            <Text className="text-green-600 text-xs ml-1">
              {product.sales_count || 0} vendas
            </Text>
          </View>
        </View>
        <View className="flex-row items-center justify-between mt-1">
          <View className="flex-row items-center">
            <Ionicons name="eye" size={12} color="#6B7280" />
            <Text className="text-gray-500 text-xs ml-1">
              {product.views_count || 0} views
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="trophy" size={12} color="#F59E0B" />
            <Text className="text-amber-600 text-xs ml-1 font-medium">
              Score: {product.trending_score?.toFixed(1) || '0.0'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Em Alta',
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
        {/* Header customizado removido - usando header do Stack */}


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
                <Text className="text-gray-600 text-center">Carregando produtos...</Text>
              </>
            ) : error ? (
              <>
                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                <Text className="text-gray-600 mt-4 text-center">
                  Erro ao carregar produtos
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
                <Ionicons name="trending-up-outline" size={48} color="#9CA3AF" />
                <Text className="text-gray-600 mt-4 text-center">
                  Nenhum produto em alta encontrado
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
          if (!options?.size || (product.colors?.length && !options?.color)) {
            Alert.alert("Selecione cor e tamanho");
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