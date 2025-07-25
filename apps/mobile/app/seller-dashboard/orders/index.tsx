import React, { useState, useCallback, useMemo } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

type OrderStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed';

interface Order {
  id: string;
  customer: string;
  product: string;
  value: string;
  status: OrderStatus;
  date: string;
}

const mockOrders: Order[] = [
  { id: '1', customer: 'Maria Silva', product: 'Vestido Upcycling', value: 'R$ 299', status: 'pending', date: 'Hoje' },
  { id: '2', customer: 'Ana Costa', product: 'Blusa Vintage', value: 'R$ 189', status: 'confirmed', date: 'Ontem' },
  { id: '3', customer: 'João Santos', product: 'Jaqueta Custom', value: 'R$ 450', status: 'in_progress', date: '02/08' },
  { id: '4', customer: 'Luiza Dias', product: 'Calça Wide Upcycle', value: 'R$ 320', status: 'completed', date: '30/07' },
];

const STATUS_FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'pending', label: 'Pendentes' },
  { key: 'confirmed', label: 'Confirmados' },
  { key: 'in_progress', label: 'Em produção' },
  { key: 'completed', label: 'Concluídos' },
];

export default function SellerOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Simula re-fetch
    setTimeout(() => {
      setOrders([...mockOrders]);
      setRefreshing(false);
    }, 1000);
  }, []);

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const renderOrder = ({ item }: { item: Order }) => {
    const statusColor: Record<OrderStatus, string> = {
      pending: 'bg-amber-100 text-amber-800',
      confirmed: 'bg-green-100 text-green-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-gray-100 text-gray-800',
    };

    const statusText: Record<OrderStatus, string> = {
      pending: 'Pendente',
      confirmed: 'Confirmado',
      in_progress: 'Produção',
      completed: 'Concluído',
    };

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() =>
          router.push({ pathname: '/seller-dashboard/orders/[id]', params: { id: item.id } })
        }
        className="bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-100"
      >
        <View className="flex-row items-center justify-between mb-2">
          <Text className="font-semibold text-text">#{item.id}</Text>
          <Text className="text-text-secondary text-xs">{item.date}</Text>
        </View>
        <Text className="text-sm text-text-secondary mb-1">{item.customer}</Text>
        <Text className="text-sm text-text-secondary mb-2" numberOfLines={1}>{item.product}</Text>
        <View className="flex-row items-center justify-between">
          <View className={`px-2 py-1 rounded-full ${statusColor[item.status]}`}>
            <Text className="text-xs font-medium">{statusText[item.status]}</Text>
          </View>
          <Text className="font-bold text-black">{item.value}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View className="items-center justify-center mt-20">
      <Ionicons name="receipt-outline" size={48} color="#9CA3AF" />
      <Text className="mt-4 text-text-secondary">Nenhum pedido encontrado.</Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header simples */}
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-white border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()} className="p-2 rounded-full bg-gray-100">
          <Ionicons name="arrow-back" size={20} color="#000" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text">Pedidos</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Filtros */}
      <View className="px-4 py-3 bg-white border-b border-gray-100 flex-row gap-2">
        {STATUS_FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            onPress={() => setFilter(f.key)}
            className={`px-3 py-1 rounded-full ${filter === f.key ? 'bg-primary' : 'bg-gray-100'}`}
          >
            <Text className={`${filter === f.key ? 'text-white' : 'text-text'} text-xs font-medium`}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        renderItem={renderOrder}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={renderEmpty}
      />
    </SafeAreaView>
  );
} 