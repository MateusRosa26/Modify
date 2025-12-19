import React, { useState, useEffect } from "react";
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
  Modal,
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
import { useAddresses, Address, CreateAddressData } from "../hooks/use-addresses-supabase";
import { applyCEPMask, validateCEP } from "../utils/address-validation";
import { formatPhone } from "../utils/validation";
import { CouponInput } from "../components/CouponInput";
import useMelhorEnvio from "@/hooks/melhor-envio/use-melhor-envio";

export default function CheckoutScreen() {
  const { items } = useCart();
  const { createPreference } = useMPCheckout();
  const { getShippingQuotes } = useMelhorEnvio();
  const { handleCheckout, isProcessing } = useCheckout();
  const { user } = useAuthSupabase();
  const { addresses, isLoading: isLoadingAddresses, createAddress: createAddressMutation, isCreating: isCreatingAddress, refetch: refetchAddresses } = useAddresses();
  const router = useRouter();
  
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [useSavedAddress, setUseSavedAddress] = useState(true);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddressData, setNewAddressData] = useState<Partial<CreateAddressData>>({
    label: '',
    street_address: '',
    address_line_2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'Brasil',
    address_type: 'SHIPPING',
    is_default: false,
  });
  const [isLoadingCEP, setIsLoadingCEP] = useState(false);
  
  // Estados para cálculo de frete
  const [shippingOptions, setShippingOptions] = useState<Array<{
    id: string;
    name: string;
    price: number;
    deliveryTime: string;
    company: string;
  }>>([]);
  const [selectedShipping, setSelectedShipping] = useState<string | null>(null);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);
  
  // Estados para cupom de desconto
  const [couponData, setCouponData] = useState<any>(null);
  const [sellerId, setSellerId] = useState<string | null>(null);
  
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
  
  // Buscar sellerId do primeiro produto
  useEffect(() => {
    const fetchSellerId = async () => {
      if (items && items.length > 0) {
        try {
          const { data: firstProduct } = await supabase
            .from('products')
            .select('seller_id')
            .eq('id', items[0].productId)
            .single();
          
          if (firstProduct?.seller_id) {
            setSellerId(firstProduct.seller_id);
          }
        } catch (error) {
          console.error('Erro ao buscar seller_id:', error);
        }
      }
    };
    
    fetchSellerId();
  }, [items]);
  
  // Preencher automaticamente com endereço padrão ao carregar
  useEffect(() => {
    if (addresses && addresses.length > 0 && !selectedAddressId) {
      const defaultAddress = addresses.find(addr => addr.is_default) || addresses[0];
      if (defaultAddress) {
        handleSelectAddress(defaultAddress);
      }
    }
  }, [addresses]);
  
  // Buscar CEP via ViaCEP
  const fetchCEP = async (cep: string) => {
    const cleanedCEP = cep.replace(/\D/g, '');
    if (cleanedCEP.length === 8) {
      setIsLoadingCEP(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanedCEP}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
          setNewAddressData(prev => ({
            ...prev,
            street_address: data.logradouro || prev.street_address || '',
            city: data.localidade || prev.city || '',
            state: data.uf || prev.state || '',
            postal_code: applyCEPMask(cep),
          }));
        }
      } catch (error) {
        console.log('Erro ao buscar CEP:', error);
      } finally {
        setIsLoadingCEP(false);
      }
    }
  };
  
  const handleSelectAddress = (address: Address) => {
    setSelectedAddressId(address.id);
    setUseSavedAddress(true);
    setShowNewAddressForm(false);
    
    // Preencher formulário com dados do endereço selecionado
    setFormData(prev => ({
      ...prev,
      address: address.street_address + (address.address_line_2 ? `, ${address.address_line_2}` : ''),
      city: address.city,
      state: address.state,
      zipCode: address.postal_code,
    }));
  };
  
  const handleUseNewAddress = () => {
    setUseSavedAddress(false);
    setShowNewAddressForm(true);
    setSelectedAddressId(null);
    // Limpar campos de endereço
    setFormData(prev => ({
      ...prev,
      address: '',
      city: '',
      state: '',
      zipCode: '',
    }));
  };
  
  const handleSaveNewAddress = async () => {
    if (!newAddressData.label || !newAddressData.street_address || !newAddressData.city || !newAddressData.state || !newAddressData.postal_code) {
      Alert.alert("Campos obrigatórios", "Preencha todos os campos do endereço");
      return;
    }
    
    try {
      const addressData: CreateAddressData = {
        label: newAddressData.label!,
        street_address: newAddressData.street_address!,
        address_line_2: newAddressData.address_line_2,
        city: newAddressData.city!,
        state: newAddressData.state!,
        postal_code: newAddressData.postal_code!,
        country: newAddressData.country || 'Brasil',
        address_type: newAddressData.address_type || 'SHIPPING',
        is_default: false,
      };
      
      // Criar endereço diretamente via Supabase para ter controle do retorno
      if (!user?.id) {
        Alert.alert("Erro", "Usuário não autenticado");
        return;
      }
      
      const { data: savedAddress, error } = await supabase
        .from("addresses")
        .insert({
          user_id: user.id,
          address_type: addressData.address_type || "SHIPPING",
          label: addressData.label,
          street_address: addressData.street_address,
          address_line_2: addressData.address_line_2 || null,
          city: addressData.city,
          state: addressData.state,
          postal_code: addressData.postal_code,
          country: addressData.country || "Brasil",
          is_default: false,
          is_active: true,
        })
        .select()
        .single();
      
      if (error) {
        console.error('Erro ao salvar endereço:', error);
        Alert.alert("Erro", "Não foi possível salvar o endereço. Tente novamente.");
        return;
      }
      
      // Atualizar a lista de endereços usando o hook
      createAddressMutation(addressData);
      
      // Aguardar um pouco para a lista atualizar
      setTimeout(async () => {
        await refetchAddresses();
        
        // Selecionar o endereço recém-criado
        if (savedAddress) {
          handleSelectAddress(savedAddress);
          setShowNewAddressForm(false);
          // Limpar formulário
          setNewAddressData({
            label: '',
            street_address: '',
            address_line_2: '',
            city: '',
            state: '',
            postal_code: '',
            country: 'Brasil',
            address_type: 'SHIPPING',
            is_default: false,
          });
        }
      }, 500);
    } catch (error) {
      console.error('Erro ao salvar endereço:', error);
      Alert.alert("Erro", "Não foi possível salvar o endereço. Tente novamente.");
    }
  };

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  
  // Calcular desconto do cupom
  const couponDiscount = couponData?.calculation?.discountAmount || 0;
  
  // Calcular frete selecionado
  const selectedShippingOption = shippingOptions.find(opt => opt.id === selectedShipping);
  const shipping = selectedShippingOption ? selectedShippingOption.price : 0;
  
  // Total final com desconto de cupom
  const total = subtotal - couponDiscount + shipping;
  
  // Função para calcular frete (placeholder - será integrado com Melhor Envio)
  const calculateShipping = async () => {
    const cep = formData.zipCode.replace(/\D/g, '');
    
    if (cep.length !== 8) {
      Alert.alert("CEP inválido", "Por favor, informe um CEP válido para calcular o frete.");
      return;
    }
    
    if (!formData.address || !formData.city || !formData.state) {
      Alert.alert("Endereço incompleto", "Por favor, complete o endereço de entrega antes de calcular o frete.");
      return;
    }
    
    setIsCalculatingShipping(true);
    setShippingError(null);
    
    try {
      const productIds = items.map(item => item.productId);
      const shippingQuotes = await getShippingQuotes(cep, productIds);

      if (!shippingQuotes.success) {
        console.error('❌ Erro ao calcular frete:', shippingQuotes.data);
        Alert.alert("Erro", "Não foi possível calcular o frete. Tente novamente.");
        return;
      }

      // shippingQuotes.data.data contém cheapest e fastest
      const quotesData = shippingQuotes.data?.data || shippingQuotes.data;
      const quotesArray = [];
      
      if (quotesData.cheapest) {
        quotesArray.push(quotesData.cheapest);
      }
      if (quotesData.fastest && quotesData.fastest.id !== quotesData.cheapest?.id) {
        quotesArray.push(quotesData.fastest);
      }

      const shippingOptions = quotesArray.map((quote: any) => ({
        id: String(quote.id),
        name: quote.name,
        price: parseFloat(quote.price) || 0,
        deliveryTime: `${quote.delivery_time} ${quote.delivery_time === 1 ? 'dia útil' : 'dias úteis'}`,
        company: quote.company,
      }));

      // Simulação de opções de frete (será substituído pela integração real)
      // const mockShippingOptions = [
      //   {
      //     id: 'pac',
      //     name: 'PAC',
      //     price: 12.50,
      //     deliveryTime: '10 a 15 dias úteis',
      //     company: 'Correios'
      //   },
      //   {
      //     id: 'sedex',
      //     name: 'SEDEX',
      //     price: 25.90,
      //     deliveryTime: '5 a 7 dias úteis',
      //     company: 'Correios'
      //   },
      //   {
      //     id: 'jadlog',
      //     name: 'Jadlog',
      //     price: 18.00,
      //     deliveryTime: '7 a 10 dias úteis',
      //     company: 'Jadlog'
      //   }
      // ];
      
      setShippingOptions(shippingOptions);
      
      // Selecionar automaticamente a opção mais barata
      if (shippingOptions.length > 0) {
        const cheapest = shippingOptions.reduce((prev, current) => 
          prev.price < current.price ? prev : current
        );
        setSelectedShipping(cheapest.id);
      }
    } catch (error) {
      console.error('Erro ao calcular frete:', error);
      setShippingError('Erro ao calcular frete. Tente novamente.');
      Alert.alert("Erro", "Não foi possível calcular o frete. Tente novamente.");
    } finally {
      setIsCalculatingShipping(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    let processedValue = value;
    
    // Aplicar formatação de telefone
    if (field === 'phone') {
      processedValue = formatPhone(value);
    }
    
    setFormData(prev => ({ ...prev, [field]: processedValue }));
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

      // Validar se frete foi selecionado
      if (!selectedShipping) {
        Alert.alert("Frete não selecionado", "Por favor, calcule e selecione uma opção de frete antes de finalizar o pedido.");
        return;
      }
      
      const result = await handleCheckout({
        cartItems: items.map(item => ({
          ...item,
          sellerId: sellerId,
        })),
        userId: user?.id || '',
        paymentData: {
          provider: 'mercado_pago',
          amount: total, // Total já inclui o shipping e desconto de cupom
        },
        couponCode: couponData?.coupon?.code || undefined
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
              
              {/* Mostrar desconto do cupom se aplicado */}
              {couponDiscount > 0 && (
                <View className="flex-row justify-between">
                  <Text className="text-green-600 font-semibold">Desconto (Cupom):</Text>
                  <Text className="text-green-600 font-semibold">- R$ {couponDiscount.toFixed(2)}</Text>
                </View>
              )}
              
              <View className="flex-row justify-between">
                <Text className="text-text-secondary">Frete:</Text>
                <Text className="text-text-primary">
                  {selectedShippingOption 
                    ? `R$ {shipping.toFixed(2)}` 
                    : 'Não calculado'}
                </Text>
              </View>
              <View className="flex-row justify-between pt-2 border-t border-neutral-200">
                <Text className="text-xl font-bold text-text-primary">Total:</Text>
                <Text className="text-2xl font-bold text-brand-400">R$ {total.toFixed(2)}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Cupom de Desconto */}
        {user && sellerId && (
          <View className="mx-6 mt-6">
            <CouponInput
              userId={user.id}
              cartTotal={subtotal}
              sellerId={sellerId}
              onCouponApplied={(data) => setCouponData(data)}
              onCouponRemoved={() => setCouponData(null)}
              disabled={isProcessing}
            />
          </View>
        )}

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
              maxLength={15}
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
          
          {/* Opção: Usar endereço salvo ou novo */}
          <View className="mb-4">
            <TouchableOpacity
              onPress={() => {
                setUseSavedAddress(true);
                setShowNewAddressForm(false);
              }}
              className="flex-row items-center justify-between bg-background-surface p-4 rounded-xl border border-neutral-200 mb-3"
            >
              <View className="flex-row items-center">
                <Ionicons 
                  name={useSavedAddress ? "radio-button-on" : "radio-button-off"} 
                  size={20} 
                  color={useSavedAddress ? "#FFA368" : "#737373"} 
                />
                <Text className="text-text-primary font-medium ml-2">
                  Usar endereço salvo
                </Text>
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => {
                setUseSavedAddress(false);
                setShowNewAddressForm(true);
                setSelectedAddressId(null);
              }}
              className="flex-row items-center justify-between bg-background-surface p-4 rounded-xl border border-neutral-200"
            >
              <View className="flex-row items-center">
                <Ionicons 
                  name={!useSavedAddress ? "radio-button-on" : "radio-button-off"} 
                  size={20} 
                  color={!useSavedAddress ? "#FFA368" : "#737373"} 
                />
                <Text className="text-text-primary font-medium ml-2">
                  Adicionar novo endereço
                </Text>
              </View>
            </TouchableOpacity>
          </View>
          
          {/* Lista de endereços salvos */}
          {useSavedAddress && !isLoadingAddresses && (
            <View className="mb-4">
              {addresses && addresses.length > 0 ? (
                <FlatList
                  data={addresses}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      onPress={() => handleSelectAddress(item)}
                      className={`p-4 rounded-xl border-2 mb-3 ${
                        selectedAddressId === item.id
                          ? 'border-brand-400 bg-brand-50'
                          : 'border-neutral-200 bg-background-surface'
                      }`}
                    >
                      <View className="flex-row items-start justify-between">
                        <View className="flex-1">
                          <View className="flex-row items-center mb-2">
                            <Text className="text-text-primary font-semibold text-base mr-2">
                              {item.label || 'Endereço'}
                            </Text>
                            {item.is_default && (
                              <View className="bg-success-100 px-2 py-1 rounded-full">
                                <Text className="text-success-700 text-xs font-medium">Padrão</Text>
                              </View>
                            )}
                          </View>
                          <Text className="text-text-secondary text-sm mb-1">
                            {item.street_address}
                            {item.address_line_2 && `, ${item.address_line_2}`}
                          </Text>
                          <Text className="text-text-secondary text-sm">
                            {item.city}, {item.state} - {item.postal_code}
                          </Text>
                        </View>
                        {selectedAddressId === item.id && (
                          <Ionicons name="checkmark-circle" size={24} color="#FFA368" />
                        )}
                      </View>
                    </TouchableOpacity>
                  )}
                  scrollEnabled={false}
                />
              ) : (
                <View className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 mb-4">
                  <Text className="text-text-secondary text-center">
                    Nenhum endereço salvo. Adicione um novo endereço.
                  </Text>
                </View>
              )}
            </View>
          )}
          
          {/* Formulário de novo endereço */}
          {showNewAddressForm && !useSavedAddress && (
            <View className="mb-4 bg-background-surface p-4 rounded-xl border border-neutral-200">
              <Text className="text-lg font-semibold text-text-primary mb-4">
                Novo Endereço
              </Text>
              
              <View className="space-y-4">
                <TextInput
                  placeholder="Nome do endereço (ex: Casa, Trabalho)"
                  value={newAddressData.label}
                  onChangeText={(text) => setNewAddressData(prev => ({ ...prev, label: text }))}
                  className="bg-white p-4 rounded-xl border border-neutral-200 text-text-primary"
                  placeholderTextColor="#737373"
                />
                
                <View className="relative">
                  <TextInput
                    placeholder="CEP"
                    value={newAddressData.postal_code}
                    onChangeText={(text) => {
                      const masked = applyCEPMask(text);
                      setNewAddressData(prev => ({ ...prev, postal_code: masked }));
                      if (masked.replace(/\D/g, '').length === 8) {
                        fetchCEP(masked);
                      }
                    }}
                    className="bg-white p-4 rounded-xl border border-neutral-200 text-text-primary"
                    placeholderTextColor="#737373"
                    keyboardType="numeric"
                    maxLength={9}
                  />
                  {isLoadingCEP && (
                    <View className="absolute right-4 top-4">
                      <ActivityIndicator size="small" color="#FFA368" />
                    </View>
                  )}
                </View>
                
                <TextInput
                  placeholder="Endereço completo"
                  value={newAddressData.street_address}
                  onChangeText={(text) => setNewAddressData(prev => ({ ...prev, street_address: text }))}
                  className="bg-white p-4 rounded-xl border border-neutral-200 text-text-primary"
                  placeholderTextColor="#737373"
                  multiline
                />
                
                <TextInput
                  placeholder="Complemento (opcional)"
                  value={newAddressData.address_line_2}
                  onChangeText={(text) => setNewAddressData(prev => ({ ...prev, address_line_2: text }))}
                  className="bg-white p-4 rounded-xl border border-neutral-200 text-text-primary"
                  placeholderTextColor="#737373"
                />
                
                <View className="flex-row space-x-3">
                  <TextInput
                    placeholder="Cidade"
                    value={newAddressData.city}
                    onChangeText={(text) => setNewAddressData(prev => ({ ...prev, city: text }))}
                    className="flex-1 bg-white p-4 rounded-xl border border-neutral-200 text-text-primary"
                    placeholderTextColor="#737373"
                  />
                  
                  <TextInput
                    placeholder="Estado (UF)"
                    value={newAddressData.state}
                    onChangeText={(text) => setNewAddressData(prev => ({ ...prev, state: text.toUpperCase() }))}
                    className="flex-1 bg-white p-4 rounded-xl border border-neutral-200 text-text-primary"
                    placeholderTextColor="#737373"
                    maxLength={2}
                  />
                </View>
                
                <TouchableOpacity
                  onPress={handleSaveNewAddress}
                  disabled={isCreatingAddress}
                  className={`py-3 rounded-xl ${
                    isCreatingAddress ? 'bg-neutral-400' : 'bg-brand-400'
                  }`}
                >
                  <Text className="text-text-inverted font-semibold text-center">
                    {isCreatingAddress ? 'Salvando...' : 'Salvar e Usar Este Endereço'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          
          {/* Campos de endereço (preenchidos automaticamente ou manualmente) */}
          {!showNewAddressForm && useSavedAddress && selectedAddressId && (
            <View className="space-y-4">
              <View className="bg-success-50 p-3 rounded-xl border border-success-200 mb-4">
                <Text className="text-success-700 text-sm text-center">
                  ✓ Endereço selecionado. Você pode editar os campos abaixo se necessário.
                </Text>
              </View>
              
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
          )}
          
          {/* Campos de endereço manual quando não há endereço salvo selecionado */}
          {!showNewAddressForm && !useSavedAddress && (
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
          )}
        </View>

        {/* Shipping Calculation */}
        <View className="mx-6 mt-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Cálculo de Frete
          </Text>
          
          {/* Botão para calcular frete */}
          {shippingOptions.length === 0 && (
            <View className="bg-background-surface p-4 rounded-xl border border-neutral-200">
              <Text className="text-text-secondary text-sm mb-4">
                Informe o CEP de entrega e clique em "Calcular Frete" para ver as opções disponíveis.
              </Text>
              
              <TouchableOpacity
                onPress={calculateShipping}
                disabled={isCalculatingShipping || !formData.zipCode || formData.zipCode.replace(/\D/g, '').length !== 8}
                className={`py-4 rounded-xl flex-row items-center justify-center ${
                  isCalculatingShipping || !formData.zipCode || formData.zipCode.replace(/\D/g, '').length !== 8
                    ? 'bg-neutral-300' 
                    : 'bg-brand-400'
                }`}
              >
                {isCalculatingShipping ? (
                  <>
                    <ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text className="text-text-inverted font-semibold text-base">
                      Calculando...
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="calculator-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text className="text-text-inverted font-semibold text-base">
                      Calcular Frete
                    </Text>
                  </>
                )}
              </TouchableOpacity>
              
              {shippingError && (
                <View className="mt-3 bg-error-50 p-3 rounded-xl border border-error-200">
                  <Text className="text-error-700 text-sm text-center">
                    {shippingError}
                  </Text>
                </View>
              )}
            </View>
          )}
          
          {/* Opções de frete */}
          {shippingOptions.length > 0 && (
            <View className="space-y-3">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-text-primary font-semibold">
                  Opções de Entrega
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setShippingOptions([]);
                    setSelectedShipping(null);
                  }}
                  className="flex-row items-center"
                >
                  <Ionicons name="refresh-outline" size={18} color="#FFA368" />
                  <Text className="text-brand-400 text-sm font-medium ml-1">
                    Recalcular
                  </Text>
                </TouchableOpacity>
              </View>
              
              {shippingOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  onPress={() => setSelectedShipping(option.id)}
                  className={`p-4 rounded-xl border-2 ${
                    selectedShipping === option.id
                      ? 'border-brand-400 bg-brand-50'
                      : 'border-neutral-200 bg-background-surface'
                  }`}
                >
                  <View className="flex-row items-start justify-between">
                    <View className="flex-1">
                      <View className="flex-row items-center mb-2">
                        <Text className="text-text-primary font-semibold text-base mr-2">
                          {option.name}
                        </Text>
                        {option.company && (
                          <Text className="text-text-secondary text-xs">
                            • {option.company}
                          </Text>
                        )}
                      </View>
                      <Text className="text-text-secondary text-sm mb-1">
                        {option.deliveryTime}
                      </Text>
                      <Text className="text-brand-400 font-bold text-lg">
                        R$ {option.price.toFixed(2)}
                      </Text>
                    </View>
                    {selectedShipping === option.id && (
                      <Ionicons name="checkmark-circle" size={24} color="#FFA368" />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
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
          {!selectedShipping && shippingOptions.length === 0 && (
            <View className="bg-warning-50 p-4 rounded-xl border border-warning-200 mb-4">
              <Text className="text-warning-700 text-sm text-center">
                ⚠️ Calcule o frete antes de finalizar o pedido
              </Text>
            </View>
          )}
          
          <TouchableOpacity
            onPress={handleFinish}
            disabled={isProcessing || !selectedShipping}
            className={`py-5 rounded-2xl shadow-lg ${
              isProcessing || !selectedShipping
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
                : !selectedShipping
                ? 'Selecione uma opção de frete'
                : `Finalizar Pedido - R$ ${total.toFixed(2)}`
              }
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeLayout>
  );
}
