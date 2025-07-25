import React from 'react';
import { SafeAreaView, View, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function OrderDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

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
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-white border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2 rounded-full bg-gray-100">
          <Ionicons name="arrow-back" size={20} color="#000" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text">Pedido #{order.id}</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Info */}
      <View className="p-4">
        <Text className="text-text-secondary mb-1">Cliente</Text>
        <Text className="font-medium mb-4">{order.customer}</Text>

        <Text className="text-text-secondary mb-1">Produto</Text>
        <Text className="font-medium mb-4">{order.product}</Text>

        <Text className="text-text-secondary mb-1">Valor</Text>
        <Text className="font-medium mb-4">{order.value}</Text>

        <Text className="text-text-secondary mb-2">Linha do Tempo</Text>
        {order.timeline.map((step, idx) => (
          <View key={idx} className="flex-row items-center mb-3">
            <Ionicons
              name={step.done ? 'checkmark-circle' : 'ellipse-outline'}
              size={18}
              color={step.done ? '#22c55e' : '#9ca3af'}
            />
            <Text className="ml-2 flex-1">{step.label}</Text>
            <Text className="text-xs text-text-secondary">{step.date}</Text>
          </View>
        ))}
      </View>
    </SafeAreaView>
  );
} 