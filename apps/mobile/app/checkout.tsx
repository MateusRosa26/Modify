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
import { useAnalyticsUnified } from "../hooks/use-analytics-unified";

export default function CheckoutScreen() {
  const { items, clearCart } = useCart();
  const { trackOrderReview, trackSale } = useAnalyticsUnified();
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

    // Track order review before finalizing
    trackOrderReview({
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        seller_id: item.seller_id
      })),
      total: totalValue,
      address,
      payment
    });

    // Track sale for each item
    items.forEach(item => {
      if (item.seller_id) {
        trackSale(item.id, item.seller_id, item.price * item.quantity);
      }
    });

    clearCart();
    Alert.alert("Pedido realizado com sucesso!");
    router.replace("/home");
  };

  return (
         <ScrollView
       className="flex-1 bg-background"
       contentContainerStyle={{ padding: 16 }}
     >
      <Text className="text-2xl font-bold mb-4 text-text-primary">
        Checkout
      </Text>
      <Text className="text-lg font-bold mb-2 text-text-primary">
        Resumo do Pedido
      </Text>
      <FlatList
        data={items}
        keyExtractor={(item, idx) =>
          item.id + (item.color || "") + (item.size || "") + idx
        }
        renderItem={({ item }) => (
          <View
            className="flex-row items-center mb-3 border-b border-neutral-200 pb-2"
          >
            {item.image && (
              <Image
                source={{ uri: item.image }}
                className="w-12 h-12 rounded-lg mr-2.5"
              />
            )}
            <View className="flex-1">
              <Text className="font-bold text-text-primary">{item.name}</Text>
              {item.color && (
                <Text className="text-text-muted">Cor: {item.color}</Text>
              )}
              {item.size && (
                <Text className="text-text-muted">Tamanho: {item.size}</Text>
              )}
              <Text className="text-brand-500">Qtd: {item.quantity}</Text>
            </View>
            <Text className="font-bold text-brand-500">
              R$ {(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        )}
        scrollEnabled={false}
      />
      <Text className="text-lg font-bold mt-3 text-text-primary">
        Total: R$ {totalValue.toFixed(2)}
      </Text>
      <Text className="text-lg font-bold mt-6 mb-2 text-text-primary">
        Endereço de Entrega
      </Text>
      <TextInput
        placeholder="Digite seu endereço completo"
        value={address}
        onChangeText={setAddress}
        className="border border-neutral-300 rounded-lg p-2.5 mb-4"
      />
      <Text className="text-lg font-bold mb-2 text-text-primary">
        Forma de Pagamento
      </Text>
      <TextInput
        placeholder="Ex: Cartão de crédito, Pix, etc."
        value={payment}
        onChangeText={setPayment}
        className="border border-neutral-300 rounded-lg p-2.5 mb-6"
      />
      <TouchableOpacity
        onPress={handleFinish}
        className="bg-cta p-4 rounded-lg"
      >
        <Text className="text-white font-bold text-base text-center">
          Finalizar Pedido
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
