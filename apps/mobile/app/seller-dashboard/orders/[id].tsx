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
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity onPress={handleBack} className="p-2 rounded-full bg-neutral-100">
          <Text className="text-icon-neutral">
            <Ionicons name="arrow-back" size={20} color="currentColor" />
          </Text>
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text-primary">Pedido #{order.id}</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Card Info */}
        <View className="bg-cardBg-primary m-4 p-4 rounded-xl shadow-sm border border-neutral-100">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-semibold text-text-primary">Cliente</Text>
            <Text className="text-text-secondary">{order.customer}</Text>
          </View>
          <View className="flex-row items-center justify-between mb-3">
            <Text className="font-semibold text-text-primary">Produto</Text>
            <Text className="max-w-[60%] text-right text-text-secondary" numberOfLines={1}>{order.product}</Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="font-semibold text-text-primary">Valor</Text>
            <Text className="font-medium text-text-primary">{order.value}</Text>
          </View>
        </View>

        {/* Timeline */}
        <View className="m-4 bg-cardBg-primary p-4 rounded-xl shadow-sm border border-neutral-100">
          <Text className="font-semibold text-text-primary mb-4">Linha do Tempo</Text>
          {order.timeline.map((step, idx) => (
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
                {idx < order.timeline.length - 1 && (
                  <View className="w-px bg-neutral-300 flex-1" style={{ marginTop: 2 }} />
                )}
              </View>
              {/* Text */}
              <View className="flex-1 pb-4">
                <Text className="text-sm text-text-primary" numberOfLines={2}>{step.label}</Text>
                <Text className="text-xs text-text-secondary">{step.date}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 