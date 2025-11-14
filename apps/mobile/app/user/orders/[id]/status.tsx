import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { OrderStatusTimeline } from '../../../../components/OrderStatusTimeline';
import { useOrder } from '../../../../hooks/use-orders-supabase';
import { SafeLayout } from '../../../../components/SafeLayout';

export default function OrderStatus() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, refetch } = useOrder(id);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (!order) {
    return (
      <SafeLayout className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="alert-circle-outline" size={32} color="#6B7280" />
          </View>
          <Text className="text-lg font-semibold text-black mb-2">Pedido não encontrado</Text>
          <Text className="text-gray-600 text-center mb-6">
            Não foi possível carregar as informações do pedido
          </Text>
          <TouchableOpacity 
            onPress={() => router.back()}
            className="bg-primary px-6 py-3 rounded-full"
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
        return '#22C55E';
      case 'shipped':
        return '#3B82F6';
      case 'processing':
        return '#F59E0B';
      case 'pending':
        return '#EF4444';
      case 'cancelled':
        return '#6B7280';
      default:
        return '#6B7280';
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
      default:
        return status;
    }
  };

  const canCancelOrder = () => {
    return ['pending', 'processing'].includes(order.status);
  };

  const canTrackOrder = () => {
    return order.trackingNumber && ['shipped', 'delivered'].includes(order.status);
  };

  const handleCancelOrder = () => {
    Alert.alert(
      'Cancelar Pedido',
      'Tem certeza que deseja cancelar este pedido? Esta ação não pode ser desfeita.',
      [
        { text: 'Não', style: 'cancel' },
        { 
          text: 'Sim, Cancelar', 
          style: 'destructive', 
          onPress: () => {
            // TODO: Implementar cancelamento via API
            console.log('Cancelling order:', order.id);
            Alert.alert('Sucesso', 'Pedido cancelado com sucesso!');
          }
        },
      ]
    );
  };

  const handleTrackOrder = () => {
    if (order.trackingNumber) {
      router.push(`/user/orders/${order.id}/tracking`);
    }
  };

  const handleContactSupport = () => {
    router.push(`/user/orders/${order.id}/support`);
  };

  const handleViewDetails = () => {
    router.push(`/user/orders/${order.id}`);
  };

  const estimatedDelivery = order.estimatedDelivery;
  const deliveredDate = order.deliveredDate;
  const orderDate = order.orderDate;

  return (
    <SafeLayout className="flex-1 bg-background">
      <ScrollView 
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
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
              Status do Pedido
            </Text>
          </View>
          <TouchableOpacity onPress={handleRefresh}>
            <Ionicons name="refresh-outline" size={24} color="#7A8450" />
          </TouchableOpacity>
        </View>

        {/* Order number and current status */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-gray-600 text-sm">Pedido</Text>
            <Text className="text-lg font-bold text-primary">
              #{order.id.slice(-6)}
            </Text>
          </View>
          <View 
            className="px-4 py-2 rounded-full"
            style={{ backgroundColor: getStatusColor(order.status) + '20' }}
          >
            <Text 
              className="font-semibold text-sm"
              style={{ color: getStatusColor(order.status) }}
            >
              {getStatusText(order.status)}
            </Text>
          </View>
        </View>
      </View>

      <View className="px-5 py-6 space-y-6">
        {/* Timeline */}
        <OrderStatusTimeline
          currentStatus={order.status.toUpperCase()}
          orderDate={orderDate}
          estimatedDelivery={estimatedDelivery}
          deliveredDate={deliveredDate}
          productionStartDate={undefined}
          shippedDate={undefined}
          paymentDate={undefined}
        />

        {/* Delivery Information */}
        {estimatedDelivery && order.status !== 'delivered' && (
          <View className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <View className="flex-row items-center mb-2">
              <Ionicons name="calendar-outline" size={20} color="#3B82F6" />
              <Text className="text-blue-800 font-semibold ml-2">
                Previsão de Entrega
              </Text>
            </View>
            <Text className="text-blue-700 text-base">
              {new Date(estimatedDelivery).toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              })}
            </Text>
          </View>
        )}

        {/* Tracking Information */}
        {order.trackingNumber && (
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Ionicons name="location-outline" size={20} color="#7A8450" />
                <Text className="text-primary font-semibold ml-2">
                  Rastreamento
                </Text>
              </View>
              {canTrackOrder() && (
                <TouchableOpacity onPress={handleTrackOrder}>
                  <Text className="text-primary font-medium">Ver Mapa</Text>
                </TouchableOpacity>
              )}
            </View>
            <Text className="text-gray-600 text-sm mb-2">Código de rastreamento</Text>
            <Text className="text-primary font-mono text-base">
              {order.trackingNumber}
            </Text>
          </View>
        )}

        {/* Order Summary */}
        <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">
            Resumo do Pedido
          </Text>
          <View className="space-y-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-gray-600">Itens</Text>
              <Text className="text-primary font-medium">
                {order.items.length} item{order.items.length > 1 ? 's' : ''}
              </Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-gray-600">Subtotal</Text>
              <Text className="text-primary font-medium">
                R$ {(order.totalAmount - order.shippingCost).toFixed(2)}
              </Text>
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-gray-600">Frete</Text>
              <Text className="text-primary font-medium">
                R$ {order.shippingCost.toFixed(2)}
              </Text>
            </View>
            <View className="border-t border-gray-100 pt-3">
              <View className="flex-row items-center justify-between">
                <Text className="text-lg font-bold text-primary">Total</Text>
                <Text className="text-lg font-bold text-primary">
                  R$ {order.totalAmount.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="space-y-3">
          <TouchableOpacity
            onPress={handleViewDetails}
            className="bg-primary flex-row items-center justify-center py-4 rounded-xl"
          >
            <Ionicons name="eye-outline" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">
              Ver Detalhes Completos
            </Text>
          </TouchableOpacity>

          <View className="flex-row space-x-3">
            {canTrackOrder() && (
              <TouchableOpacity
                onPress={handleTrackOrder}
                className="flex-1 bg-blue-500 flex-row items-center justify-center py-4 rounded-xl"
              >
                <Ionicons name="location-outline" size={20} color="white" />
                <Text className="text-white font-semibold ml-2">Rastrear</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={handleContactSupport}
              className="flex-1 bg-gray-600 flex-row items-center justify-center py-4 rounded-xl"
            >
              <Ionicons name="chatbubble-outline" size={20} color="white" />
              <Text className="text-white font-semibold ml-2">Ajuda</Text>
            </TouchableOpacity>
          </View>

          {canCancelOrder() && (
            <TouchableOpacity
              onPress={handleCancelOrder}
              className="bg-red-500 flex-row items-center justify-center py-4 rounded-xl"
            >
              <Ionicons name="close-circle-outline" size={20} color="white" />
              <Text className="text-white font-semibold ml-2">
                Cancelar Pedido
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      </ScrollView>
    </SafeLayout>
  );
} 