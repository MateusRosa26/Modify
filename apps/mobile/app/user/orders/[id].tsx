import React from 'react';
import { ScrollView, View, Text, Image, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useOrder } from '../../../mock/hooks/useOrders';

export default function OrderDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order } = useOrder(id);

  if (!order) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Text className="text-gray-500">Pedido não encontrado</Text>
      </View>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'shipped':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'pending':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'returned':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'Entregue';
      case 'shipped':
        return 'Enviado';
      case 'processing':
        return 'Processando';
      case 'pending':
        return 'Pendente';
      case 'cancelled':
        return 'Cancelado';
      case 'returned':
        return 'Devolvido';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCancelOrder = () => {
    if (order.status === 'pending' || order.status === 'processing') {
      Alert.alert(
        'Cancelar Pedido',
        'Tem certeza que deseja cancelar este pedido?',
        [
          { text: 'Não', style: 'cancel' },
          { text: 'Sim, Cancelar', style: 'destructive', onPress: () => {
            // Implementar lógica de cancelamento
            console.log('Cancelling order:', order.id);
          }},
        ]
      );
    }
  };

  const handleReorder = () => {
    // Implementar lógica de recompra
    console.log('Reordering:', order.id);
  };

  const handleTrackOrder = () => {
    if (order.trackingNumber) {
      // Implementar lógica de rastreamento
      console.log('Tracking order:', order.trackingNumber);
    }
  };

  const handleContactSeller = (sellerId: string) => {
    router.push(`/seller/${sellerId}`);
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
            <Text className="text-xl font-bold text-primary">Pedido #{order.id.slice(-6)}</Text>
          </View>
          <TouchableOpacity>
            <Ionicons name="share-outline" size={24} color="#7A8450" />
          </TouchableOpacity>
        </View>

        {/* Status */}
        <View className={`px-4 py-3 rounded-xl border ${getStatusColor(order.status)} mb-4`}>
          <Text className="text-lg font-semibold text-center">
            {getStatusText(order.status)}
          </Text>
          {order.estimatedDelivery && order.status !== 'delivered' && (
            <Text className="text-sm text-center mt-1">
              Previsão: {formatDate(order.estimatedDelivery)}
            </Text>
          )}
          {order.deliveredDate && order.status === 'delivered' && (
            <Text className="text-sm text-center mt-1">
              Entregue em: {formatDate(order.deliveredDate)}
            </Text>
          )}
        </View>
      </View>

      <View className="px-5 py-6">
        {/* Tracking */}
        {order.trackingNumber && (
          <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-primary font-semibold text-base mb-1">
                  Código de Rastreamento
                </Text>
                <Text className="text-gray-600 font-mono">{order.trackingNumber}</Text>
              </View>
              <TouchableOpacity 
                onPress={handleTrackOrder}
                className="bg-primary px-4 py-2 rounded-full"
              >
                <Text className="text-white font-medium">Rastrear</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Itens do pedido */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">Itens do Pedido</Text>
          
          {order.items.map((item, index) => (
            <View key={item.id} className={`flex-row items-center ${index < order.items.length - 1 ? 'mb-4 pb-4 border-b border-gray-100' : ''}`}>
              <Image
                source={{ uri: item.productImage }}
                className="w-16 h-16 rounded-lg mr-4"
              />
              <View className="flex-1">
                <Text className="text-primary font-semibold text-base mb-1" numberOfLines={2}>
                  {item.productName}
                </Text>
                <TouchableOpacity onPress={() => handleContactSeller(item.sellerId)}>
                  <Text className="text-gray-600 text-sm mb-2">
                    por {item.sellerName}
                  </Text>
                </TouchableOpacity>
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-gray-600 text-sm">
                      Qtd: {item.quantity}
                    </Text>
                    {item.size && (
                      <Text className="text-gray-600 text-sm">Tamanho: {item.size}</Text>
                    )}
                    {item.color && (
                      <Text className="text-gray-600 text-sm">Cor: {item.color}</Text>
                    )}
                    {item.customization && (
                      <Text className="text-gray-600 text-sm">Personalização: {item.customization}</Text>
                    )}
                  </View>
                  <Text className="text-lg font-bold text-primary">
                    R$ {(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Resumo financeiro */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">Resumo do Pedido</Text>
          
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Subtotal</Text>
              <Text className="text-gray-900">
                R$ {(order.totalAmount - order.shippingCost).toFixed(2)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Frete</Text>
              <Text className="text-gray-900">R$ {order.shippingCost.toFixed(2)}</Text>
            </View>
            <View className="h-px bg-gray-200 my-2" />
            <View className="flex-row justify-between">
              <Text className="text-lg font-bold text-primary">Total</Text>
              <Text className="text-lg font-bold text-primary">
                R$ {order.totalAmount.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Endereço de entrega */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">Endereço de Entrega</Text>
          
          <View className="flex-row items-start">
            <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mr-3">
              <Ionicons name="location-outline" size={20} color="#3B82F6" />
            </View>
            <View className="flex-1">
              <Text className="text-primary font-semibold text-base mb-1">
                {order.shippingAddress.recipientName}
              </Text>
              <Text className="text-gray-600 text-sm leading-5">
                {order.shippingAddress.street}
              </Text>
              <Text className="text-gray-600 text-sm">
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.zipCode}
              </Text>
              {order.shippingAddress.phone && (
                <Text className="text-gray-600 text-sm mt-1">
                  📞 {order.shippingAddress.phone}
                </Text>
              )}
              {order.shippingAddress.instructions && (
                <Text className="text-gray-500 text-xs mt-2 italic">
                  {order.shippingAddress.instructions}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Forma de pagamento */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">Forma de Pagamento</Text>
          
          <View className="flex-row items-center">
            <View className="w-10 h-10 bg-green-100 rounded-full items-center justify-center mr-3">
              <Ionicons name="card-outline" size={20} color="#10B981" />
            </View>
            <View>
              {order.paymentMethod.type === 'credit_card' && (
                <>
                  <Text className="text-primary font-semibold">
                    Cartão de Crédito {order.paymentMethod.brand?.toUpperCase()}
                  </Text>
                  <Text className="text-gray-600 text-sm">
                    •••• •••• •••• {order.paymentMethod.lastFourDigits}
                  </Text>
                </>
              )}
              {order.paymentMethod.type === 'pix' && (
                <Text className="text-primary font-semibold">PIX</Text>
              )}
            </View>
          </View>
        </View>

        {/* Informações adicionais */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">Detalhes do Pedido</Text>
          
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Data do Pedido</Text>
              <Text className="text-gray-900">{formatDate(order.orderDate)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-600">ID do Pedido</Text>
              <Text className="text-gray-900 font-mono">{order.id}</Text>
            </View>
          </View>
          
          {order.notes && (
            <View className="mt-4 pt-4 border-t border-gray-100">
              <Text className="text-gray-600 text-sm font-medium mb-2">Observações:</Text>
              <Text className="text-gray-700 text-sm">{order.notes}</Text>
            </View>
          )}
        </View>

        {/* Ações */}
        <View className="space-y-3 pb-10">
          {/* Status do Pedido - Botão principal */}
          <TouchableOpacity
            onPress={() => router.push(`/user/orders/${order.id}/status`)}
            className="bg-primary py-4 rounded-xl flex-row items-center justify-center"
          >
            <Ionicons name="information-circle-outline" size={20} color="white" />
            <Text className="text-white font-semibold text-base ml-2">Ver Status Completo</Text>
          </TouchableOpacity>

          {/* Ações secundárias */}
          <View className="flex-row space-x-3">
            {order.trackingNumber && (
              <TouchableOpacity
                onPress={() => router.push(`/user/orders/${order.id}/tracking`)}
                className="flex-1 bg-blue-500 py-4 rounded-xl flex-row items-center justify-center"
              >
                <Ionicons name="location-outline" size={20} color="white" />
                <Text className="text-white font-semibold text-base ml-2">Rastrear</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              onPress={() => router.push(`/user/orders/${order.id}/support`)}
              className="flex-1 bg-gray-600 py-4 rounded-xl flex-row items-center justify-center"
            >
              <Ionicons name="headset-outline" size={20} color="white" />
              <Text className="text-white font-semibold text-base ml-2">Suporte</Text>
            </TouchableOpacity>
          </View>

          {/* Ações condicionais */}
          {order.status === 'delivered' && (
            <TouchableOpacity
              onPress={handleReorder}
              className="bg-green-500 py-4 rounded-xl flex-row items-center justify-center"
            >
              <Ionicons name="refresh-outline" size={20} color="white" />
              <Text className="text-white font-semibold text-base ml-2">Comprar Novamente</Text>
            </TouchableOpacity>
          )}
          
          {(order.status === 'pending' || order.status === 'processing') && (
            <TouchableOpacity
              onPress={handleCancelOrder}
              className="bg-red-500 py-4 rounded-xl flex-row items-center justify-center"
            >
              <Ionicons name="close-circle-outline" size={20} color="white" />
              <Text className="text-white font-semibold text-base ml-2">Cancelar Pedido</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </ScrollView>
  );
} 