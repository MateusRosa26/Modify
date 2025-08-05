import React from "react";
import { View, Text, FlatList, TouchableOpacity, Image } from "react-native";
import { useCart } from "../hooks/use-cart";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSearch } from "../hooks/use-search";
import { ProductModal } from "../components/ProductModal";
import { Product } from "../mock/types/seller";

export default function CartScreen() {
  const { items, removeItem, clearCart, increaseQuantity, decreaseQuantity } =
    useCart();
  const router = useRouter();
  const { allProducts } = useSearch();

  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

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

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
        Carrinho
      </Text>
      {items.length === 0 ? (
        <Text>Seu carrinho está vazio.</Text>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item, idx) =>
              item.id + (item.color || "") + (item.size || "") + idx
            }
            renderItem={({ item }) => (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 16,
                  borderBottomWidth: 1,
                  borderColor: "#eee",
                  paddingBottom: 8,
                }}
              >
                {/* Área clicável do produto */}
                <TouchableOpacity
                  onPress={() => handleItemPress(item.id)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    flex: 1,
                  }}
                  activeOpacity={0.7}
                >
                  {item.image && (
                    <Image
                      source={{ uri: item.image }}
                      style={{
                        width: 60,
                        height: 60,
                        borderRadius: 8,
                        marginRight: 12,
                      }}
                    />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                      {item.name}
                    </Text>
                    {item.color && (
                      <Text style={{ color: "#555" }}>Cor: {item.color}</Text>
                    )}
                    {item.size && (
                      <Text style={{ color: "#555" }}>Tamanho: {item.size}</Text>
                    )}
                    <Text style={{ color: "#7A8450", fontWeight: "bold" }}>
                      R$ {item.price.toFixed(2)}
                    </Text>
                    <Text style={{ color: "#888", fontSize: 12, marginTop: 2 }}>
                      Toque para ver detalhes
                    </Text>
                  </View>
                </TouchableOpacity>
                
                {/* Controles de quantidade */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginRight: 12,
                  }}
                >
                  <TouchableOpacity
                    onPress={() =>
                      decreaseQuantity(item.id, item.color, item.size)
                    }
                    style={{ paddingHorizontal: 8 }}
                  >
                    <Text
                      style={{
                        fontSize: 18,
                        color: "#7A8450",
                        fontWeight: "bold",
                      }}
                    >
                      -
                    </Text>
                  </TouchableOpacity>
                  <Text style={{ marginHorizontal: 8, fontWeight: "bold" }}>
                    {item.quantity}
                  </Text>
                  <TouchableOpacity
                    onPress={() =>
                      increaseQuantity(item.id, item.color, item.size)
                    }
                    style={{ paddingHorizontal: 8 }}
                  >
                    <Text
                      style={{
                        fontSize: 18,
                        color: "#7A8450",
                        fontWeight: "bold",
                      }}
                    >
                      +
                    </Text>
                  </TouchableOpacity>
                </View>
                
                {/* Botão remover */}
                <TouchableOpacity
                  onPress={() => removeItem(item.id, item.color, item.size)}
                >
                  <Ionicons name="trash-outline" size={22} color="red" />
                </TouchableOpacity>
              </View>
            )}
          />
          <Text style={{ fontSize: 18, fontWeight: "bold", marginTop: 16 }}>
            Total: R$ {total.toFixed(2)}
          </Text>
          <TouchableOpacity
            onPress={() => router.push("./checkout")}
            style={{
              marginTop: 16,
              backgroundColor: "#7A8450",
              padding: 14,
              borderRadius: 8,
            }}
          >
            <Text
              style={{
                textAlign: "center",
                color: "#fff",
                fontWeight: "bold",
                fontSize: 16,
              }}
            >
              Finalizar Compra
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={clearCart}
            style={{
              marginTop: 12,
              backgroundColor: "#eee",
              padding: 12,
              borderRadius: 8,
            }}
          >
            <Text style={{ textAlign: "center", color: "#333" }}>
              Limpar Carrinho
            </Text>
          </TouchableOpacity>
        </>
      )}
      
      {/* Modal de detalhes do produto */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]} // Podemos buscar reviews específicas se necessário
        recommendedProducts={allProducts.filter(p => p.id !== selectedProduct?.id).slice(0, 5)}
        onClose={() => {
          setModalVisible(false);
          setSelectedProduct(null);
        }}
        onBuy={(product, options) => {
          // Integrar com o carrinho se necessário
          console.log('Produto comprado:', product, options);
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />
    </View>
  );
}
