import React from 'react';
import { ScrollView, View, Text, ActivityIndicator, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSeller } from '../../mock/hooks/useSeller';
import { useSellerProducts } from '../../mock/hooks/useSellerProducts';
import { useSellerPortfolio } from '../../mock/hooks/useSellerPortfolio';
import { useSellerReviews } from '../../mock/hooks/useSellerReviews';
import { SellerHeader } from '../../components/SellerHeader';
import { HorizontalGrid } from '../../components/HorizontalGrid';
import { ProductCard } from '../../components/ProductCard';
import { PortfolioCard } from '../../components/PortfolioCard';
import { CommentsCarousel } from '../../components/CommentsCarousel';

const screenWidth = Dimensions.get('window').width;
const itemWidth = screenWidth / 4;

export default function SellerScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();

  const { data: seller, isLoading: loadingSeller } = useSeller(sellerId!);
  const { data: prodPages, isLoading: loadingProducts } = useSellerProducts(sellerId!);
  const { data: portPages, isLoading: loadingPort } = useSellerPortfolio(sellerId!);
  const { data: revPages } = useSellerReviews(sellerId!);

  const products = prodPages?.pages.flat() ?? [];
  const portfolio = portPages?.pages.flat() ?? [];
  const reviews = revPages?.pages.flat() ?? [];

  if (loadingSeller) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator />
      </View>
    );
  }

  if (!seller) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text>Vendedor não encontrado.</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-white">
      <SellerHeader name={seller.name} avatar={seller.avatar} rating={seller.rating} />

      {/* Produtos */}
      <View className="mt-4 mb-2 px-4 flex-row justify-between items-center">
        <Text className="text-lg font-semibold">Produtos</Text>
      </View>
      {loadingProducts ? (
        <ActivityIndicator className="my-4" />
      ) : (
        <HorizontalGrid
          data={products}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              width={itemWidth}
              onPress={() => router.push(`/product/${item.id}`)}
            />
          )}
        />
      )}

      {/* Portfólio */}
      <View className="mt-6 mb-2 px-4 flex-row justify-between items-center">
        <Text className="text-lg font-semibold">Portfólio</Text>
      </View>
      {loadingPort ? (
        <ActivityIndicator className="my-4" />
      ) : (
        <HorizontalGrid
          data={portfolio}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => (
            <PortfolioCard
              item={item}
              width={itemWidth}
              onPress={() => router.push({ pathname: `/seller/${sellerId}/portfolio`, params: { imageId: item.id } })}
            />
          )}
        />
      )}

      {/* Carousel de comentários */}
      <View className="mt-8">
        <CommentsCarousel data={reviews} interval={7000} />
      </View>
    </ScrollView>
  );
} 