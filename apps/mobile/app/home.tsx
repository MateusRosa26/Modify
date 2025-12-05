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
import { useRouter, usePathname } from "expo-router";
import { useCart } from "../contexts/CartContext";
import { useWishlist } from "../hooks/use-wishlist";
import { useSearch } from "../hooks/use-search";
import { useTrendingProducts, useNewProducts, useRecommendedProducts } from "../hooks/products";
import { useAuthNavigation } from "../hooks/use-auth-navigation";
// Remover import do tipo mock, usar tipos do Supabase
import { ProductCard } from "../components/ProductCard";
import { ProductModal } from "../components/ProductModal";
import { SearchBar } from "../components/SearchBar";
import { AuthRequiredModal } from "../components/AuthRequiredModal";
import { SellerBlockedModal } from "../components/SellerBlockedModal";
import { AnalyticsConsentBanner } from "../components/AnalyticsConsentBanner";
import { InstitutionalCarousel } from "../components/InstitutionalCarousel";
import { CategoryType } from "../types/search";
import { SafeLayout, ScreenContainer } from "../components/SafeLayout";
import { STORAGE_URLS } from "../utils/storage-utils";

export default function Home() {
  const router = useRouter();
  const pathname = usePathname();
  const { items, addItem } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { allProducts, search, searchByCategory, filters, results, hasSearched } = useSearch();
  const { products: trendingProducts, loading: trendingLoading } = useTrendingProducts();
  const { products: newProducts, loading: newLoading } = useNewProducts();
  const { products: recommendedProducts, loading: recommendedLoading } = useRecommendedProducts();
  const { 
    showAuthModal, 
    showSellerModal,
    handleAuthModalClose, 
    setShowSellerModal,
    navigateToCartForUsers, 
    navigateToWishlist,
    navigateToProfile
  } = useAuthNavigation();
  
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  // Debug: Verificar carrinho
  React.useEffect(() => {
    console.log('🛒 Home - Cart items:', items.length);
    console.log('🛒 Home - Cart count:', cartCount);
    console.log('🛒 Home - Wishlist count:', wishlistCount);
  }, [items, cartCount, wishlistCount]);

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

  // Função para lidar com busca por categoria - AGUARDA BUSCA ANTES DE NAVEGAR
  const handleCategorySelect = async (category: CategoryType) => {
    await searchByCategory(category);
    router.push('/search-results');
  };

  // Função para busca por texto - NAVEGA COM QUERY PARAM
  const handleTextSearch = async (searchText: string) => {
    console.log('🔍 Home - handleTextSearch chamado com:', searchText);
    if (searchText.trim()) {
      // Navegar para página de resultados com o termo de busca na URL
      // A página de resultados vai executar a busca automaticamente
      router.push({
        pathname: '/search-results',
        params: { q: searchText.trim() }
      });
    } else {
      console.log('⚠️ Home - Texto de busca vazio');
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
            source={{ uri: STORAGE_URLS.LOGO_MAIN() }}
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
            onPress={navigateToCartForUsers}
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
              Ver todos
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
          <TouchableOpacity onPress={() => router.push("/novidades")}>
            <Text className="text-[13px] font-medium text-text-secondary">Ver todos</Text>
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

      {/* Promoções */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-text-primary">Promoções</Text>
          <TouchableOpacity onPress={() => router.push("/promocoes")}>
            <Text className="text-[13px] font-medium text-text-secondary">Ver todos</Text>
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
              Ver todos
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
              source={{ uri: STORAGE_URLS.FOTO_LOJA_CTA() }}
              resizeMode="cover"
              className="w-[100px] h-full"
            />
            <View className="flex-1 pl-[18px] justify-center">
              <Text className="text-[13px] text-text-secondary mb-[2px]">
                Descubra sua loja favorita
              </Text>
              <Text className="text-[16px] font-bold text-text-primary">
                Marcas exclusivas e estilos únicos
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
              Ver todos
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
              source={{ uri: STORAGE_URLS.FOTO_PRODUTO_CTA() }}
              resizeMode="cover"
              className="w-[100px] h-full"
            />
            <View className="flex-1 pl-[18px] justify-center">
              <Text className="text-[13px] text-text-secondary mb-[2px]">
                Descubra produtos que combinam com você
              </Text>
              <Text className="text-[16px] font-bold text-text-primary">
                Feito por quem ama o que faz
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
              source={{ uri: STORAGE_URLS.LOGO_SMALL() }}
              className="w-10 h-10"
              resizeMode="contain"
            />
          </View>
          <Text className={`text-[11px] mt-[2px] ${pathname === '/home' ? 'text-brand-400' : 'text-black'}`}>Inicio</Text>
        </View>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/stores")}
        >
          <Ionicons name="search" size={26} color={pathname === '/stores' ? '#E6A57E' : '#000000'} />
          <Text className={`text-[11px] mt-[2px] ${pathname === '/stores' ? 'text-brand-400' : 'text-black'}`}>
            Buscar
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/guide" as any)}
        >
          <Ionicons name="library-outline" size={26} color={pathname === '/guide' ? '#E6A57E' : '#000000'} />
          <Text className={`text-[11px] mt-[2px] ${pathname === '/guide' ? 'text-brand-400' : 'text-black'}`}>
            Guia
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={navigateToCartForUsers}
        >
          <View>
            <Ionicons name="cart-outline" size={26} color={pathname === '/cart' ? '#E6A57E' : '#000000'} />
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
          <Text className={`text-[11px] mt-[2px] ${pathname === '/cart' ? 'text-brand-400' : 'text-black'}`}>Carrinho</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={navigateToProfile}
        >
          <Ionicons name="person-outline" size={26} color={pathname === '/user' || pathname?.startsWith('/user/') ? '#E6A57E' : '#000000'} />
          <Text className={`text-[11px] mt-[2px] ${pathname === '/user' || pathname?.startsWith('/user/') ? 'text-brand-400' : 'text-black'}`}>
            Perfil
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        onClose={() => {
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

      {/* Modal de bloqueio para sellers */}
      <SellerBlockedModal
        visible={showSellerModal}
        onClose={() => setShowSellerModal(false)}
      />

      {/* Banner de consentimento para analytics */}
      <AnalyticsConsentBanner />
    </SafeLayout>
  );
}

