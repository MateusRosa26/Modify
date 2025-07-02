import React from 'react';
import { View, FlatList, Dimensions, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ProductCard } from '../../../components/ProductCard';
import { useSellerProducts } from '../../../mock/hooks/useSellerProducts';
import { Product } from '../../../mock/types/seller';

export default function SellerProductsScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useSellerProducts(sellerId!);

  const products = data?.pages.flat() ?? [];
  const numColumns = 2;
  const width = Dimensions.get('window').width / numColumns - 24;

  const renderItem = ({ item }: { item: Product }) => (
    <ProductCard product={item} width={width} onPress={() => { /* product modal on this page could be added later */ }} />
  );

  return (
    <View className="flex-1 bg-background px-4 pt-4">
      <TouchableOpacity onPress={() => router.back()} className="mb-4">
        <Text className="text-primary font-medium">Voltar</Text>
      </TouchableOpacity>
      {isLoading ? (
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
    </View>
  );
} 