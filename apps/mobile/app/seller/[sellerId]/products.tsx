import React from 'react';
import { View, FlatList, Dimensions, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ProductCard } from '../../../components/ProductCard';
import { usePublicSellerProducts } from '../../../hooks/use-public-seller-products';
import { usePublicSellerReviews } from '../../../hooks/use-public-seller-reviews';
import { Product } from '../../../mock/types/seller';
import { ProductModal } from '../../../components/ProductModal';

export default function SellerProductsScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();

  const { products: rawProducts, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, error } = usePublicSellerProducts(sellerId!);
  const { reviews: rawReviews } = usePublicSellerReviews(sellerId!);
  
  // Adaptar produtos para formato mock
  const products: Product[] = rawProducts.map(product => ({
    id: product.id,
    sellerId: product.id, // Usar o próprio ID como fallback
    name: product.name,
    image: product.images?.[0]?.image || "",
    images: product.images?.map(img => img.image) || [],
    sizes: product.size_table?.sizes?.map(s => s.size) || ["PP", "P", "M", "G", "GG", "XG"], // Consumir do banco ou usar padrão completo
    colors: ["Preto", "Branco"], // Default colors
    price: product.price,
    rating: 4.5, // Default rating
    sales: 0, // Default sales
    reviewCount: 0, // Será calculado baseado nos reviews
    category: "feminino" as const, // Default category
    productType: "vestidos" as const, // Default product type
    tags: [],
  }));

  // Adaptar reviews para formato mock
  const reviews = rawReviews.map(review => ({
    id: review.id,
    sellerId: sellerId!, // Usar o sellerId da URL
    productId: "", // Placeholder já que não temos product_id
    author: review.user_name,
    rating: review.rating,
    comment: review.content || "",
    image: "https://picsum.photos/seed/default/400", // Placeholder
  }));

  const numColumns = 2;
  const width = Dimensions.get('window').width / numColumns - 24;

  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  const renderItem = ({ item }: { item: Product }) => (
    <ProductCard
      product={item}
      width={width}
      onPress={() => {
        setSelectedProduct(item);
        setModalVisible(true);
      }}
    />
  );

  return (
    <View className="flex-1 bg-background px-4 pt-4">
      <TouchableOpacity onPress={() => router.back()} className="mb-4">
        <Text className="text-black font-medium">Voltar</Text>
      </TouchableOpacity>
      
      {error ? (
        <View className="flex-1 items-center justify-center p-4">
          <Text className="text-red-500 text-center mb-2">Erro ao carregar produtos</Text>
          <Text className="text-gray-500 text-center text-sm">{error.message}</Text>
        </View>
      ) : isLoading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={(p) => p.id}
          numColumns={numColumns}
          columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 16 }}
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.2}
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator /> : null}
          showsVerticalScrollIndicator={false}
        />
      )}

      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={reviews.filter((r) => r.productId === selectedProduct?.id)}
        recommendedProducts={products.filter((p) => p.id !== selectedProduct?.id).slice(0,5)}
        onClose={() => {
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />
    </View>
  );
} 