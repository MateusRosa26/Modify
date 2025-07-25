import { Ionicons } from "@expo/vector-icons";
import { Image, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useCart } from "../hooks/use-cart";
import { useWishlist } from "../hooks/use-wishlist";
import React from "react";
import { Product } from "../mock/types/seller";
import { ProductCard } from "../components/ProductCard";
import { ProductModal } from "../components/ProductModal";

export default function Home() {
  const router = useRouter();
  const { items } = useCart();
  const { items: wishlistItems } = useWishlist();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

  // Products Em Alta
  const productsEmAlta: Product[] = [
    {
      id: "p1",
      sellerId: "s1",
      name: "Cropped Alfaiataria",
      price: 119.99,
      image:
        "https://images.unsplash.com/photo-1581314991504-0c783fb95f03?auto=format&fit=crop&w=400&q=60",
      images: [
        "https://images.unsplash.com/photo-1581314991504-0c783fb95f03?auto=format&fit=crop&w=800&q=60",
      ],
      sizes: ["PP", "P", "M", "G"],
      colors: ["#000000", "#ffffff", "#c53030"],
    },
    {
      id: "p2",
      sellerId: "s1",
      name: "Calça Color",
      price: 245.0,
      image:
        "https://images.unsplash.com/photo-1526948128573-703ee1aeb6fa?auto=format&fit=crop&w=400&q=60",
      images: [
        "https://images.unsplash.com/photo-1526948128573-703ee1aeb6fa?auto=format&fit=crop&w=800&q=60",
      ],
      sizes: ["36", "38", "40", "42"],
      colors: ["#1d4ed8", "#f59e0b", "#10b981"],
    },
    {
      id: "p3",
      sellerId: "s1",
      name: "Blazer Jeans",
      price: 159.9,
      image:
        "https://images.unsplash.com/photo-1618354692347-f7d9da29c84f?auto=format&fit=crop&w=400&q=60",
      images: [
        "https://images.unsplash.com/photo-1618354692347-f7d9da29c84f?auto=format&fit=crop&w=800&q=60",
      ],
      sizes: ["P", "M", "G"],
      colors: ["#3b82f6", "#6b7280", "#000000"],
    },
  ];

  const productsRecomendados: Product[] = [
    {
      id: "p4",
      sellerId: "s1",
      name: "White Hoodie",
      price: 129.0,
      image:
        "https://images.unsplash.com/photo-1585386959984-a415522c2163?auto=format&fit=crop&w=400&q=60",
      images: [
        "https://images.unsplash.com/photo-1585386959984-a415522c2163?auto=format&fit=crop&w=800&q=60",
      ],
      sizes: ["P", "M", "G"],
      colors: ["#ffffff", "#000000"],
    },
    {
      id: "p5",
      sellerId: "s1",
      name: "Cotton T-shirt",
      price: 89.0,
      image:
        "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=400&q=60",
      images: [
        "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=60",
      ],
      sizes: ["P", "M", "G"],
      colors: ["#fbbf24", "#1d4ed8"],
    },
  ];

  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(
    null
  );
  const [modalVisible, setModalVisible] = React.useState(false);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingHorizontal: 18,
        paddingTop: 48,
        paddingBottom: 32,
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
            <Ionicons name="notifications-outline" size={26} color="#7A8450" />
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
                    style={{ color: "white", fontSize: 10, fontWeight: "bold" }}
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
                    style={{ color: "white", fontSize: 10, fontWeight: "bold" }}
                  >
                    {cartCount}
                  </Text>
                </View>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search bar */}
      <View className="flex-row items-center bg-white border border-primary-light rounded-full px-4 py-2 mb-[18px]">
        <Ionicons name="search" size={20} color="#A3B18A" />
        <TextInput
          placeholder="Pesquisar"
          placeholderTextColor="#9CA3AF"
          className="flex-1 ml-2 text-base text-primary"
        />
        <TouchableOpacity>
          <Ionicons name="options-outline" size={22} color="#7A8450" />
        </TouchableOpacity>
      </View>
      {/* Categorias */}
      <View className="flex-row justify-between items-center mb-[18px]">
        {[
          { label: "Feminino" },
          { label: "Masculino" },
          { label: "Customizar" },
          { label: "Sob Medida" },
        ].map((cat, idx) => (
          <View key={cat.label} className="items-center">
            <View
              className={`w-[54px] h-[54px] rounded-full ${idx === 0 ? "bg-primary" : "bg-white"} justify-center items-center border border-primary-light mb-[6px]`}
            >
              {/* Placeholder para imagem/ícone */}
              <View className="w-[28px] h-[28px] rounded-full bg-primary-light" />
            </View>
            <Text
              className={`text-xs font-medium ${idx === 0 ? "text-black" : "text-gray-500"}`}
            >
              {cat.label}
            </Text>
          </View>
        ))}
      </View>
      {/* Banner Promocional */}
      <View className="w-full h-[140px] rounded-[18px] overflow-hidden flex-row items-center mb-[22px] bg-white">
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
          <Text className="text-[17px] font-bold text-primary">Em Alta</Text>
          <TouchableOpacity>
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
          <Text className="text-[17px] font-bold text-primary">Recomendados</Text>
          <TouchableOpacity>
            <Text className="text-[13px] font-medium text-primary-light">Show all</Text>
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
          <TouchableOpacity>
            <Text className="text-[13px] font-medium text-primary-light">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <View className="mb-[12px] w-full">
          <View className="w-full h-[100px] bg-white rounded-[14px] flex-row items-center overflow-hidden shadow-md">
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=400&q=60" }}
              resizeMode="cover"
              className="w-[100px] h-full"
            />
            <View className="flex-1 pl-[18px] justify-center">
              <Text className="text-[13px] text-primary-light mb-[2px]">
                Sale up to 40%
              </Text>
              <Text className="text-[16px] font-bold text-primary">
                FOR SLIM & BEAUTY
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Melhores Lojas */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-primary">
            Melhores Lojas
          </Text>
          <TouchableOpacity>
            <Text className="text-[13px] font-medium text-primary-light">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <View className="mb-[12px] w-full">
          <View className="w-full h-[100px] bg-white rounded-[14px] flex-row items-center overflow-hidden shadow-md">
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1520975957406-1d5030023964?auto=format&fit=crop&w=400&q=60" }}
              resizeMode="cover"
              className="w-[100px] h-full"
            />
            <View className="flex-1 pl-[18px] justify-center">
              <Text className="text-[13px] text-primary-light mb-[2px]">
                Summer Collection 2024
              </Text>
              <Text className="text-[16px] font-bold text-primary">
                Most sexy & fabulous design
              </Text>
            </View>
          </View>
        </View>
      </View>
      {/* Removed old Feature Products section as replaced by Em Alta */}
      {/* Cards menores (T-Shirts, Dresses) */}
      <View className="flex-row w-full gap-x-[12px] mb-[24px]">
        <View className="flex-1 bg-white rounded-[14px] p-[10px] items-center">
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1556909190-ef3b7b8c9e38?auto=format&fit=crop&w=300&q=60" }}
            resizeMode="cover"
            className="w-[60px] h-[60px] rounded-[10px] mb-[8px]"
          />
          <Text className="text-[13px] font-medium text-primary mb-[2px]">
            T-Shirts
          </Text>
          <Text className="text-[12px] text-primary-light">
            The Office Life
          </Text>
        </View>
        <View className="flex-1 bg-white rounded-[14px] p-[10px] items-center">
          <Image
            source={{ uri: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=300&q=60" }}
            resizeMode="cover"
            className="w-[60px] h-[60px] rounded-[10px] mb-[8px]"
          />
          <Text className="text-[13px] font-medium text-primary mb-[2px]">
            Dresses
          </Text>
          <Text className="text-[12px] text-primary-light">Elegant Design</Text>
        </View>
      </View>
      {/* Tab Bar fixa */}
      <View className="absolute left-0 right-0 bottom-0 h-[68px] bg-white flex-row items-center justify-around border-t border-primary-light z-50">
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
        recommendedProducts={[...productsEmAlta, ...productsRecomendados].filter((p) => p.id !== selectedProduct?.id)}
        onClose={() => setModalVisible(false)}
      />
    </ScrollView>
  );
}
