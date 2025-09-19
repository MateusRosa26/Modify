import React from "react";
import { 
  ScrollView, 
  Text, 
  TouchableOpacity, 
  View,
  Alert,
  RefreshControl
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCart } from "../hooks/use-cart";
import { useWishlist } from "../hooks/use-wishlist";
import { useAuthNavigation } from "../hooks/use-auth-navigation";
import { useHomepage } from "../hooks/use-homepage";
import { HomepageProduct } from "../types/homepage";
import { ProductModal } from "../components/ProductModal";
import { SearchBar } from "../components/SearchBar";
import { AuthRequiredModal } from "../components/AuthRequiredModal";
import { AnalyticsConsentBanner } from "../components/AnalyticsConsentBanner";
import { CategoryType } from "../types/search";
import { SafeLayout, ScreenContainer } from "../components/SafeLayout";
import { HomepageHeader } from "../components/Homepage/HomepageHeader";
import { TrendingSection } from "../components/Homepage/TrendingSection";
import { NewSection } from "../components/Homepage/NewSection";
import { RecommendedSection } from "../components/Homepage/RecommendedSection";
import { ExploreSection } from "../components/Homepage/ExploreSection";
import { InstitutionalCarousel } from "../components/InstitutionalCarousel";

export default function Home() {
  const router = useRouter();
  const { items, addItem } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { 
    showAuthModal, 
    handleAuthModalClose, 
    navigateToCart, 
    navigateToWishlist,
    navigateToProfile
  } = useAuthNavigation();
  
  // Hook principal da homepage com Supabase
  const {
    trending,
    new: newProducts,
    recommended,
    loading,
    error,
    search,
    searchProducts,
    clearSearch,
    refreshAll,
    retrySection
  } = useHomepage();

  // Debug logs
  console.log('Homepage - Trending:', trending.length);
  console.log('Homepage - New:', newProducts.length);
  console.log('Homepage - Recommended:', recommended.length);
  console.log('Homepage - Loading:', loading);
  console.log('Homepage - Error:', error);
  
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  // Estados locais
  const [selectedProduct, setSelectedProduct] = React.useState<HomepageProduct | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);

  // Função para busca por texto
  const handleTextSearch = async (searchText: string) => {
    if (searchText.trim()) {
      await searchProducts({
        searchText: searchText.trim()
      });
      router.push('/search-results');
    }
  };

  // Função para refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshAll();
    setRefreshing(false);
  };

  // Função para lidar com notificações
  const handleNotificationPress = () => {
    // TODO: Implementar navegação para notificações
    console.log('Notificações pressionadas');
  };

  // Dados do carrossel institucional
  const carouselItems = [
    {
      id: '1',
      image: 'https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=800&q=60',
      title: 'Autumn Collection',
      subtitle: '2024'
    },
    {
      id: '2',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=60',
      title: 'New Arrivals',
      subtitle: 'Latest Trends'
    }
  ];

  return (
    <SafeLayout>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingBottom: 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#FFA368']}
            tintColor="#FFA368"
          />
        }
      >
        <ScreenContainer>
      {/* Header */}
      <View className="flex-row items-center justify-between mb-[18px] pt-4">
        <TouchableOpacity>
          <Ionicons name="menu" size={28} color="#1F2937" />
        </TouchableOpacity>
        <Text className="text-[22px] font-bold text-text-primary">Modify</Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity style={{ marginRight: 12 }}>
            <Ionicons name="notifications-outline" size={26} color="#1F2937" />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ marginRight: 12 }}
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
          <TouchableOpacity onPress={navigateToCart}>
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
        selectedCategory={filters.category}
      />
      {/* Banner Promocional */}
      <View className="w-full h-[140px] rounded-[18px] overflow-hidden flex-row items-center mb-[22px] bg-background-surface">
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=800&q=60" }}
          resizeMode="cover"
          className="flex-1 h-full"
        />
        {/* Texto sobreposto */}
        <View className="absolute left-0 top-0 bottom-0 right-0 bg-black/20" />
        <View className="absolute left-4 bottom-4">
          <Text className="text-[18px] font-bold text-white mb-[2px]">
            Autumn Collection
          </Text>
          <Text className="text-[15px] text-white mb-[6px]">2024</Text>
        </View>
      </View>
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
          {productsEmAlta.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              width={120}
              onPress={() => {
                setSelectedProduct(prod);
                setModalVisible(true);
              }}
            />
          ))}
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
          {productsRecomendados.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              width={120}
              onPress={() => {
                setSelectedProduct(prod);
                setModalVisible(true);
              }}
            />
          ))}
        </ScrollView>
      </View>

      {/* Melhores Designers */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-text-primary">
            Melhores Designers
          </Text>
          <TouchableOpacity onPress={() => router.push("/designers")}>
            <Text className="text-[13px] font-medium text-text-secondary">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          className="mb-[12px] w-full"
          onPress={() => router.push("/designers")}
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
                Descubra designers exclusivos
              </Text>
              <Text className="text-[16px] font-bold text-text-primary">
                Peças únicas e personalizadas
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Melhores Lojas */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-text-primary">
            Melhores Lojas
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
      {/* Removed old Feature Products section as replaced by Em Alta */}
          {/* Header com sino de notificações */}
          <HomepageHeader
            cartCount={cartCount}
            wishlistCount={wishlistCount}
            onNotificationPress={handleNotificationPress}
            onWishlistPress={navigateToWishlist}
            onCartPress={navigateToCart}
          />

          {/* SearchBar */}
          <SearchBar 
            onSearch={handleTextSearch}
            className=""
          />

          {/* Carrossel Institucional */}
          <InstitutionalCarousel 
            items={carouselItems}
            autoPlay={true}
            autoPlayInterval={5000}
          />

          {/* Seção Em Alta */}
          <TrendingSection
            products={trending}
            loading={loading.trending}
            error={error.trending}
            onProductPress={(product) => {
              setSelectedProduct(product);
              setModalVisible(true);
            }}
            onRetry={() => retrySection('trending')}
          />

          {/* Seção Novidades */}
          <NewSection
            products={newProducts}
            loading={loading.new}
            error={error.new}
            onProductPress={(product) => {
              setSelectedProduct(product);
              setModalVisible(true);
            }}
            onRetry={() => retrySection('new')}
          />

          {/* Seção Recomendados */}
          <RecommendedSection
            products={recommended}
            loading={loading.recommended}
            error={error.recommended}
            onProductPress={(product) => {
              setSelectedProduct(product);
              setModalVisible(true);
            }}
            onRetry={() => retrySection('recommended')}
          />

          {/* Seção Explorar Lojas */}
          <ExploreSection
            title="Explorar Lojas"
            subtitle="Descubra lojas exclusivas"
            image="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=60"
            route="/designers"
          />

          {/* Seção Explorar Produtos */}
          <ExploreSection
            title="Explorar Produtos"
            subtitle="Descubra produtos únicos"
            image="https://images.unsplash.com/photo-1520975957406-1d5030023964?auto=format&fit=crop&w=400&q=60"
            route="/products"
          />
        </ScreenContainer>
      </ScrollView>
      
      {/* Tab Bar fixa - Integrada ao SafeLayout */}
      <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-primary-400 shadow-lg">
        <View className="items-center flex-1">
          <Ionicons name="home" size={26} color="#1F2937" />
          <Text className="text-[11px] text-text-primary mt-[2px]">Home</Text>
        </View>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/sellers")}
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
        recommendedProducts={[...trending, ...recommended].filter((p) => p.id !== selectedProduct?.id)}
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
