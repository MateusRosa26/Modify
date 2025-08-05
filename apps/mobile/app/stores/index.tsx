import React from 'react';
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStores } from '../../mock/hooks/useStores';
import { useStoreProducts } from '../../mock/hooks/useStoreProducts';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { useCart } from '../../hooks/use-cart';
import { Seller, Product } from '../../mock/types/seller';

// Componente separado para cada loja
const StoreCard = ({ store }: { store: Seller }) => {
  const router = useRouter();
  const { addItem } = useCart();
  const { data: topProducts = [] } = useStoreProducts(store.id, 5);
  
  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  return (
    <View className="mb-6 bg-white rounded-xl p-4 shadow-md">
      {/* Header da Loja */}
      <TouchableOpacity
        className="flex-row items-center mb-4"
        onPress={() => router.push(`/seller/${store.id}`)}
        activeOpacity={0.7}
      >
        <Image 
          source={{ uri: store.avatar }} 
          className="w-16 h-16 rounded-full mr-4"
        />
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900 mb-1">
            {store.name}
          </Text>
          <View className="flex-row items-center mb-2">
            <Ionicons name="star" size={16} color="#FACC15" />
            <Text className="text-gray-600 ml-1">
              {store.rating.toFixed(1)} ({store.reviewCount || 0} avaliações)
            </Text>
          </View>
          <View className="flex-row flex-wrap" style={{ gap: 4 }}>
            {store.tags?.slice(0, 3).map((tag, index) => (
              <View 
                key={tag}
                className="px-2 py-1 rounded-full bg-green-50 border border-green-200"
              >
                <Text className="text-xs text-green-600">{tag}</Text>
              </View>
            ))}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#6B7280" />
      </TouchableOpacity>

      {/* Produtos Top */}
      <View>
        <Text className="text-sm font-semibold text-gray-700 mb-3">
          Produtos em Destaque
        </Text>
        <FlatList
          data={topProducts}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(product) => product.id}
          renderItem={({ item: product }) => (
            <ProductCard
              product={product}
              width={140}
              onPress={() => {
                setSelectedProduct(product);
                setModalVisible(true);
              }}
            />
          )}
          contentContainerStyle={{ paddingRight: 16 }}
        />
      </View>
      
      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]}
        recommendedProducts={topProducts.filter((p) => p.id !== selectedProduct?.id)}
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
    </View>
  );
};

export default function StoresPage() {
  const { data: stores = [] } = useStores();
  const router = useRouter();

  const renderStore = ({ item: store }: { item: Seller }) => {
    return <StoreCard store={store} />;
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-6 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900">Lojas</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text className="text-gray-600 mt-2">
          Descubra as melhores lojas de moda
        </Text>
      </View>

      {/* Lista de Lojas */}
      <FlatList
        data={stores}
        keyExtractor={(store) => store.id}
        renderItem={renderStore}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
} 