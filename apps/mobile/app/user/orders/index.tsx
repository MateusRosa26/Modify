import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { OrderCard } from '../../../components/OrderCard';
import { useOrders } from '../../../hooks/use-orders-supabase';
// Tipo mockado removido - implementar com dados reais
import { SafeLayout } from '../../../components/SafeLayout';

const statusFilters = [
  { key: 'all', label: 'Todos', icon: 'list-outline' },
  { key: 'pending', label: 'Pendentes', icon: 'time-outline' },
  { key: 'processing', label: 'Processando', icon: 'build-outline' },
  { key: 'shipped', label: 'Enviados', icon: 'car-outline' },
  { key: 'delivered', label: 'Entregues', icon: 'checkmark-circle-outline' },
  { key: 'cancelled', label: 'Cancelados', icon: 'close-circle-outline' },
];

export default function OrdersList() {
  const router = useRouter();
  const { data: orders = [], isLoading, error, refetch } = useOrders();
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filteredOrders = useMemo(() => {
    if (selectedFilter === 'all') return orders;
    return orders.filter((order: Order) => order.status === selectedFilter);
  }, [orders, selectedFilter]);

  const getOrdersCountByStatus = (status: string) => {
    if (status === 'all') return orders.length;
    return orders.filter((order: Order) => order.status === status).length;
  };

  const renderFilterItem = ({ item }: { item: typeof statusFilters[0] }) => {
    const isSelected = selectedFilter === item.key;
    const count = getOrdersCountByStatus(item.key);
    
    return (
      <TouchableOpacity
        onPress={() => setSelectedFilter(item.key)}
        className={`mr-3 px-4 py-3 rounded-full border flex-row items-center ${
          isSelected 
            ? 'bg-cta border-cta' 
            : 'bg-background-surface border-neutral-200'
        }`}
      >
        <Text className={isSelected ? 'text-white' : 'text-icon-primary'}>
          <Ionicons 
            name={item.icon as any} 
            size={16} 
            color="currentColor" 
          />
        </Text>
        <Text className={`ml-2 font-medium ${
          isSelected ? 'text-white' : 'text-text-primary'
        }`}>
          {item.label}
        </Text>
        {count > 0 && (
          <View className={`ml-2 px-2 py-1 rounded-full ${
            isSelected ? 'bg-white/20' : 'bg-neutral-100'
          }`}>
            <Text className={`text-xs font-bold ${
              isSelected ? 'text-white' : 'text-text-muted'
            }`}>
              {count}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderOrderItem = ({ item }: { item: Order }) => (
    <OrderCard order={item} showReorderButton={true} />
  );

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-background-surface px-5 py-6 border-b border-neutral-100">
        <View className="flex-row items-center justify-center relative">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="absolute left-0"
          >
            <Text className="text-icon-primary">
              <Ionicons name="arrow-back" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
          <Text className="text-xl sm:text-2xl font-bold text-text-primary">Meus Pedidos</Text>
        </View>
        
        {/* Estatísticas rápidas */}
        <View className="flex-row justify-evenly mt-4 sm:mt-6 bg-neutral-50 rounded-xl p-4 sm:p-5">
          <View className="items-center flex-1">
            <Text className="text-xl sm:text-2xl font-bold text-text-primary mb-1">{orders.length}</Text>
            <Text className="text-text-muted text-base sm:text-lg">Total</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-xl sm:text-2xl font-bold text-text-primary mb-1">
              {orders.filter(o => o.status === 'delivered').length}
            </Text>
            <Text className="text-text-muted text-base sm:text-lg">Entregues</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-xl sm:text-2xl font-bold text-text-primary mb-1">
              {orders.filter(o => ['pending', 'processing', 'shipped'].includes(o.status)).length}
            </Text>
            <Text className="text-text-muted text-base sm:text-lg">Em Andamento</Text>
          </View>
        </View>
      </View>

      {/* Filtros */}
      <View className="px-4 sm:px-5 py-3 sm:py-4">
        <FlatList
          data={statusFilters}
          renderItem={renderFilterItem}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 20 }}
        />
      </View>

      {/* Lista de pedidos */}
      <View className="flex-1 px-5">
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 bg-neutral-100 rounded-full items-center justify-center mb-4">
              <Text className="text-icon-secondary">
                <Ionicons name="hourglass-outline" size={32} color="currentColor" />
              </Text>
            </View>
            <Text className="text-xl font-semibold text-text-primary mb-2">
              Carregando pedidos...
            </Text>
            <Text className="text-text-muted text-center">
              Buscando seus pedidos no banco de dados
            </Text>
          </View>
        ) : error ? (
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 bg-red-100 rounded-full items-center justify-center mb-4">
              <Text className="text-red-500">
                <Ionicons name="alert-circle-outline" size={32} color="currentColor" />
              </Text>
            </View>
            <Text className="text-xl font-semibold text-text-primary mb-2">
              Erro ao carregar pedidos
            </Text>
            <Text className="text-text-muted text-center mb-6">
              Não foi possível buscar seus pedidos. Tente novamente.
            </Text>
            <TouchableOpacity 
              onPress={() => refetch()}
              className="bg-cta px-6 py-3 rounded-full"
            >
              <Text className="text-white font-medium">Tentar Novamente</Text>
            </TouchableOpacity>
          </View>
        ) : filteredOrders.length > 0 ? (
          <FlatList
            data={filteredOrders}
            renderItem={renderOrderItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 bg-neutral-100 rounded-full items-center justify-center mb-4">
              <Text className="text-icon-secondary">
                <Ionicons name="bag-outline" size={32} color="currentColor" />
              </Text>
            </View>
            <Text className="text-xl font-semibold text-text-primary mb-2">
              Nenhum pedido encontrado
            </Text>
            <Text className="text-text-muted text-center mb-6">
              {selectedFilter === 'all' 
                ? 'Você ainda não fez nenhum pedido.'
                : `Não há pedidos com status "${statusFilters.find(f => f.key === selectedFilter)?.label}".`
              }
            </Text>
            <TouchableOpacity 
              onPress={() => router.push('/sellers')}
              className="bg-cta px-6 py-3 rounded-full"
            >
              <Text className="text-white font-medium">Começar a Comprar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeLayout>
  );
} 