import React, { useMemo } from 'react';
import { View, FlatList, Dimensions, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ProductCard } from '../../../components/ProductCard';
import { usePublicSellerProducts, PublicSellerProduct } from '../../../hooks/products';
import { ProductModal } from '../../../components/ProductModal';

export default function SellerProductsScreen() {
  const { sellerId, category } = useLocalSearchParams<{ sellerId: string; category?: string }>();
  const router = useRouter();

  const { products: rawProducts, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, error } = usePublicSellerProducts(sellerId!);
  
  // Filtrar produtos por categoria se especificada e remover produtos sem imagem
  const products = useMemo(() => {
    let filtered = rawProducts;
    
    // Filtrar por categoria se especificada
    if (category) {
      filtered = filtered.filter(product => {
        const productCategoryName = product.category?.name?.toLowerCase() || '';
        const filterCategory = category.toLowerCase();
        return productCategoryName === filterCategory;
      });
    }
    
    // Filtrar produtos que têm pelo menos uma imagem válida
    return filtered.filter(product => {
      const hasImage = product.images && 
                      product.images.length > 0 && 
                      product.images.some(img => img && img.image && img.image.trim() !== '');
      return hasImage;
    });
  }, [rawProducts, category]);


  const numColumns = 2;
  const width = Dimensions.get('window').width / numColumns - 24;

  const [selectedProduct, setSelectedProduct] = React.useState<PublicSellerProduct | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  const renderItem = ({ item }: { item: PublicSellerProduct }) => (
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
    <View className="flex-1 bg-background">
      <View className="px-4 pt-4 pb-2">
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <Text className="text-black font-medium">Voltar</Text>
        </TouchableOpacity>
        
        {category && (
          <Text className="text-xl font-bold text-text-primary mb-2 capitalize">
            {category}
          </Text>
        )}
        {!category && (
          <Text className="text-xl font-bold text-text-primary mb-2">
            Todos os Produtos
          </Text>
        )}
      </View>
      
      {error ? (
        <View className="flex-1 items-center justify-center p-4">
          <Text className="text-red-500 text-center mb-2">Erro ao carregar produtos</Text>
          <Text className="text-gray-500 text-center text-sm">{error.message}</Text>
        </View>
      ) : isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      ) : products.length === 0 ? (
        <View className="flex-1 items-center justify-center p-4">
          <Text className="text-gray-500 text-center text-lg mb-2">
            {category ? `Nenhum produto encontrado na categoria "${category}"` : 'Nenhum produto encontrado'}
          </Text>
          <Text className="text-gray-400 text-center text-sm">
            {category ? 'Tente outra categoria ou volte para ver todos os produtos' : 'Esta loja ainda não possui produtos'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderItem}
          keyExtractor={(p) => p.id}
          numColumns={numColumns}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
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
        onClose={() => {
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />
    </View>
  );
} 