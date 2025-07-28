import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useCart } from "../hooks/use-cart";
import { useWishlist } from "../hooks/use-wishlist";

export default function Home() {
  const router = useRouter();
  const { items } = useCart();
  const { items: wishlistItems } = useWishlist();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems.length;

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
        <Text className="text-[22px] font-bold text-primary">Modify</Text>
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
      {/* Categorias */}
      <View className="flex-row justify-between items-center mb-[18px]">
        {[
          { label: "Women" },
          { label: "Men" },
          { label: "Accessories" },
          { label: "Beauty" },
        ].map((cat, idx) => (
          <View key={cat.label} className="items-center">
            <View
              className={`w-[54px] h-[54px] rounded-full ${idx === 0 ? "bg-primary" : "bg-white"} justify-center items-center border border-primary-light mb-[6px]`}
            >
              {/* Placeholder para imagem/ícone */}
              <View className="w-[28px] h-[28px] rounded-full bg-primary-light" />
            </View>
            <Text
              className={`text-xs font-medium ${idx === 0 ? "text-primary" : "text-primary-light"}`}
            >
              {cat.label}
            </Text>
          </View>
        ))}
      </View>
      {/* Banner Promocional */}
      <View className="w-full h-[140px] rounded-[18px] overflow-hidden flex-row items-center mb-[22px] bg-white">
        {/* Imagem placeholder */}
        <View className="flex-1 h-full justify-center items-center">
          <View className="w-[110px] h-[130px] bg-primary-light rounded-[14px]" />
        </View>
        {/* Texto sobreposto */}
        <View className="flex-1 pr-[18px]">
          <Text className="text-[18px] font-bold text-primary mb-[2px]">
            Autumn Collection
          </Text>
          <Text className="text-[15px] text-primary-light mb-[6px]">2021</Text>
          <Text className="text-[13px] text-primary-light">
            Descubra as novidades da estação!
          </Text>
        </View>
      </View>
      {/* Top Collection */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-primary">
            Top Collection
          </Text>
          <TouchableOpacity>
            <Text className="text-[13px] font-medium text-primary-light">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <View className="mb-[12px] w-full">
          <View className="w-full h-[90px] bg-primary-light rounded-[14px] flex-row items-center mb-[10px] overflow-hidden">
            <View className="flex-1 pl-[18px] justify-center">
              <Text className="text-[13px] text-primary-light mb-[2px]">
                Sale up to 40%
              </Text>
              <Text className="text-[16px] font-bold text-primary">
                FOR SLIM & BEAUTY
              </Text>
            </View>
            <View className="w-[70px] h-[80px] bg-primary rounded-[12px] mr-[18px]" />
          </View>
          <View className="w-full h-[90px] bg-white rounded-[14px] flex-row items-center overflow-hidden">
            <View className="flex-1 pl-[18px] justify-center">
              <Text className="text-[13px] text-primary-light mb-[2px]">
                Summer Collection 2021
              </Text>
              <Text className="text-[16px] font-bold text-primary">
                Most sexy & fabulous design
              </Text>
            </View>
            <View className="w-[70px] h-[80px] bg-primary-light rounded-[12px] mr-[18px]" />
          </View>
        </View>
      </View>
      {/* Feature Products */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-primary">
            Feature Products
          </Text>
          <TouchableOpacity>
            <Text className="text-[13px] font-medium text-primary-light">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <View className="flex-row">
          {[
            { name: "Turtleneck Sweater", price: "$ 39.99" },
            { name: "Long Sleeve Dress", price: "$ 45.00" },
            { name: "Sportwear", price: "$ 80.00" },
          ].map((prod, idx) => (
            <View
              key={prod.name}
              className="w-[120px] mr-[14px] bg-white rounded-[14px] p-[8px] shadow-sm"
            >
              <View className="w-full h-[100px] bg-primary-light rounded-[10px] mb-[8px]" />
              <Text className="text-[13px] font-medium text-primary mb-[2px]">
                {prod.name}
              </Text>
              <Text className="text-[13px] font-bold text-primary">
                {prod.price}
              </Text>
            </View>
          ))}
        </View>
      </View>
      {/* Recommended */}
      <View className="mb-[18px]">
        <View className="flex-row justify-between items-center mb-[10px] px-[2px]">
          <Text className="text-[17px] font-bold text-primary">
            Recommended
          </Text>
          <TouchableOpacity>
            <Text className="text-[13px] font-medium text-primary-light">
              Show all
            </Text>
          </TouchableOpacity>
        </View>
        <View className="flex-row">
          {[
            { name: "White fashion hoodie", price: "$ 29.00" },
            { name: "Cotton T-shirt", price: "$ 30.00" },
          ].map((prod, idx) => (
            <View
              key={prod.name}
              className="w-[120px] mr-[14px] bg-white rounded-[14px] p-[8px] shadow-sm"
            >
              <View className="w-full h-[100px] bg-primary-light rounded-[10px] mb-[8px]" />
              <Text className="text-[13px] font-medium text-primary mb-[2px]">
                {prod.name}
              </Text>
              <Text className="text-[13px] font-bold text-primary">
                {prod.price}
              </Text>
            </View>
          ))}
        </View>
      </View>
      {/* Cards menores (T-Shirts, Dresses) */}
      <View className="flex-row w-full gap-x-[12px] mb-[24px]">
        <View className="flex-1 bg-white rounded-[14px] p-[10px] items-center">
          <View className="w-[60px] h-[60px] bg-primary-light rounded-[10px] mb-[8px]" />
          <Text className="text-[13px] font-medium text-primary mb-[2px]">
            T-Shirts
          </Text>
          <Text className="text-[12px] text-primary-light">
            The Office Life
          </Text>
        </View>
        <View className="flex-1 bg-white rounded-[14px] p-[10px] items-center">
          <View className="w-[60px] h-[60px] bg-primary-light rounded-[10px] mb-[8px]" />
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
    </ScrollView>
  );
}
