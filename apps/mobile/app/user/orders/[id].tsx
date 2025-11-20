import React from 'react';
import { ScrollView, View, Text, Image, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useOrder } from '../../../hooks/use-orders-supabase';
import { useOrderReviews } from '../../../hooks/use-order-reviews';
import { OrderReviewItem } from '../../../components/OrderReviewItem';
import { SafeLayout } from '../../../components/SafeLayout';

export default function OrderDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, isLoading, error } = useOrder(id || '');
  const { data: reviews } = useOrderReviews(id || '');

  // Mostrar loading enquanto carrega
  if (isLoading) {
    return (
      <SafeLayout className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <View className="w-16 h-16 bg-brand-100 rounded-full items-center justify-center mb-4">
            <Text className="text-brand-400">
              <Ionicons name="receipt-outline" size={32} color="currentColor" />
            </Text>
          </View>
          <Text className="text-text-primary font-medium">Carregando pedido...</Text>
        </View>
      </SafeLayout>
    );
  }

  // Mostrar erro se houver
  if (error) {
    return (
      <SafeLayout className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-20 h-20 bg-error-100 rounded-full items-center justify-center mb-6">
            <Text className="text-error-500">
              <Ionicons name="alert-circle-outline" size={40} color="currentColor" />
            </Text>
          </View>
          <Text className="text-xl font-bold text-text-primary mb-2">Erro ao carregar pedido</Text>
          <Text className="text-text-muted text-center mb-6">
            Não foi possível carregar os dados do pedido. Tente novamente.
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-brand-400 px-6 py-3 rounded-lg"
          >
            <Text className="text-white font-medium">Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeLayout>
    );
  }

  // Mostrar não encontrado apenas se não estiver carregando e não houver dados
  if (!order) {
    return (
      <SafeLayout className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-20 h-20 bg-neutral-200 rounded-full items-center justify-center mb-6">
            <Text className="text-neutral-500">
              <Ionicons name="receipt-outline" size={40} color="currentColor" />
            </Text>
          </View>
          <Text className="text-xl font-bold text-text-primary mb-2">Pedido não encontrado</Text>
          <Text className="text-text-muted text-center mb-6">
            Este pedido não existe ou você não tem permissão para visualizá-lo.
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-brand-400 px-6 py-3 rounded-lg"
          >
            <Text className="text-white font-medium">Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeLayout>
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
    if (!dateString) return 'Data não disponível';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Data inválida';
    return date.toLocaleDateString('pt-BR', {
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
    <SafeLayout className="flex-1 bg-background">
      <ScrollView className="flex-1">
      {/* Header */}
              <View className="bg-background-surface px-5 py-6 border-b border-neutral-100">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="mr-3"
            >
              <Text className="text-icon-primary">
                <Ionicons name="arrow-back" size={24} color="currentColor" />
              </Text>
            </TouchableOpacity>
            <Text className="text-xl font-bold text-text-primary">Pedido #{order.id.slice(-6)}</Text>
          </View>
          <TouchableOpacity>
            <Text className="text-icon-primary">
              <Ionicons name="share-outline" size={24} color="currentColor" />
            </Text>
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
          <View className="bg-background-surface rounded-xl p-4 mb-6 shadow-sm border border-neutral-100">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-black font-semibold text-base mb-1">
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
        <View className="bg-background-surface rounded-xl p-4 mb-6 shadow-sm border border-neutral-100">
          <Text className="text-lg font-bold text-brand-500 mb-4">Itens do Pedido</Text>
          
          {order.items.map((item, index) => (
            <View key={item.id} className={`flex-row items-center ${index < order.items.length - 1 ? 'mb-4 pb-4 border-b border-gray-100' : ''}`}>
              <Image
                source={{ uri: item.productImage }}
                className="w-16 h-16 rounded-lg mr-4"
              />
              <View className="flex-1">
                <Text className="text-text-primary font-semibold text-base mb-1" numberOfLines={2}>
                  {item.productName}
                </Text>
                <TouchableOpacity onPress={() => handleContactSeller(item.sellerId)}>
                  <Text className="text-text-muted text-sm mb-2">
                    por {item.sellerName}
                  </Text>
                </TouchableOpacity>
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-text-muted text-sm">
                      Qtd: {item.quantity}
                    </Text>
                    {item.size && (
                      <Text className="text-text-muted text-sm">Tamanho: {item.size}</Text>
                    )}
                    {item.color && (
                      <Text className="text-text-muted text-sm">Cor: {item.color}</Text>
                    )}
                    {item.customization && (
                      <Text className="text-text-muted text-sm">Personalização: {typeof item.customization === 'string' ? item.customization : JSON.stringify(item.customization)}</Text>
                    )}
                  </View>
                  <Text className="text-lg font-bold text-brand-500">
                    R$ {(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Avaliações dos produtos */}
        {order.status === 'delivered' && (
          <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-neutral-100">
            <Text className="text-lg font-bold text-text-primary mb-4">Avalie seus Produtos</Text>
            
            {order.items.map((item) => {
              const existingReview = reviews?.find(r => r.product_id === item.productId);
              return (
                <OrderReviewItem
                  key={item.id}
                  productId={item.productId}
                  productName={item.productName}
                  productImage={item.productImage}
                  orderId={order.id}
                  existingReview={existingReview ? {
                    rating: existingReview.rating,
                    content: existingReview.content
                  } : undefined}
                />
              );
            })}
          </View>
        )}

        {/* Resumo financeiro */}
        <View className="bg-background-surface rounded-xl p-4 mb-6 shadow-sm border border-neutral-100">
          <Text className="text-lg font-bold text-brand-500 mb-4">Resumo do Pedido</Text>
          
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-text-muted">Subtotal</Text>
              <Text className="text-text-primary">
                R$ {(order.totalAmount - order.shippingCost).toFixed(2)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-text-muted">Frete</Text>
              <Text className="text-text-primary">R$ {order.shippingCost.toFixed(2)}</Text>
            </View>
            <View className="h-px bg-neutral-200 my-2" />
            <View className="flex-row justify-between">
              <Text className="text-lg font-bold text-brand-500">Total</Text>
              <Text className="text-lg font-bold text-brand-500">
                R$ {order.totalAmount.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Endereço de entrega */}
        <View className="bg-background-surface rounded-xl p-4 mb-6 shadow-sm border border-neutral-100">
          <Text className="text-lg font-bold text-brand-500 mb-4">Endereço de Entrega</Text>
          
          <View className="flex-row items-start">
            <View className="w-10 h-10 bg-info-100 rounded-full items-center justify-center mr-3">
              <Text className="text-info-500">
                <Ionicons name="location-outline" size={20} color="currentColor" />
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-semibold text-base mb-1">
                {order.shippingAddress.recipientName}
              </Text>
              <Text className="text-text-muted text-sm leading-5">
                {order.shippingAddress.street}
              </Text>
              <Text className="text-text-muted text-sm">
                {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.zipCode}
              </Text>
              {order.shippingAddress.phone && (
                <Text className="text-gray-600 text-sm mt-1">
                  📞 {order.shippingAddress.phone}
                </Text>
              )}
              {order.shippingAddress.instructions && (
                <Text className="text-text-muted text-xs mt-2 italic">
                  {order.shippingAddress.instructions}
                </Text>
              )}
            </View>
          </View>
        </View>

        {/* Forma de pagamento */}
        <View className="bg-background-surface rounded-xl p-4 mb-6 shadow-sm border border-neutral-100">
          <Text className="text-lg font-bold text-brand-500 mb-4">Forma de Pagamento</Text>
          
          <View className="flex-row items-center">
            <View className="w-10 h-10 bg-success-100 rounded-full items-center justify-center mr-3">
              <Text className="text-success-500">
                <Ionicons name="card-outline" size={20} color="currentColor" />
              </Text>
            </View>
            <View>
              {order.paymentMethod.type === 'credit_card' && (
                <>
                  <Text className="text-text-primary font-semibold">
                    Cartão de Crédito {order.paymentMethod.brand?.toUpperCase()}
                  </Text>
                  <Text className="text-text-muted text-sm">
                    •••• •••• •••• {order.paymentMethod.lastFourDigits}
                  </Text>
                </>
              )}
              {order.paymentMethod.type === 'pix' && (
                <Text className="text-text-primary font-semibold">PIX</Text>
              )}
            </View>
          </View>
        </View>

        {/* Informações adicionais */}
        <View className="bg-background-surface rounded-xl p-4 mb-6 shadow-sm border border-neutral-100">
          <Text className="text-lg font-bold text-brand-500 mb-4">Detalhes do Pedido</Text>
          
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-text-muted">Data do Pedido</Text>
              <Text className="text-text-primary">{formatDate(order.orderDate)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-text-muted">ID do Pedido</Text>
              <Text className="text-text-primary font-mono">{order.id}</Text>
            </View>
          </View>
          
          {order.notes && (
            <View className="mt-4 pt-4 border-t border-neutral-100">
              <Text className="text-text-muted text-sm font-medium mb-2">Observações:</Text>
              <Text className="text-text-secondary text-sm">{order.notes}</Text>
            </View>
          )}
        </View>

        {/* Ações */}
        <View className="pb-10">
          {/* Botão principal - Status + Rastreamento integrado */}
          <TouchableOpacity
            onPress={() => router.push(`/user/orders/${order.id}/status`)}
            className="bg-brand-500 py-4 rounded-xl flex-row items-center justify-center shadow-sm mb-4"
          >
            <Ionicons name="list-outline" size={20} color="white" />
            <Text className="text-white font-semibold text-base ml-2">
              {order.trackingNumber ? 'Acompanhar Pedido e Envio' : 'Ver Status do Pedido'}
            </Text>
          </TouchableOpacity>

          {/* Ações secundárias */}
          <View className="flex-row space-x-3">
            <TouchableOpacity
              onPress={() => router.push(`/user/orders/${order.id}/support`)}
              className="flex-1 bg-neutral-600 py-4 rounded-xl flex-row items-center justify-center shadow-sm"
            >
              <Ionicons name="headset-outline" size={20} color="white" />
              <Text className="text-white font-semibold text-base ml-2">Ajuda</Text>
            </TouchableOpacity>
          </View>

          {/* Ações condicionais */}
          {order.status === 'delivered' && (
            <TouchableOpacity
              onPress={handleReorder}
              className="bg-success-500 py-4 rounded-xl flex-row items-center justify-center shadow-sm mt-4"
            >
              <Ionicons name="refresh-outline" size={20} color="white" />
              <Text className="text-white font-semibold text-base ml-2">Comprar Novamente</Text>
            </TouchableOpacity>
          )}
          
          {(order.status === 'pending' || order.status === 'processing') && (
            <TouchableOpacity
              onPress={handleCancelOrder}
              className="bg-error-500 py-4 rounded-xl flex-row items-center justify-center shadow-sm mt-4"
            >
              <Ionicons name="close-circle-outline" size={20} color="white" />
              <Text className="text-white font-semibold text-base ml-2">Cancelar Pedido</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      </ScrollView>
    </SafeLayout>
  );
} 