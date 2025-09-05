import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useOrder } from '../../../../hooks/use-orders-supabase';

const supportCategories = [
  {
    id: 'delivery',
    title: 'Problemas de Entrega',
    description: 'Atrasos, endereço incorreto, produto não recebido',
    icon: 'car-outline'
  },
  {
    id: 'product',
    title: 'Problema com Produto',
    description: 'Produto danificado, diferente do esperado',
    icon: 'cube-outline'
  },
  {
    id: 'payment',
    title: 'Questões de Pagamento',
    description: 'Problemas com cobrança, reembolso',
    icon: 'card-outline'
  },
  {
    id: 'cancellation',
    title: 'Cancelamento',
    description: 'Cancelar pedido, alterar dados',
    icon: 'close-circle-outline'
  },
  {
    id: 'other',
    title: 'Outros',
    description: 'Outras dúvidas sobre o pedido',
    icon: 'help-circle-outline'
  }
];

export default function OrderSupport() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order } = useOrder(id);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  if (!order) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Text className="text-gray-500">Pedido não encontrado</Text>
      </View>
    );
  }

  const handleSubmitSupport = () => {
    if (!selectedCategory || !message.trim()) {
      Alert.alert('Erro', 'Por favor, selecione uma categoria e descreva o problema.');
      return;
    }

    // TODO: Implement support ticket creation
    console.log('Creating support ticket:', {
      orderId: order.id,
      category: selectedCategory,
      message: message.trim()
    });

    Alert.alert(
      'Solicitação Enviada',
      'Sua solicitação foi enviada com sucesso. Nossa equipe entrará em contato em breve.',
      [
        { text: 'OK', onPress: () => router.back() }
      ]
    );
  };

  return (
    <ScrollView className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white px-5 py-6 border-b border-gray-100">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="mr-3"
            >
              <Ionicons name="arrow-back" size={24} color="#7A8450" />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-black">
              Suporte ao Pedido
            </Text>
          </View>
        </View>

        {/* Order info */}
        <View className="bg-gray-50 rounded-xl p-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-gray-600 text-sm">Pedido</Text>
            <Text className="text-black font-bold">
              #{order.id.slice(-6)}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-600 text-sm">Status</Text>
            <Text className="text-primary font-medium">
              {order.status === 'delivered' ? 'Entregue' :
               order.status === 'shipped' ? 'Enviado' :
               order.status === 'processing' ? 'Processando' :
               order.status === 'pending' ? 'Pendente' :
               order.status === 'cancelled' ? 'Cancelado' : order.status}
            </Text>
          </View>
        </View>
      </View>

      <View className="px-5 py-6">
        {/* Quick Actions */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">
            Ações Rápidas
          </Text>
          
          <View className="space-y-3">
            <TouchableOpacity
              onPress={() => router.push(`/user/orders/${order.id}/status`)}
              className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <View className="flex-row items-center">
                <Ionicons name="information-circle-outline" size={20} color="#7A8450" />
                <Text className="text-primary font-medium ml-3">
                  Ver Status Detalhado
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#7A8450" />
            </TouchableOpacity>

            {order.trackingNumber && (
              <TouchableOpacity
                onPress={() => router.push(`/user/orders/${order.id}/tracking`)}
                className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <View className="flex-row items-center">
                  <Ionicons name="location-outline" size={20} color="#7A8450" />
                  <Text className="text-primary font-medium ml-3">
                    Rastrear Pedido
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#7A8450" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => router.push(`/user/orders/${order.id}`)}
              className="flex-row items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <View className="flex-row items-center">
                <Ionicons name="eye-outline" size={20} color="#7A8450" />
                <Text className="text-primary font-medium ml-3">
                  Ver Detalhes Completos
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#7A8450" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Support Categories */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">
            Como podemos ajudar?
          </Text>
          
          <View className="space-y-3">
            {supportCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                onPress={() => setSelectedCategory(category.id)}
                className={`p-4 rounded-lg border ${
                  selectedCategory === category.id
                    ? 'border-primary bg-primary/10'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <View className="flex-row items-center">
                  <Ionicons 
                    name={category.icon as any} 
                    size={20} 
                    color={selectedCategory === category.id ? '#7A8450' : '#6B7280'} 
                  />
                  <View className="ml-3 flex-1">
                    <Text className={`font-semibold ${
                      selectedCategory === category.id ? 'text-primary' : 'text-gray-900'
                    }`}>
                      {category.title}
                    </Text>
                    <Text className="text-gray-600 text-sm mt-1">
                      {category.description}
                    </Text>
                  </View>
                  {selectedCategory === category.id && (
                    <Ionicons name="checkmark-circle" size={20} color="#7A8450" />
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Message Input */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">
            Descreva o problema
          </Text>
          
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Conte-nos mais detalhes sobre o problema..."
            multiline
            numberOfLines={4}
            className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base"
            style={{ textAlignVertical: 'top' }}
          />
        </View>

        {/* Contact Information */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">
            Outros Canais de Atendimento
          </Text>
          
          <View className="space-y-3">
            <TouchableOpacity className="flex-row items-center p-3 bg-gray-50 rounded-lg">
              <Ionicons name="call-outline" size={20} color="#7A8450" />
              <View className="ml-3 flex-1">
                <Text className="text-primary font-medium">
                  Telefone
                </Text>
                <Text className="text-gray-600 text-sm">
                  (11) 3000-0000 - Seg a Sex, 8h às 18h
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity className="flex-row items-center p-3 bg-gray-50 rounded-lg">
              <Ionicons name="mail-outline" size={20} color="#7A8450" />
              <View className="ml-3 flex-1">
                <Text className="text-primary font-medium">
                  E-mail
                </Text>
                <Text className="text-gray-600 text-sm">
                  suporte@modify.com.br
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity className="flex-row items-center p-3 bg-gray-50 rounded-lg">
              <Ionicons name="chatbubble-outline" size={20} color="#7A8450" />
              <View className="ml-3 flex-1">
                <Text className="text-primary font-medium">
                  Chat Online
                </Text>
                <Text className="text-gray-600 text-sm">
                  Atendimento instantâneo
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleSubmitSupport}
          className="bg-primary flex-row items-center justify-center py-4 rounded-xl"
        >
          <Ionicons name="send-outline" size={20} color="white" />
          <Text className="text-white font-semibold ml-2">
            Enviar Solicitação
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
} 