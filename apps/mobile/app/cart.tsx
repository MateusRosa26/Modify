import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
  Alert,
  useWindowDimensions,
} from "react-native";
import { useCart } from "../hooks/use-cart";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSearch } from "../hooks/use-search";
import { ProductModal } from "../components/ProductModal";
import { CartItemCard } from "../components/CartItemCard";
import { CartItemDetails } from "../components/CartItemDetails";
import { Product } from "../mock/types/seller";
import { SafeLayout } from "../components/SafeLayout";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function CartScreen() {
  const { items, removeItem, clearCart, updateQuantity } = useCart();
  const router = useRouter();
  const { allProducts } = useSearch();
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  
  // Calcular padding bottom responsivo
  // Usa aproximadamente 2% da altura da tela, com mínimo de 16px e máximo de 24px
  const bottomPadding = Math.max(16, Math.min(24, screenHeight * 0.02)) + insets.bottom;

  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);
  
  // Estados para o modal de detalhes do item do carrinho
  const [selectedCartItem, setSelectedCartItem] = React.useState<any>(null);
  const [cartItemDetailsVisible, setCartItemDetailsVisible] = React.useState(false);

  // Estado para o modal de checkout
  const [checkoutModalVisible, setCheckoutModalVisible] = React.useState(false);

  // Sincronizar selectedCartItem quando items mudar e modal estiver aberto
  React.useEffect(() => {
    if (cartItemDetailsVisible && selectedCartItem?.id) {
      const updatedItem = items.find(i => i.id === selectedCartItem.id);
      if (updatedItem && updatedItem.quantity !== selectedCartItem.quantity) {
        setSelectedCartItem(updatedItem);
      }
    }
  }, [items, cartItemDetailsVisible]);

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

  // Função para lidar com o clique no item do carrinho para ver detalhes
  const handleCartItemPress = (item: any) => {
    setSelectedCartItem(item);
    setCartItemDetailsVisible(true);
  };

  // Função para atualizar quantidade do item
  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    const item = items.find(i => i.id === itemId);
    // Garantir que a quantidade mínima é 1
    if (item && newQuantity >= 1) {
      updateQuantity(itemId, newQuantity, item.size, item.color);
    }
  };

  const handleCheckout = () => {
    setCheckoutModalVisible(true);
  };

  const handleConfirmCheckout = () => {
    setCheckoutModalVisible(false);
    router.push("/checkout");
  };

  const handleCancelCheckout = () => {
    setCheckoutModalVisible(false);
  };

  if (items.length === 0) {
    return (
      <SafeLayout className="flex-1 bg-background-subtle">
        {/* Header */}
        <View className="bg-cardBg-primary px-4 py-2 border-b border-neutral-200">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-icon-primary">
                <Ionicons name="arrow-back" size={24} color="currentColor" />
              </Text>
            </TouchableOpacity>
            <Text className="text-xl font-bold text-text-primary">Carrinho</Text>
            <View style={{ width: 24 }} />
          </View>
        </View>

        {/* Empty State */}
        <View className="flex-1 items-center justify-center px-8">
          <View className="items-center">
            {/* Icon */}
            <View className="w-24 h-24 bg-neutral-100 rounded-full items-center justify-center mb-6">
              <Text className="text-icon-neutral">
                <Ionicons name="bag-outline" size={48} color="currentColor" />
              </Text>
            </View>

            {/* Title */}
            <Text className="text-2xl font-bold text-text-primary mb-3 text-center">
              Seu carrinho está vazio
            </Text>

            {/* Description */}
            <Text className="text-text-muted text-center mb-8 leading-6">
              Adicione produtos ao seu carrinho para começar suas compras
            </Text>

            {/* CTA Button */}
            <TouchableOpacity
              className="bg-cta px-8 py-4 rounded-full"
              onPress={() => router.push("/home")}
            >
              <Text className="text-white font-semibold text-lg">
                Começar a Comprar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background-subtle">
      {/* Header */}
      <View className="bg-cardBg-primary px-4 py-2 border-b border-neutral-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-icon-primary">
              <Ionicons name="arrow-back" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
          <Text className="text-xl font-bold text-text-primary">Carrinho</Text>
          <TouchableOpacity onPress={clearCart}>
            <Text className="text-error-500">
              <Ionicons name="trash-outline" size={20} color="currentColor" />
            </Text>
          </TouchableOpacity>
        </View>
        <Text className="text-text-muted mt-1">
          {itemCount} {itemCount === 1 ? 'item' : 'itens'} no carrinho
        </Text>
      </View>

            {/* Cart Items */}
      <FlatList
        data={items}
        keyExtractor={(item, idx) => item.id + (item.color || "") + (item.size || "") + idx}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CartItemCard
            item={item}
            onIncrease={(id, color, size) => updateQuantity(id, item.quantity + 1, size, color)}
            onDecrease={(id, color, size) => updateQuantity(id, item.quantity - 1, size, color)}
            onRemove={removeItem}
            onPress={() => handleCartItemPress(item)}
          />
        )}
      />

      {/* Bottom Summary */}
      <View 
        className="absolute left-0 right-0 bg-cardBg-primary border-t border-neutral-200 p-4"
        style={{ 
          bottom: 0,
          paddingBottom: bottomPadding,
        }}
      >
        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-lg font-semibold text-text-primary">
            Total ({itemCount} {itemCount === 1 ? 'item' : 'itens'})
          </Text>
          <Text className="text-2xl font-bold text-text-primary">
            R$ {total.toFixed(2)}
          </Text>
        </View>

        <TouchableOpacity
          className="bg-cta py-4 rounded-xl items-center"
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
        onClose={() => {
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />

      {/* Checkout Confirmation Modal */}
      <Modal
        visible={checkoutModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelCheckout}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-6">
          {/* Modal Card */}
          <View className="bg-white rounded-3xl shadow-2xl w-full max-w-sm">
            {/* Header */}
            <View className="px-6 pt-6 pb-4">
              <Text className="text-2xl font-bold text-text-primary text-center">
                Finalizar Compra
              </Text>
            </View>

            {/* Content */}
            <View className="px-6 pb-6">
              {/* Order Summary */}
              <View className="bg-background-surface p-4 rounded-2xl mb-6">
                <Text className="text-lg font-semibold text-text-primary mb-3">
                  Resumo do Pedido
                </Text>
                                 <View className="flex-row justify-between items-center">
                   <Text className="text-text-secondary">
                     Total ({itemCount} {itemCount === 1 ? 'item' : 'itens'})
                   </Text>
                   <Text className="text-2xl font-bold text-text-primary">
                     R$ {total.toFixed(2)}
                   </Text>
                 </View>
              </View>

              {/* Confirmation Question */}
              <Text className="text-lg text-text-primary text-center mb-6">
                Deseja prosseguir para o checkout?
              </Text>

              {/* Action Buttons */}
              <View className="space-y-6">
                                 <TouchableOpacity
                   onPress={handleConfirmCheckout}
                   className="bg-brand-400 py-4 rounded-2xl shadow-lg mb-4"
                   style={{
                     shadowColor: '#000',
                     shadowOffset: { width: 0, height: 4 },
                     shadowOpacity: 0.15,
                     shadowRadius: 8,
                     elevation: 8,
                   }}
                 >
                  <Text className="text-cta-contrast text-center font-bold text-lg">
                    Prosseguir para Checkout
                  </Text>
                </TouchableOpacity>

                                 <TouchableOpacity
                   onPress={handleCancelCheckout}
                   className="bg-neutral-100 py-4 rounded-2xl border-2 border-neutral-200"
                 >
                  <Text className="text-text-primary text-center font-semibold text-lg">
                    Continuar Comprando
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Cart Item Details Modal */}
      <CartItemDetails
        visible={cartItemDetailsVisible}
        item={selectedCartItem}
        onClose={() => {
          setCartItemDetailsVisible(false);
          setSelectedCartItem(null);
        }}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={removeItem}
      />
    </SafeLayout>
  );
}
