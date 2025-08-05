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
import { useDesigners } from '../../mock/hooks/useDesigners';
import { useDesignerProducts } from '../../mock/hooks/useDesignerProducts';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { useCart } from '../../hooks/use-cart';
import { Seller, Product } from '../../mock/types/seller';

// Componente separado para cada designer
const DesignerCard = ({ designer }: { designer: Seller }) => {
  const router = useRouter();
  const { addItem } = useCart();
  const { data: topProducts = [] } = useDesignerProducts(designer.id, 5);
  
  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  return (
    <View className="mb-6 bg-white rounded-xl p-4 shadow-md">
      {/* Header do Designer */}
      <TouchableOpacity
        className="flex-row items-center mb-4"
        onPress={() => router.push(`/seller/${designer.id}`)}
        activeOpacity={0.7}
      >
        <Image 
          source={{ uri: designer.avatar }} 
          className="w-16 h-16 rounded-full mr-4"
        />
        <View className="flex-1">
          <Text className="text-lg font-bold text-gray-900 mb-1">
            {designer.name}
          </Text>
          <View className="flex-row items-center mb-2">
            <Ionicons name="star" size={16} color="#FACC15" />
            <Text className="text-gray-600 ml-1">
              {designer.rating.toFixed(1)} ({designer.reviewCount || 0} avaliações)
            </Text>
          </View>
          <View className="flex-row flex-wrap" style={{ gap: 4 }}>
            {designer.tags?.slice(0, 3).map((tag, index) => (
              <View 
                key={tag}
                className="px-2 py-1 rounded-full bg-blue-50 border border-blue-200"
              >
                <Text className="text-xs text-blue-600">{tag}</Text>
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

export default function DesignersPage() {
  const { data: designers = [] } = useDesigners();
  const router = useRouter();

  const renderDesigner = ({ item: designer }: { item: Seller }) => {
    return <DesignerCard designer={designer} />;
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-6 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900">Designers</Text>
          <View style={{ width: 24 }} />
        </View>
        <Text className="text-gray-600 mt-2">
          Descubra os melhores designers de moda
        </Text>
      </View>

      {/* Lista de Designers */}
      <FlatList
        data={designers}
        keyExtractor={(designer) => designer.id}
        renderItem={renderDesigner}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
} 