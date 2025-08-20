import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert
} from "react-native";
import { useCart } from "../hooks/use-cart";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSearch } from "../hooks/use-search";
import { ProductModal } from "../components/ProductModal";
import { CartItemCard } from "../components/CartItemCard";
import { Product } from "../mock/types/seller";

export default function CartScreen() {
  const { items, removeItem, clearCart, increaseQuantity, decreaseQuantity } = useCart();
  const router = useRouter();
  const { allProducts } = useSearch();

  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  // Função para encontrar o produto completo baseado no ID do item do carrinho
  const findProductById = (productId: string): Product | null => {
    return allProducts.find(product => product.id === productId) || null;
  };

  // Função para lidar com o clique no item do carrinho
  const handleItemPress = (productId: string) => {
    const product = findProductById(productId);
    if (product) {
      setSelectedProduct(product);
      setModalVisible(true);
    }
  };

  const handleCheckout = () => {
    Alert.alert(
      "Finalizar Compra",
      `Total: R$ ${total.toFixed(2)}\n\nDeseja prosseguir para o checkout?`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Continuar", onPress: () => router.push("/checkout") }
      ]
    );
  };

  if (items.length === 0) {
    return (
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-white px-4 py-6 border-b border-gray-200">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#374151" />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-gray-900">Carrinho</Text>
            <View style={{ width: 24 }} />
          </View>
        </View>

        {/* Empty State */}
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center">
            {/* Icon */}
            <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-6">
              <Ionicons name="bag-outline" size={48} color="#9CA3AF" />
            </View>

            {/* Title */}
            <Text className="text-2xl font-bold text-gray-900 mb-3 text-center">
              Seu carrinho está vazio
            </Text>

            {/* Description */}
            <Text className="text-gray-600 text-center mb-8 leading-6">
              Adicione produtos ao seu carrinho para começar suas compras
            </Text>

            {/* CTA Button */}
            <TouchableOpacity
              className="bg-primary px-8 py-4 rounded-full"
              onPress={() => router.push("/")}
            >
              <Text className="text-white font-semibold text-lg">
                Começar a Comprar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-6 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900">Carrinho</Text>
          <TouchableOpacity onPress={clearCart}>
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
        <Text className="text-gray-600 mt-1">
          {itemCount} {itemCount === 1 ? 'item' : 'itens'} no carrinho
        </Text>
      </View>

            {/* Cart Items */}
      <FlatList
        data={items}
        keyExtractor={(item, idx) => item.id + (item.color || "") + (item.size || "") + idx}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CartItemCard
            item={item}
            onIncrease={increaseQuantity}
            onDecrease={decreaseQuantity}
            onRemove={removeItem}
            onPress={() => handleItemPress(item.id)}
          />
        )}
      />

      {/* Bottom Summary */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-lg font-semibold text-gray-900">
            Total ({itemCount} {itemCount === 1 ? 'item' : 'itens'})
          </Text>
          <Text className="text-2xl font-bold text-primary">
            R$ {total.toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          className="bg-primary py-4 rounded-xl items-center"
          onPress={handleCheckout}
        >
          <Text className="text-white font-semibold text-lg">
            Finalizar Compra
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]}
        recommendedProducts={allProducts.filter(p => p.id !== selectedProduct?.id).slice(0, 5)}
        onClose={() => {
          setModalVisible(false);
          setSelectedProduct(null);
        }}
        onBuy={(product, options) => {
          console.log('Produto comprado:', product, options);
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />
    </View>
  );
}
