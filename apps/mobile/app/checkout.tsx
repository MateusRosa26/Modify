import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  ScrollView,
} from "react-native";
import { useCart } from "../hooks/use-cart";
import { useRouter } from "expo-router";

export default function CheckoutScreen() {
  const { items, clearCart } = useCart();
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("");
  const router = useRouter();

  const totalValue = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleFinish = () => {
    if (!address || !payment) {
      Alert.alert("Preencha endereço e forma de pagamento");
      return;
    }
    clearCart();
    Alert.alert("Pedido realizado com sucesso!");
    router.replace("/home");
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#fff" }}
      contentContainerStyle={{ padding: 16 }}
    >
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
        Checkout
      </Text>
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8 }}>
        Resumo do Pedido
      </Text>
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
              marginBottom: 12,
              borderBottomWidth: 1,
              borderColor: "#eee",
              paddingBottom: 8,
            }}
          >
            {item.image && (
              <Image
                source={{ uri: item.image }}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 8,
                  marginRight: 10,
                }}
              />
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: "bold" }}>{item.name}</Text>
              {item.color && (
                <Text style={{ color: "#555" }}>Cor: {item.color}</Text>
              )}
              {item.size && (
                <Text style={{ color: "#555" }}>Tamanho: {item.size}</Text>
              )}
              <Text style={{ color: "#7A8450" }}>Qtd: {item.quantity}</Text>
            </View>
            <Text style={{ fontWeight: "bold", color: "#7A8450" }}>
              R$ {(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        )}
        scrollEnabled={false}
      />
      <Text style={{ fontSize: 18, fontWeight: "bold", marginTop: 12 }}>
        Total: R$ {totalValue.toFixed(2)}
      </Text>
      <Text
        style={{
          fontSize: 18,
          fontWeight: "bold",
          marginTop: 24,
          marginBottom: 8,
        }}
      >
        Endereço de Entrega
      </Text>
      <TextInput
        placeholder="Digite seu endereço completo"
        value={address}
        onChangeText={setAddress}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 10,
          marginBottom: 16,
        }}
      />
      <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 8 }}>
        Forma de Pagamento
      </Text>
      <TextInput
        placeholder="Ex: Cartão de crédito, Pix, etc."
        value={payment}
        onChangeText={setPayment}
        style={{
          borderWidth: 1,
          borderColor: "#ccc",
          borderRadius: 8,
          padding: 10,
          marginBottom: 24,
        }}
      />
      <TouchableOpacity
        onPress={handleFinish}
        style={{ backgroundColor: "#7A8450", padding: 16, borderRadius: 8 }}
      >
        <Text
          style={{
            color: "#fff",
            fontWeight: "bold",
            fontSize: 16,
            textAlign: "center",
          }}
        >
          Finalizar Pedido
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
