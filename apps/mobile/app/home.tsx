import React from "react";
import {
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import { useCart } from "../hooks/use-cart";
import { useWishlist } from "../hooks/use-wishlist";
import { useSearch } from "../hooks/use-search";
import { Product } from "../mock/types/seller";
import { ProductCard } from "../components/ProductCard";
import { ProductModal } from "../components/ProductModal";
import { SearchBar } from "../components/SearchBar";
import { CategoryType } from "../types/search";

export default function Home() {
  const router = useRouter();
  const { items, addItem } = useCart();
  const { items: wishlistItems } = useWishlist();
  const {
    allProducts,
    trendingProducts,
    search,
    searchByCategory,
    filters,
    results,
    hasSearched,
    clearFilters,
  } = useSearch();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  // Estados locais
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  );
  const [modalVisible, setModalVisible] = React.useState(false);
  const [resetKey, setResetKey] = React.useState(0);
  const [pendingCategory, setPendingCategory] = React.useState<
    CategoryType | undefined
  >(undefined);

  // Produtos para exibir (resultados da busca ou produtos padrão)
  const displayProducts = hasSearched ? results : allProducts;

  // Separar produtos para seções diferentes
  const productsEmAlta = trendingProducts.slice(0, 6);
  const productsRecomendados = displayProducts.slice(6, 10);

  // Função para lidar com busca por categoria: enviar como parâmetro para a tela de resultados aplicar localmente
  const handleCategorySelect = (category: CategoryType) => {
    // Setar seleção local antes da navegação para refletir visual imediatamente
    setPendingCategory(category);
    router.push({ pathname: "/search-results", params: { category } } as any);
  };

  // Função para busca por texto
  const handleTextSearch = (searchText: string) => {
    if (searchText.trim()) {
      router.push({
        pathname: "/search-results",
        params: { searchText: searchText.trim() },
      } as any);
    }
  };

  useFocusEffect(
    useCallback(() => {
      // Ao focar a Home, resetar a SearchBar e limpar filtros globais
      setResetKey((k) => k + 1);
      setPendingCategory(undefined);
      try {
        clearFilters && clearFilters();
      } catch {}
      return () => {};
    }, [clearFilters])
  );

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 18,
          paddingTop: 48,
          paddingBottom: 88, // Espaço para a tab bar (68px + 20px de margem)
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between mb-[18px]">
          <TouchableOpacity>
            <Ionicons name="menu" size={28} color="#7A8450" />
          </TouchableOpacity>
          <Text className="text-[22px] font-bold text-black">Modify</Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity style={{ marginRight: 12 }}>
              <Ionicons
                name="notifications-outline"
                size={26}
                color="#7A8450"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={{ marginRight: 12 }}
              onPress={() => router.push("/wishlist")}
            >
              <View>
                <Ionicons name="heart-outline" size={26} color="#7A8450" />
                {wishlistCount > 0 && (
                  <View
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      backgroundColor: "#e63946",
                      borderRadius: 8,
                      minWidth: 16,
                      height: 16,
                      justifyContent: "center",
                      alignItems: "center",
                      paddingHorizontal: 4,
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 10,
                        fontWeight: "bold",
                      }}
                    >
                      {wishlistCount}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push("/cart")}>
              <View>
                <Ionicons name="cart-outline" size={26} color="#7A8450" />
                {cartCount > 0 && (
                  <View
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      backgroundColor: "#e63946",
                      borderRadius: 8,
                      minWidth: 16,
                      height: 16,
                      justifyContent: "center",
                      alignItems: "center",
                      paddingHorizontal: 4,
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 10,
                        fontWeight: "bold",
                      }}
                    >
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
          navigateOnSubmit={false}
          resetSignal={resetKey}
          selectedCategoryOverride={pendingCategory}
          className=""
        />
        {/* Banner Promocional */}
        <View className="w-full h-[140px] rounded-[18px] overflow-hidden flex-row items-center mb-[22px] bg-white">
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=800&q=60",
            }}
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
            <Text className="text-[17px] font-bold text-primary">Em Alta</Text>
            <TouchableOpacity onPress={() => router.push("/trending")}>
              <Text className="text-[13px] font-medium text-primary-light">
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
            <Text className="text-[17px] font-bold text-primary">
              Recomendados
            </Text>
            <TouchableOpacity>
              <Text className="text-[13px] font-medium text-primary-light">
                Show all
              </Text>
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
            <Text className="text-[17px] font-bold text-primary">
              Melhores Designers
            </Text>
            <TouchableOpacity onPress={() => router.push("/designers")}>
              <Text className="text-[13px] font-medium text-primary-light">
                Show all
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            className="mb-[12px] w-full"
            onPress={() => router.push("/designers")}
            activeOpacity={0.8}
          >
            <View className="w-full h-[100px] bg-white rounded-[14px] flex-row items-center overflow-hidden shadow-md">
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=60",
                }}
                resizeMode="cover"
                className="w-[100px] h-full"
              />
              <View className="flex-1 pl-[18px] justify-center">
                <Text className="text-[13px] text-primary-light mb-[2px]">
                  Descubra designers exclusivos
                </Text>
                <Text className="text-[16px] font-bold text-primary">
                  Peças únicas e personalizadas
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Melhores Lojas */}
        <View className="mb-[18px]">
          <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
            <Text className="text-[17px] font-bold text-primary">
              Melhores Lojas
            </Text>
            <TouchableOpacity onPress={() => router.push("/stores")}>
              <Text className="text-[13px] font-medium text-primary-light">
                Show all
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            className="mb-[12px] w-full"
            onPress={() => router.push("/stores")}
            activeOpacity={0.8}
          >
            <View className="w-full h-[100px] bg-white rounded-[14px] flex-row items-center overflow-hidden shadow-md">
              <Image
                source={{
                  uri: "https://images.unsplash.com/photo-1520975957406-1d5030023964?auto=format&fit=crop&w=400&q=60",
                }}
                resizeMode="cover"
                className="w-[100px] h-full"
              />
              <View className="flex-1 pl-[18px] justify-center">
                <Text className="text-[13px] text-primary-light mb-[2px]">
                  Descubra lojas renomadas
                </Text>
                <Text className="text-[16px] font-bold text-primary">
                  Marcas e tendências premium
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
        {/* Removed old Feature Products section as replaced by Em Alta */}
      </ScrollView>

      {/* Tab Bar fixa - Agora fora do ScrollView */}
      <View className="absolute left-0 right-0 bottom-0 h-[68px] bg-white flex-row items-center justify-around border-t border-primary-light z-50 shadow-lg">
        <View className="items-center flex-1">
          <Ionicons name="home" size={26} color="#7A8450" />
          <Text className="text-[11px] text-primary mt-[2px]">Home</Text>
        </View>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/sellers")}
        >
          <Ionicons name="search" size={26} color="#A3B18A" />
          <Text className="text-[11px] text-primary-light mt-[2px]">
            Search
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/cart")}
        >
          <View>
            <Ionicons name="cart-outline" size={26} color="#A3B18A" />
            {cartCount > 0 && (
              <View
                style={{
                  position: "absolute",
                  top: -6,
                  right: -6,
                  backgroundColor: "#e63946",
                  borderRadius: 8,
                  minWidth: 16,
                  height: 16,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingHorizontal: 4,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 10, fontWeight: "bold" }}
                >
                  {cartCount}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-[11px] text-primary-light mt-[2px]">Cart</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/user")}
        >
          <Ionicons name="person-outline" size={26} color="#A3B18A" />
          <Text className="text-[11px] text-primary-light mt-[2px]">
            Profile
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]}
        recommendedProducts={[
          ...productsEmAlta,
          ...productsRecomendados,
        ].filter((p) => p.id !== selectedProduct?.id)}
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
}
