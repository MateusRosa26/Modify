import React from "react";
import { 
  Image, 
  ScrollView, 
  Text, 
  TouchableOpacity, 
  View,
  Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCart } from "../hooks/use-cart";
import { useWishlist } from "../hooks/use-wishlist";
import { useSearch } from "../hooks/use-search";
import { useTrendingProducts } from "../hooks/use-trending-products";
import { useNewProducts } from "../hooks/use-new-products";
import { useRecommendedProducts } from "../hooks/use-recommended-products";
import { useAuthNavigation } from "../hooks/use-auth-navigation";
// Remover import do tipo mock, usar tipos do Supabase
import { ProductCard } from "../components/ProductCard";
import { ProductModal } from "../components/ProductModal";
import { SearchBar } from "../components/SearchBar";
import { AuthRequiredModal } from "../components/AuthRequiredModal";
import { AnalyticsConsentBanner } from "../components/AnalyticsConsentBanner";
import { InstitutionalCarousel } from "../components/InstitutionalCarousel";
import { CategoryType } from "../types/search";
import { SafeLayout, ScreenContainer } from "../components/SafeLayout";

export default function Home() {
  const router = useRouter();
  const { items, addItem } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { allProducts, search, searchByCategory, filters, results, hasSearched } = useSearch();
  const { products: trendingProducts, loading: trendingLoading } = useTrendingProducts();
  const { products: newProducts, loading: newLoading } = useNewProducts();
  const { products: recommendedProducts, loading: recommendedLoading } = useRecommendedProducts();
  const { 
    showAuthModal, 
    handleAuthModalClose, 
    navigateToCart, 
    navigateToWishlist,
    navigateToProfile
  } = useAuthNavigation();
  
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  // Estados locais
  const [selectedProduct, setSelectedProduct] = React.useState<any | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  // Produtos para exibir (resultados da busca ou produtos padrão)
  const displayProducts = hasSearched ? results : allProducts;
  
  // Usar produtos do Supabase
  const productsEmAlta = trendingProducts.slice(0, 6);
  const productsNovidades = newProducts.slice(0, 4);
  const productsRecomendados = recommendedProducts;

  // Dados do carrossel institucional (mockados)
  const carouselItems = [
    {
      id: '1',
      image: 'https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=800&q=60',
      title: 'Autumn Collection',
      subtitle: '2024',
      actionText: 'Explorar',
      onPress: () => router.push('/trending'),
    },
    {
      id: '2',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=60',
      title: 'Moda Sustentável',
      subtitle: 'Consciência e Estilo',
      actionText: 'Descobrir',
      onPress: () => router.push('/stores'),
    },
    {
      id: '3',
      image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=60',
      title: 'Sob Medida',
      subtitle: 'Personalização Única',
      actionText: 'Conhecer',
      onPress: () => router.push('/stores'),
    },
  ];

  // Função para lidar com busca por categoria
  const handleCategorySelect = (category: CategoryType) => {
    searchByCategory(category);
    router.push('/search-results');
  };

  // Função para busca por texto
  const handleTextSearch = (searchText: string) => {
    if (searchText.trim()) {
      search({
        searchText: searchText.trim()
      });
      router.push('/search-results');
    }
  };

  return (
    <SafeLayout>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingBottom: 20, // Espaço mínimo após o conteúdo
        }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenContainer>
      {/* Header Responsivo */}
      <View className="flex-row items-center mb-[18px] pt-4 px-2">
        {/* Lado Esquerdo - Notificações (largura fixa) */}
        <View className="w-12 flex-row justify-start">
          <TouchableOpacity className="p-2">
            <Ionicons name="notifications-outline" size={26} color="#1F2937" />
          </TouchableOpacity>
        </View>
        
        {/* Centro - Logo (flex para ocupar espaço restante) */}
        <View className="flex-1 items-center">
          <Image
            source={{ uri: 'https://ubbihsxoyvkprmtaqile.supabase.co/storage/v1/object/public/logos/LOGO%20C%20EFEITOS%20S_%20BG.png' }}
            className="w-24 h-24"
            resizeMode="contain"
          />
        </View>
        
        {/* Lado Direito - Wishlist e Cart (largura fixa para 2 ícones) */}
        <View className="w-24 flex-row justify-end items-center">
          <TouchableOpacity
            className="p-2 mr-1"
            onPress={navigateToWishlist}
          >
            <View>
              <Ionicons name="heart-outline" size={26} color="#1F2937" />
              {wishlistCount > 0 && (
                <View
                  className="absolute -top-2 -right-2 bg-indicator-counter rounded-full min-w-5 h-5 justify-center items-center px-1"
                >
                  <Text className="text-white text-xs font-bold">
                    {wishlistCount}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity 
            className="p-2"
            onPress={navigateToCart}
          >
            <View>
              <Ionicons name="cart-outline" size={26} color="#1F2937" />
              {cartCount > 0 && (
                <View
                  className="absolute -top-2 -right-2 bg-indicator-counter rounded-full min-w-5 h-5 justify-center items-center px-1"
                >
                  <Text className="text-white text-xs font-bold">
                    {cartCount}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* SearchBar Component - Modular e Reutilizável */}
      <SearchBar 
        onCategorySelect={handleCategorySelect}
        onSearch={handleTextSearch}
        className=""
      />
      {/* Carrossel Institucional */}
      <InstitutionalCarousel 
        items={carouselItems}
        autoPlay={true}
        autoPlayInterval={5000}
        showIndicators={true}
        height={140}
      />
      {/* Em Alta */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-text-primary">Em Alta</Text>
          <TouchableOpacity onPress={() => router.push("/trending")}>
            <Text className="text-[13px] font-medium text-text-secondary">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {trendingLoading ? (
            <View className="flex-row">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <View key={i} className="w-[120px] mr-3">
                  <View className="bg-gray-200 rounded-lg h-[180px] mb-2" />
                  <View className="bg-gray-200 h-4 rounded mb-1" />
                  <View className="bg-gray-200 h-3 rounded w-16" />
                </View>
              ))}
            </View>
          ) : (
            productsEmAlta.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                width={120}
                onPress={() => {
                  setSelectedProduct(prod);
                  setModalVisible(true);
                }}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* Novidades */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-text-primary">Novidades</Text>
          <TouchableOpacity>
            <Text className="text-[13px] font-medium text-text-secondary">Show all</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {newLoading ? (
            <View className="flex-row">
              {[1, 2, 3, 4].map((i) => (
                <View key={i} className="w-[120px] mr-3">
                  <View className="bg-gray-200 rounded-lg h-[180px] mb-2" />
                  <View className="bg-gray-200 h-4 rounded mb-1" />
                  <View className="bg-gray-200 h-3 rounded w-16" />
                </View>
              ))}
            </View>
          ) : (
            productsNovidades.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                width={120}
                onPress={() => {
                  setSelectedProduct(prod);
                  setModalVisible(true);
                }}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* Recomendados */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-text-primary">Recomendados</Text>
          <TouchableOpacity>
            <Text className="text-[13px] font-medium text-text-secondary">Show all</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {recommendedLoading ? (
            <View className="flex-row">
              {[1, 2, 3, 4].map((i) => (
                <View key={i} className="w-[120px] mr-3">
                  <View className="bg-gray-200 rounded-lg h-[180px] mb-2" />
                  <View className="bg-gray-200 h-4 rounded mb-1" />
                  <View className="bg-gray-200 h-3 rounded w-16" />
                </View>
              ))}
            </View>
          ) : (
            productsRecomendados.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                width={120}
                onPress={() => {
                  setSelectedProduct(prod);
                  setModalVisible(true);
                }}
              />
            ))
          )}
        </ScrollView>
      </View>

      {/* Explorar Lojas */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-text-primary">
            Explorar Lojas
          </Text>
          <TouchableOpacity onPress={() => router.push("/stores")}>
            <Text className="text-[13px] font-medium text-text-secondary">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          className="mb-[12px] w-full"
          onPress={() => router.push("/stores")}
          activeOpacity={0.8}
        >
          <View className="w-full h-[100px] bg-background-surface rounded-[14px] flex-row items-center overflow-hidden shadow-md">
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1520975957406-1d5030023964?auto=format&fit=crop&w=400&q=60" }}
              resizeMode="cover"
              className="w-[100px] h-full"
            />
            <View className="flex-1 pl-[18px] justify-center">
              <Text className="text-[13px] text-text-secondary mb-[2px]">
                Descubra lojas renomadas
              </Text>
              <Text className="text-[16px] font-bold text-text-primary">
                Marcas e tendências premium
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Explorar Produtos */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-text-primary">
            Explorar Produtos
          </Text>
          <TouchableOpacity onPress={() => router.push("/explore/products")}>
            <Text className="text-[13px] font-medium text-text-secondary">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          className="mb-[12px] w-full"
          onPress={() => router.push("/explore/products")}
          activeOpacity={0.8}
        >
          <View className="w-full h-[100px] bg-background-surface rounded-[14px] flex-row items-center overflow-hidden shadow-md">
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=60" }}
              resizeMode="cover"
              className="w-[100px] h-full"
            />
            <View className="flex-1 pl-[18px] justify-center">
              <Text className="text-[13px] text-text-secondary mb-[2px]">
                Descubra vendedores exclusivos
              </Text>
              <Text className="text-[16px] font-bold text-text-primary">
                Peças únicas e personalizadas
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
        </ScreenContainer>
      </ScrollView>
      
      {/* Tab Bar fixa - Integrada ao SafeLayout */}
      <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-primary-400 shadow-lg">
        <View className="items-center flex-1">
          <View className="h-8 items-center justify-center">
            <Image
              source={{ uri: 'https://ubbihsxoyvkprmtaqile.supabase.co/storage/v1/object/public/logos/LOGO%20C%20EFEITOS%20S_%20BG.png' }}
              className="w-10 h-10"
              resizeMode="contain"
            />
          </View>
          <Text className="text-[11px] text-text-primary mt-[2px]">Home</Text>
        </View>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/stores")}
        >
          <Ionicons name="search" size={26} color="#9CA3AF" />
          <Text className="text-[11px] text-text-secondary mt-[2px]">
            Search
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/guide" as any)}
        >
          <Ionicons name="library-outline" size={26} color="#9CA3AF" />
          <Text className="text-[11px] text-text-secondary mt-[2px]">
            Guia
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={navigateToCart}
        >
          <View>
            <Ionicons name="cart-outline" size={26} color="#9CA3AF" />
            {cartCount > 0 && (
              <View
                className="absolute -top-2 -right-2 bg-indicator-counter rounded-full min-w-5 h-5 justify-center items-center px-1"
              >
                <Text className="text-white text-xs font-bold">
                  {cartCount}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-[11px] text-text-secondary mt-[2px]">Cart</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={navigateToProfile}
        >
          <Ionicons name="person-outline" size={26} color="#9CA3AF" />
          <Text className="text-[11px] text-text-secondary mt-[2px]">
            Profile
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]}
        recommendedProducts={[...productsEmAlta, ...productsNovidades, ...productsRecomendados].filter((p) => p.id !== selectedProduct?.id)}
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
            productId: product.id,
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

      {/* Modal de autenticação obrigatória */}
      <AuthRequiredModal
        visible={showAuthModal}
        onClose={handleAuthModalClose}
        title="Login Necessário"
        message="Para acessar seu perfil, carrinho ou lista de desejos, você precisa fazer login ou criar uma conta."
      />

      {/* Banner de consentimento para analytics */}
      <AnalyticsConsentBanner />
    </SafeLayout>
  );
}

