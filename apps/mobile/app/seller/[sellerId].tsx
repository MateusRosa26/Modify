import React from "react";
import {
  ScrollView,
  View,
  Text,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
// TODO: substituir por hooks reais
// import { useSeller } from "../../hooks/use-seller";
// import { useSellerProducts } from "../../hooks/use-seller-products";
// import { useSellerPortfolio } from "../../hooks/use-seller-portfolio";
// import { useSellerReviews } from "../../hooks/use-seller-reviews";
import { useCart } from "../../hooks/use-cart";
// Usar hooks mock enquanto API real não está integrada
import { useSeller } from "../../mock/hooks/useSeller";
import { useSellerProducts } from "../../mock/hooks/useSellerProducts";
import { useSellerPortfolio } from "../../mock/hooks/useSellerPortfolio";
import { useSellerReviews } from "../../mock/hooks/useSellerReviews";
import { SellerHeader } from "../../components/SellerHeader";
import { HorizontalGrid } from "../../components/HorizontalGrid";
import { ProductCard } from "../../components/ProductCard";
import { PortfolioCard } from "../../components/PortfolioCard";
import { CommentsCarousel } from "../../components/CommentsCarousel";
import { ProductModal } from "../../components/ProductModal";
import { PortfolioModal } from "../../components/PortfolioModal";
import { Product, PortfolioItem, Review } from "../../mock/types/seller";

const screenWidth = Dimensions.get("window").width;
const productWidth = Math.round(screenWidth * 0.28);
const portfolioWidth = Math.round(screenWidth * 0.28);

export default function SellerScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();

  const { data: seller, isLoading: loadingSeller } = useSeller(sellerId!);
  const { data: prodPages, isLoading: loadingProducts } = useSellerProducts(
    sellerId!
  );
  const { data: portPages, isLoading: loadingPort } = useSellerPortfolio(
    sellerId!
  );
  const { data: revPages } = useSellerReviews(sellerId!);
  const { addItem } = useCart();

  const products = (prodPages?.pages.flat() as Product[]) ?? [];
  const portfolio = (portPages?.pages.flat() as PortfolioItem[]) ?? [];
  const reviews = (revPages?.pages.flat() as Review[]) ?? [];

  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  );
  const [modalVisible, setModalVisible] = React.useState(false);
  const [selectedPortfolioImage, setSelectedPortfolioImage] = React.useState<
    string | undefined
  >();
  const [portfolioModalVisible, setPortfolioModalVisible] =
    React.useState(false);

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
    <ScrollView className="flex-1 bg-background">
      <SellerHeader
        name={seller.name}
        avatar={seller.avatar}
        rating={seller.rating}
        bio={seller.bio}
      />

      {/* Produtos */}
      <View className="mt-6 mb-3 px-4 flex-row justify-between items-center">
        <Text className="text-lg font-semibold text-black">Produtos</Text>
        <TouchableOpacity
          onPress={() => router.push(`/seller/${sellerId}/products`)}
        >
          <Text className="text-sm font-medium text-secondary">Ver mais</Text>
        </TouchableOpacity>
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
              width={productWidth}
              onPress={() => {
                setSelectedProduct(item);
                setModalVisible(true);
              }}
            />
          )}
        />
      )}
      <View className="mb-8" />

      {/* Portfólio */}
      <View className="mt-8 mb-3 px-4 flex-row justify-between items-center">
        <Text className="text-lg font-semibold text-black">Portfólio</Text>
        <TouchableOpacity
          onPress={() => router.push(`/seller/${sellerId}/portfolio`)}
        >
          <Text className="text-sm font-medium text-secondary">Ver mais</Text>
        </TouchableOpacity>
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
              width={portfolioWidth}
              onPress={() => {
                setSelectedPortfolioImage(item.image);
                setPortfolioModalVisible(true);
              }}
            />
          )}
        />
      )}
      <View className="mb-10" />

      {/* Carousel de comentários */}
      <View className="mt-14">
        <CommentsCarousel
          data={reviews}
          interval={7000}
          onPress={() => router.push(`/seller/${sellerId}/reviews`)}
        />
      </View>

      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={reviews.filter((r) => r.productId === selectedProduct?.id)}
        recommendedProducts={products
          .filter((p) => p.id !== selectedProduct?.id)
          .slice(0, 5)}
        onClose={() => setModalVisible(false)}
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
        }}
      />

      {/* Portfolio Modal */}
      <PortfolioModal
        visible={portfolioModalVisible}
        imageUri={selectedPortfolioImage}
        onClose={() => setPortfolioModalVisible(false)}
        onSeeAll={() => {
          setPortfolioModalVisible(false);
          router.push(`/seller/${sellerId}/portfolio`);
        }}
      />
    </ScrollView>
  );
}
