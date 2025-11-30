import React from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSellerOrders, SellerOrder } from '../../../hooks/use-seller-orders';

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { orders, isLoading } = useSellerOrders();

  const handleBack = () => {
    router.push('/seller-dashboard/orders/');
  };

  // Buscar o pedido específico
  const order = orders?.find((o) => o.id === id);

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#059669" />
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-cardBg-primary border-b border-neutral-100">
          <TouchableOpacity onPress={handleBack} className="p-2 rounded-full bg-neutral-100">
            <Image
              source={require("../../../assets/Icons/Icones Principais/Voltar.webp")}
              style={{ 
                width: 32, 
                height: 32,
                tintColor: '#1F2937'
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-text-primary">Pedido não encontrado</Text>
          <View style={{ width: 32 }} />
        </View>
        <View className="flex-1 items-center justify-center">
          <Text className="text-text-secondary">Pedido não encontrado</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Mapear status para timeline
  const getStatusTimeline = (status: SellerOrder['status']) => {
    const statusMap: Record<string, { label: string; done: boolean }> = {
      PENDING_PAYMENT: { label: 'Pedido Recebido', done: true },
      PAYMENT_CONFIRMED: { label: 'Pagamento Confirmado', done: true },
      IN_PRODUCTION: { label: 'Em Produção', done: true },
      READY_TO_SHIP: { label: 'Pronto para Envio', done: true },
      SHIPPED: { label: 'Enviado', done: true },
      DELIVERED: { label: 'Entregue', done: true },
      COMPLETED: { label: 'Concluído', done: true },
      CANCELLED: { label: 'Cancelado', done: true },
      REFUNDED: { label: 'Reembolsado', done: true },
      DISPUTED: { label: 'Disputado', done: true },
    };

    const timeline = [
      { label: 'Pedido Recebido', done: true },
      { label: 'Pagamento Confirmado', done: ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'].includes(status) },
      { label: 'Em Produção', done: ['IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'].includes(status) },
      { label: 'Enviado', done: ['SHIPPED', 'DELIVERED', 'COMPLETED'].includes(status) },
    ];

    return timeline;
  };

  const timeline = getStatusTimeline(order.status);
  
  // Formatar produtos
  const productNames = order.items?.map((item) => {
    const qty = item.quantity || 1;
    let name = `${qty}x ${item.product?.name || 'Produto'}`;
    if (item.selected_size) name += ` - Tamanho: ${item.selected_size}`;
    if (item.selected_color) name += ` - Cor: ${item.selected_color}`;
    return name;
  }).join(', ') || 'Produto não encontrado';

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity onPress={handleBack} className="p-2 rounded-full bg-neutral-100">
          <Text className="text-icon-neutral">
            <Ionicons name="arrow-back" size={20} color="currentColor" />
          </Text>
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text-primary">
          Pedido #{order.order_number || order.id.slice(0, 8)}
        </Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Card Info */}
        <View className="bg-cardBg-primary m-4 p-4 rounded-xl shadow-sm border border-neutral-100">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-semibold text-text-primary">Cliente</Text>
            <Text className="text-text-secondary">{order.customer_name || 'Cliente'}</Text>
          </View>
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-semibold text-text-primary">Produto</Text>
            <Text className="max-w-[60%] text-right text-text-secondary" numberOfLines={2}>
              {productNames}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="font-semibold text-text-primary">Valor</Text>
            <Text className="font-medium text-text-primary">
              R$ {(order.total_amount || 0).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Timeline */}
        <View className="m-4 bg-cardBg-primary p-4 rounded-xl shadow-sm border border-neutral-100">
          <Text className="font-semibold text-text-primary mb-4">Linha do Tempo</Text>
          {timeline.map((step, idx) => (
            <View key={idx} className="flex-row items-start">
              {/* Vertical line */}
              <View className="items-center w-6">
                <Text className={step.done ? 'text-success-500' : 'text-icon-neutral'}>
                  <Ionicons
                    name={step.done ? 'checkmark-circle' : 'ellipse-outline'}
                    size={18}
                    color="currentColor"
                  />
                </Text>
                {idx < timeline.length - 1 && (
                  <View className="w-px bg-neutral-300 flex-1" style={{ marginTop: 2 }} />
                )}
              </View>
              {/* Text */}
              <View className="flex-1 pb-4">
                <Text className="text-sm text-text-primary" numberOfLines={2}>{step.label}</Text>
                <Text className="text-xs text-text-secondary">
                  {step.done ? 'Concluído' : 'Pendente'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 