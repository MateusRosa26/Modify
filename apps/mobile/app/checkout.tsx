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
  ActivityIndicator,
} from "react-native";
import { SafeLayout } from "../components/SafeLayout";
import { useCart } from "../hooks/use-cart";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAnalyticsUnified } from "../hooks/use-analytics-unified";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "../hooks/use-auth-supabase";
import { useMPCheckout } from "@/hooks/mercado-pago/use-mp-checkout";
import { useCheckout } from "@/hooks/checkout/use-checkout";
import { openBrowserAsync } from "expo-web-browser";

export default function CheckoutScreen() {
  const { items } = useCart();
  const { createPreference } = useMPCheckout();
  const { handleCheckout, isProcessing } = useCheckout();
  const { user } = useAuthSupabase();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    cpf: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    cardNumber: "",
    cardName: "",
    cardExpiry: "",
    cardCvv: "",
  });
  
  const router = useRouter();

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shipping = 15.90;
  const total = subtotal + shipping;

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const match = cleaned.match(/(\d{1,4})(\d{1,4})?(\d{1,4})?(\d{1,4})?/);
    if (match) {
      const parts = [match[1], match[2], match[3], match[4]].filter(Boolean);
      return parts.join(' ');
    }
    return cleaned;
  };

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
  };

  const handleFinish = async () => {
    // if (!formData.fullName || !formData.email || !formData.address || !formData.city) {
    //   Alert.alert("Campos obrigatórios", "Preencha todos os campos obrigatórios");
    //   return;
    // }

    try {
      const { data: firstProduct, error: firstProductError } = await supabase
      .from('products')
      .select('seller_id')
      .eq('id', items[0].productId)
      .single();

      if (firstProductError) {
        console.error("❌ Erro ao buscar produto:", firstProductError);
        return;
      }
      const sellerId = firstProduct?.seller_id;
      console.log('sellerId:', sellerId)
      console.log('items:', items)

      const result = await handleCheckout({
        cartItems: items.map(item => ({
          ...item,
          sellerId: sellerId,
        })),
        userId: user?.id || '',
        paymentData: {
          provider: 'mercado_pago',
          amount: total,
        }
      });

      console.log('Checkout result:', result);

      if (!result.success) {
        console.error('❌ Checkout failed:', result.error);
        
        // Tratamento específico para itens indisponíveis
        if (result.unavailableItems && result.unavailableItems.length > 0) {
          const unavailableItemsText = result.unavailableItems.map(item => 
            `• ${item.productId}: ${item.reason}`
          ).join('\n');
          
          Alert.alert(
            "Itens Indisponíveis", 
            `Os seguintes itens não estão mais disponíveis:\n\n${unavailableItemsText}\n\nPor favor, remova os itens indisponíveis e tente novamente.`
          );
        } else {
          Alert.alert("Erro no Checkout", result.error || "Erro ao processar pedido. Tente novamente.");
        }
        return
      }

      console.info('✅ Checkout no banco successful, orderId:', result.orderId);
      console.info('Seguindo para o Checkout PRO do Mercado Pago...')

      const mpResult = await createPreference(result.orderId, items.map(item => ({
        id: item.productId,
        title: item.name,
        quantity: item.quantity,
        unit_price: item.price,
      })));

      if (!mpResult.success) {
        console.error('❌ Create preference failed:', mpResult.data);
        Alert.alert("Erro", "Não foi possível criar a preferência de pagamento. Tente novamente.");
        return;
      }

      console.log('✅ Preference created successfully:', mpResult.data);
      
      // Extrair URL do checkout da resposta
      const checkoutUrl = mpResult.data?.init_point || mpResult.data?.checkout_url;
      
      if (!checkoutUrl) {
        console.error('❌ No checkout URL found in response:', mpResult.data);
        Alert.alert("Erro", "URL de checkout não encontrada na resposta do Mercado Pago.");
        return;
      }

      console.log('🌐 Opening browser with URL:', checkoutUrl);
      
      // Abrir o checkout do Mercado Pago usando expo-web-browser
      try {
        const result = await openBrowserAsync(checkoutUrl, {
          // Configurações para melhor UX
          presentationStyle: 'pageSheet' as any,
          controlsColor: '#FFA368',
          showTitle: true,
          enableBarCollapsing: false,
        });

        console.log('🔒 Browser closed with result:', result);
        
        // Verificar o tipo de resultado
        if (result.type === 'dismiss') {
          // Usuário fechou o browser manualmente
          Alert.alert(
            "Checkout Cancelado",
            "O checkout foi cancelado. Se você já realizou o pagamento, verifique seu e-mail para confirmação.",
            [{ text: "OK" }]
          );
        } else if (result.type === 'cancel') {
          // Usuário cancelou o processo
          Alert.alert(
            "Checkout Cancelado",
            "O processo de pagamento foi cancelado.",
            [{ text: "OK" }]
          );
        }
        
      } catch (error) {
        console.error('❌ Erro ao abrir browser:', error);
        Alert.alert(
          "Erro",
          "Não foi possível abrir o checkout. Verifique sua conexão com a internet e tente novamente.",
          [{ text: "OK" }]
        );
      }

    } catch (error) {
      console.error("❌ Erro no checkout:", error);
      Alert.alert("Erro", "Erro ao processar pedido. Tente novamente.");
    }
  };

  return (
    <SafeLayout>
      <ScrollView className="flex-1 bg-background-DEFAULT">
        {/* Header */}
        <View className="bg-background-surface px-6 py-6 border-b border-neutral-200">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mb-4"
          >
            <Ionicons name="arrow-back" size={24} color="#171717" />
          </TouchableOpacity>
          
          <Text className="text-3xl font-bold text-text-primary">
            Checkout
          </Text>
          <Text className="text-text-secondary mt-2">
            Finalize sua compra de forma segura
          </Text>
        </View>

        {/* Order Summary Card */}
        <View className="mx-6 mt-6 bg-background-surface rounded-2xl shadow-sm border border-neutral-200">
          <View className="p-6">
            <Text className="text-xl font-bold text-text-primary mb-4">
              Resumo do Pedido
            </Text>
            
            {/* Items List */}
            <View className="space-y-4 mb-6">
              {items.map((item, idx) => (
                <View
                  key={item.id + (item.color || "") + (item.size || "") + idx}
                  className="flex-row items-center"
                >
                  {item.image && (
                    <Image
                      source={{ uri: item.image }}
                      className="w-16 h-16 rounded-xl mr-4"
                    />
                  )}
                  <View className="flex-1">
                    <Text className="font-semibold text-text-primary text-base mb-1">
                      {item.name}
                    </Text>
                    {item.color && (
                      <Text className="text-text-secondary text-sm mb-1">
                        Cor: {item.color}
                      </Text>
                    )}
                    {item.size && (
                      <Text className="text-text-secondary text-sm mb-1">
                        Tamanho: {item.size}
                      </Text>
                    )}
                    <Text className="text-brand-400 font-medium">
                      Qtd: {item.quantity}
                    </Text>
                  </View>
                  <Text className="font-bold text-brand-400 text-lg">
                    R$ {(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>

            {/* Price Breakdown */}
            <View className="border-t border-neutral-200 pt-4 space-y-2">
              <View className="flex-row justify-between">
                <Text className="text-text-secondary">Subtotal:</Text>
                <Text className="text-text-primary">R$ {subtotal.toFixed(2)}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-text-secondary">Frete:</Text>
                <Text className="text-text-primary">R$ {shipping.toFixed(2)}</Text>
              </View>
              <View className="flex-row justify-between pt-2 border-t border-neutral-200">
                <Text className="text-xl font-bold text-text-primary">Total:</Text>
                <Text className="text-2xl font-bold text-brand-400">R$ {total.toFixed(2)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Personal Information */}
        <View className="mx-6 mt-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Informações Pessoais
          </Text>
          
          <View className="space-y-4">
            <TextInput
              placeholder="Nome completo"
              value={formData.fullName}
              onChangeText={(text) => handleInputChange('fullName', text)}
              className="bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
              placeholderTextColor="#737373"
            />
            
            <TextInput
              placeholder="E-mail"
              value={formData.email}
              onChangeText={(text) => handleInputChange('email', text)}
              className="bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
              placeholderTextColor="#737373"
              keyboardType="email-address"
            />
            
            <TextInput
              placeholder="Telefone"
              value={formData.phone}
              onChangeText={(text) => handleInputChange('phone', text)}
              className="bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
              placeholderTextColor="#737373"
              keyboardType="phone-pad"
            />
            
            <TextInput
              placeholder="CPF"
              value={formData.cpf}
              onChangeText={(text) => handleInputChange('cpf', text)}
              className="bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
              placeholderTextColor="#737373"
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Delivery Address */}
        <View className="mx-6 mt-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Endereço de Entrega
          </Text>
          
          <View className="space-y-4">
            <TextInput
              placeholder="Endereço completo"
              value={formData.address}
              onChangeText={(text) => handleInputChange('address', text)}
              className="bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
              placeholderTextColor="#737373"
              multiline
            />
            
            <View className="flex-row space-x-3">
              <TextInput
                placeholder="Cidade"
                value={formData.city}
                onChangeText={(text) => handleInputChange('city', text)}
                className="flex-1 bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
                placeholderTextColor="#737373"
              />
              
              <TextInput
                placeholder="Estado"
                value={formData.state}
                onChangeText={(text) => handleInputChange('state', text)}
                className="flex-1 bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
                placeholderTextColor="#737373"
              />
            </View>
            
            <TextInput
              placeholder="CEP"
              value={formData.zipCode}
              onChangeText={(text) => handleInputChange('zipCode', text)}
              className="bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
              placeholderTextColor="#737373"
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Payment Method */}
        {/* <View className="mx-6 mt-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Forma de Pagamento
          </Text>
          
          <View className="space-y-3">
            <TouchableOpacity
              onPress={() => setSelectedPaymentMethod('credit')}
              className={`p-4 rounded-xl border-2 ${
                selectedPaymentMethod === 'credit' 
                  ? 'border-brand-400 bg-brand-50' 
                  : 'border-neutral-200 bg-background-surface'
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons 
                  name="card-outline" 
                  size={20} 
                  color={selectedPaymentMethod === 'credit' ? '#FFA368' : '#737373'} 
                />
                <Text className={`ml-3 flex-1 font-medium ${
                  selectedPaymentMethod === 'credit' ? 'text-brand-400' : 'text-text-primary'
                }`}>
                  Cartão de Crédito
                </Text>
                {selectedPaymentMethod === 'credit' && (
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                )}
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => setSelectedPaymentMethod('pix')}
              className={`p-4 rounded-xl border-2 ${
                selectedPaymentMethod === 'pix' 
                  ? 'border-brand-400 bg-brand-50' 
                  : 'border-neutral-200 bg-background-surface'
              }`}
            >
              <View className="flex-row items-center">
                <Ionicons 
                  name="qr-code-outline" 
                  size={20} 
                  color={selectedPaymentMethod === 'pix' ? '#FFA368' : '#737373'} 
                />
                <Text className={`ml-3 flex-1 font-medium ${
                  selectedPaymentMethod === 'pix' ? 'text-brand-400' : 'text-text-primary'
                }`}>
                  PIX
                </Text>
                {selectedPaymentMethod === 'pix' && (
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                )}
              </View>
            </TouchableOpacity>
          </View>

          {selectedPaymentMethod === 'credit' && (
            <View className="mt-4 space-y-4">
              <TextInput
                placeholder="Número do cartão"
                value={formData.cardNumber}
                onChangeText={(text) => handleInputChange('cardNumber', formatCardNumber(text))}
                className="bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
                placeholderTextColor="#737373"
                keyboardType="numeric"
                maxLength={19}
              />
              
              <TextInput
                placeholder="Nome no cartão"
                value={formData.cardName}
                onChangeText={(text) => handleInputChange('cardName', text)}
                className="bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
                placeholderTextColor="#737373"
              />
              
              <View className="flex-row space-x-3">
                <TextInput
                  placeholder="MM/AA"
                  value={formData.cardExpiry}
                  onChangeText={(text) => handleInputChange('cardExpiry', formatExpiryDate(text))}
                  className="flex-1 bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
                  placeholderTextColor="#737373"
                  keyboardType="numeric"
                  maxLength={5}
                />
                
                <TextInput
                  placeholder="CVV"
                  value={formData.cardCvv}
                  onChangeText={(text) => handleInputChange('cardCvv', text)}
                  className="flex-1 bg-background-surface p-4 rounded-xl border border-neutral-200 text-text-primary"
                  placeholderTextColor="#737373"
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>
            </View>
          )}
        </View> */}

        {/* Finalize Button */}
        <View className="mx-6 mt-8 mb-8">
          <TouchableOpacity
            onPress={handleFinish}
            disabled={isProcessing}
            className={`py-5 rounded-2xl shadow-lg ${
              isProcessing 
                ? 'bg-gray-400' 
                : 'bg-brand-400'
            }`}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <Text className="text-cta-contrast text-center font-bold text-xl">
              {isProcessing 
                ? 'Processando...' 
                : `Finalizar Pedido - R$ ${total.toFixed(2)}`
              }
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeLayout>
  );
}
