import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTrendingProducts } from '../../mock/hooks/useTrendingProducts';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { useCart } from '../../hooks/use-cart';
import { Product } from '../../mock/types/seller';
import { SafeLayout } from '../../components/SafeLayout';

export default function TrendingProductsPage() {
  const { data: products = [] } = useTrendingProducts();
  const { addItem } = useCart();
  const router = useRouter();

  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  const handleProductPress = (product: Product) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  const renderProduct = ({ item: product }: { item: Product }) => (
    <View className="mb-4">
      <ProductCard
        product={product}
        width={160}
        onPress={() => handleProductPress(product)}
      />
      {/* Informações de rating e vendas */}
      <View className="mt-2 px-2">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="star" size={14} color="#FACC15" />
            <Text className="text-gray-600 text-sm ml-1">
              {product.rating?.toFixed(1) || 'N/A'}
            </Text>
            {product.reviewCount && (
              <Text className="text-gray-500 text-xs ml-1">
                ({product.reviewCount})
              </Text>
            )}
          </View>
          {product.sales && (
            <View className="flex-row items-center">
              <Ionicons name="trending-up" size={14} color="#10B981" />
              <Text className="text-green-600 text-xs ml-1">
                {product.sales} vendas
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <SafeLayout>
      {/* Header */}
      <View className="bg-background-surface px-4 py-6 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900">Em Alta</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text className="text-gray-600 mt-1">
          Produtos mais populares baseados em avaliações e vendas
        </Text>
      </View>

      {/* Filtros */}
      <View className="bg-background-surface px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-medium text-gray-700">
            {products.length} produtos encontrados
          </Text>
          <View className="flex-row items-center">
            <Ionicons name="funnel-outline" size={16} color="#6B7280" />
            <Text className="text-sm text-gray-600 ml-1">Ordenado por popularidade</Text>
          </View>
        </View>
      </View>

      {/* Lista de Produtos */}
      <FlatList
        data={products}
        keyExtractor={(product) => product.id}
        renderItem={renderProduct}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            <Ionicons name="trending-up-outline" size={48} color="#9CA3AF" />
            <Text className="text-gray-600 mt-4 text-center">
              Nenhum produto em alta encontrado
            </Text>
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
            image: product.image,
          });
          Alert.alert("Produto adicionado ao carrinho!");
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />
    </SafeLayout>
  );
} 