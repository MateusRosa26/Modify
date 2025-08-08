import React from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const handleBack = () => {
    router.push('/seller-dashboard/orders/');
  };

  // Mock detail
  const order = {
    id,
    customer: 'Maria Silva',
    product: 'Vestido Upcycling Floral',
    value: 'R$ 299',
    status: 'pending',
    timeline: [
      { label: 'Pedido Recebido', date: 'Hoje', done: true },
      { label: 'Pagamento Confirmado', date: '-', done: false },
      { label: 'Em Produção', date: '-', done: false },
      { label: 'Enviado', date: '-', done: false },
    ],
  } as const;

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-white border-b border-gray-100">
        <TouchableOpacity onPress={handleBack} className="p-2 rounded-full bg-gray-100">
          <Ionicons name="arrow-back" size={20} color="#000" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text">Pedido #{order.id}</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Card Info */}
        <View className="bg-white m-4 p-4 rounded-xl shadow-sm border border-gray-100">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-semibold text-text">Cliente</Text>
            <Text>{order.customer}</Text>
          </View>
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-semibold text-text">Produto</Text>
            <Text className="max-w-[60%] text-right" numberOfLines={1}>{order.product}</Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="font-semibold text-text">Valor</Text>
            <Text className="font-medium">{order.value}</Text>
          </View>
        </View>

        {/* Timeline */}
        <View className="m-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <Text className="font-semibold text-text mb-4">Linha do Tempo</Text>
          {order.timeline.map((step, idx) => (
            <View key={idx} className="flex-row items-start">
              {/* Vertical line */}
              <View className="items-center w-6">
                <Ionicons
                  name={step.done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={18}
                  color={step.done ? '#22c55e' : '#9ca3af'}
                />
                {idx < order.timeline.length - 1 && (
                  <View className="w-px bg-gray-300 flex-1" style={{ marginTop: 2 }} />
                )}
              </View>
              {/* Text */}
              <View className="flex-1 pb-4">
                <Text className="text-sm" numberOfLines={2}>{step.label}</Text>
                <Text className="text-xs text-text-secondary">{step.date}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 