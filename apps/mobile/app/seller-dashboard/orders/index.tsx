import React from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// Mock data de pedidos recebidos
const mockOrders = [
  {
    id: '1',
    customer: 'Maria Silva',
    product: 'Vestido Upcycling Floral',
    value: 'R$ 299',
    status: 'pending',
    date: '2024-01-15',
    customerImage: 'https://via.placeholder.com/40x40'
  },
  {
    id: '2',
    customer: 'Ana Costa',
    product: 'Blusa Vintage Anos 90',
    value: 'R$ 189',
    status: 'confirmed',
    date: '2024-01-14',
    customerImage: 'https://via.placeholder.com/40x40'
  },
  {
    id: '3',
    customer: 'João Santos',
    product: 'Jaqueta Custom Denim',
    value: 'R$ 450',
    status: 'in_progress',
    date: '2024-01-13',
    customerImage: 'https://via.placeholder.com/40x40'
  },
  {
    id: '4',
    customer: 'Carla Oliveira',
    product: 'Vestido Boho Chic',
    value: 'R$ 320',
    status: 'delivered',
    date: '2024-01-10',
    customerImage: 'https://via.placeholder.com/40x40'
  },
];

const OrderItem = ({ order }: { order: any }) => {
  const router = useRouter();

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'pending': 
        return { 
          color: 'bg-amber-100 text-amber-800', 
          text: 'Pendente',
          icon: 'time-outline'
        };
      case 'confirmed': 
        return { 
          color: 'bg-green-100 text-green-800', 
          text: 'Confirmado',
          icon: 'checkmark-circle-outline'
        };
      case 'in_progress': 
        return { 
          color: 'bg-blue-100 text-blue-800', 
          text: 'Em Produção',
          icon: 'construct-outline'
        };
      case 'delivered': 
        return { 
          color: 'bg-emerald-100 text-emerald-800', 
          text: 'Entregue',
          icon: 'checkmark-done-outline'
        };
      default: 
        return { 
          color: 'bg-gray-100 text-gray-800', 
          text: 'Status',
          icon: 'help-outline'
        };
    }
  };

  const statusConfig = getStatusConfig(order.status);

  return (
    <TouchableOpacity 
      className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
      onPress={() => router.push(`/seller-dashboard/orders/${order.id}`)}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 bg-gray-200 rounded-full mr-3 items-center justify-center">
            <Text className="text-sm font-semibold text-gray-600">
              {order.customer.split(' ').map(name => name[0]).join('')}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="font-semibold text-text">{order.customer}</Text>
            <Text className="text-sm text-text-secondary">{order.date}</Text>
          </View>
        </View>
        <Text className="font-bold text-primary">{order.value}</Text>
      </View>

      <Text className="text-sm text-text-secondary mb-3" numberOfLines={1}>
        {order.product}
      </Text>

      <View className="flex-row items-center justify-between">
        <View className={`px-3 py-1 rounded-full ${statusConfig.color} flex-row items-center`}>
          <Ionicons name={statusConfig.icon as any} size={14} color="currentColor" />
          <Text className="text-xs font-medium ml-1">{statusConfig.text}</Text>
        </View>
        
        <View className="flex-row items-center">
          <TouchableOpacity className="bg-primary/10 px-3 py-1 rounded-lg mr-2">
            <Text className="text-primary text-xs font-medium">Chat</Text>
          </TouchableOpacity>
          <Ionicons name="chevron-forward" size={16} color="#6B7280" />
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default function SellerOrders() {
  const router = useRouter();
  
  const ordersByStatus = {
    pending: mockOrders.filter(order => order.status === 'pending').length,
    confirmed: mockOrders.filter(order => order.status === 'confirmed').length,
    in_progress: mockOrders.filter(order => order.status === 'in_progress').length,
    delivered: mockOrders.filter(order => order.status === 'delivered').length,
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-6 bg-white border-b border-gray-100">
        <Text className="text-2xl font-bold text-text mb-1">Pedidos Recebidos</Text>
        <Text className="text-text-secondary">{mockOrders.length} pedidos no total</Text>
      </View>

      {/* Stats Cards */}
      <View className="px-4 py-4">
        <View className="flex-row gap-2 mb-4">
          <View className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
            <Text className="text-2xl font-bold text-amber-600 mb-1">{ordersByStatus.pending}</Text>
            <Text className="text-xs text-text-secondary">Pendentes</Text>
          </View>
          <View className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
            <Text className="text-2xl font-bold text-green-600 mb-1">{ordersByStatus.confirmed}</Text>
            <Text className="text-xs text-text-secondary">Confirmados</Text>
          </View>
          <View className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
            <Text className="text-2xl font-bold text-blue-600 mb-1">{ordersByStatus.in_progress}</Text>
            <Text className="text-xs text-text-secondary">Em Produção</Text>
          </View>
          <View className="flex-1 bg-white rounded-xl p-3 shadow-sm border border-gray-100">
            <Text className="text-2xl font-bold text-emerald-600 mb-1">{ordersByStatus.delivered}</Text>
            <Text className="text-xs text-text-secondary">Entregues</Text>
          </View>
        </View>
      </View>

      {/* Filter Bar */}
      <View className="px-4 pb-4">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2">
            <TouchableOpacity className="bg-primary rounded-full px-4 py-2">
              <Text className="text-white text-sm font-medium">Todos</Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-gray-100 rounded-full px-4 py-2">
              <Text className="text-gray-700 text-sm font-medium">Pendentes</Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-gray-100 rounded-full px-4 py-2">
              <Text className="text-gray-700 text-sm font-medium">Confirmados</Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-gray-100 rounded-full px-4 py-2">
              <Text className="text-gray-700 text-sm font-medium">Em Produção</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {/* Orders List */}
      <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
        {mockOrders.map((order) => (
          <OrderItem key={order.id} order={order} />
        ))}

        {/* Empty State */}
        {mockOrders.length === 0 && (
          <View className="flex-1 items-center justify-center py-12">
            <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="receipt-outline" size={32} color="#9CA3AF" />
            </View>
            <Text className="text-xl font-semibold text-text mb-2">Nenhum pedido ainda</Text>
            <Text className="text-text-secondary text-center mb-6 px-8">
              Seus pedidos aparecerão aqui quando os clientes comprarem seus produtos
            </Text>
            <TouchableOpacity 
              className="bg-primary rounded-xl px-6 py-3"
              onPress={() => router.push('/seller-dashboard/products')}
            >
              <Text className="text-white font-medium">Ver Meus Produtos</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
} 