import React from "react";
import { View, Text, FlatList, TouchableOpacity, Image } from "react-native";
import { useCart } from "../hooks/use-cart";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function CartScreen() {
  const { items, removeItem, clearCart, increaseQuantity, decreaseQuantity } =
    useCart();
  const router = useRouter();

  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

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
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginTop: 4,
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
                </View>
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
    </View>
  );
}
