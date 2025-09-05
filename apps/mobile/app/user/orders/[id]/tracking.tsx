import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useOrder } from '../../../../hooks/use-orders-supabase';

interface TrackingEvent {
  id: string;
  timestamp: string;
  location: string;
  status: string;
  description: string;
}

export default function OrderTracking() {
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
      <View className="flex-1 bg-background items-center justify-center">
        <Text className="text-gray-500">Pedido não encontrado</Text>
      </View>
    );
  }

  // Mock tracking events - in real app, this would come from API
  const trackingEvents: TrackingEvent[] = [
    {
      id: '1',
      timestamp: '2024-01-15T10:30:00Z',
      location: 'São Paulo, SP',
      status: 'Saiu para entrega',
      description: 'Pedido saiu para entrega e está a caminho do destinatário'
    },
    {
      id: '2',
      timestamp: '2024-01-15T08:15:00Z',
      location: 'Centro de Distribuição - São Paulo',
      status: 'Em trânsito',
      description: 'Pedido chegou ao centro de distribuição'
    },
    {
      id: '3',
      timestamp: '2024-01-14T16:45:00Z',
      location: 'Origem - Atelier Designer',
      status: 'Postado',
      description: 'Pedido foi postado pelo remetente'
    },
    {
      id: '4',
      timestamp: '2024-01-14T14:20:00Z',
      location: 'Atelier Designer',
      status: 'Preparando envio',
      description: 'Pedido foi embalado e está sendo preparado para envio'
    },
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'saiu para entrega':
        return 'car-outline';
      case 'em trânsito':
        return 'swap-horizontal-outline';
      case 'postado':
        return 'checkmark-circle-outline';
      case 'preparando envio':
        return 'cube-outline';
      default:
        return 'ellipse-outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'saiu para entrega':
        return '#3B82F6';
      case 'em trânsito':
        return '#F59E0B';
      case 'postado':
        return '#22C55E';
      case 'preparando envio':
        return '#8B5CF6';
      default:
        return '#6B7280';
    }
  };

  return (
    <ScrollView 
      className="flex-1 bg-background"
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
              Rastreamento
            </Text>
          </View>
          <TouchableOpacity onPress={handleRefresh}>
            <Ionicons name="refresh-outline" size={24} color="#7A8450" />
          </TouchableOpacity>
        </View>

        {/* Order info */}
        <View className="bg-gray-50 rounded-xl p-4">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-gray-600 text-sm">Pedido</Text>
            <Text className="text-black font-bold">
              #{order.id.slice(-6)}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-600 text-sm">Código de rastreamento</Text>
            <Text className="text-primary font-mono text-sm">
              {order.trackingNumber}
            </Text>
          </View>
        </View>
      </View>

      <View className="px-5 py-6">
        {/* Current Status */}
        <View className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <View className="flex-row items-center mb-3">
            <View 
              className="w-12 h-12 rounded-full items-center justify-center mr-4"
              style={{ backgroundColor: getStatusColor(trackingEvents[0].status) + '20' }}
            >
              <Ionicons 
                name={getStatusIcon(trackingEvents[0].status)} 
                size={24} 
                color={getStatusColor(trackingEvents[0].status)} 
              />
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold text-primary">
                {trackingEvents[0].status}
              </Text>
              <Text className="text-gray-600 text-sm">
                {trackingEvents[0].location}
              </Text>
            </View>
          </View>
          <Text className="text-gray-700 mb-2">
            {trackingEvents[0].description}
          </Text>
          <Text className="text-gray-500 text-sm">
            {formatDate(trackingEvents[0].timestamp)}
          </Text>
        </View>

        {/* Delivery Estimate */}
        {order.estimatedDelivery && (
          <View className="bg-blue-50 rounded-xl p-4 mb-6 border border-blue-200">
            <View className="flex-row items-center mb-2">
              <Ionicons name="calendar-outline" size={20} color="#3B82F6" />
              <Text className="text-blue-800 font-semibold ml-2">
                Previsão de Entrega
              </Text>
            </View>
            <Text className="text-blue-700 text-base">
              {new Date(order.estimatedDelivery).toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              })}
            </Text>
          </View>
        )}

        {/* Tracking History */}
        <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <Text className="text-lg font-bold text-primary mb-4">
            Histórico de Rastreamento
          </Text>
          
          {trackingEvents.map((event, index) => (
            <View key={event.id} className="flex-row items-start mb-4 last:mb-0">
              {/* Timeline indicator */}
              <View className="items-center mr-4">
                <View 
                  className="w-8 h-8 rounded-full items-center justify-center"
                  style={{ backgroundColor: getStatusColor(event.status) + '20' }}
                >
                  <Ionicons 
                    name={getStatusIcon(event.status)} 
                    size={16} 
                    color={getStatusColor(event.status)} 
                  />
                </View>
                {index < trackingEvents.length - 1 && (
                  <View 
                    className="w-0.5 h-8 mt-2"
                    style={{ backgroundColor: '#E5E7EB' }}
                  />
                )}
              </View>

              {/* Event content */}
              <View className="flex-1">
                <View className="flex-row items-center justify-between mb-1">
                  <Text className="font-semibold text-primary">
                    {event.status}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    {formatDate(event.timestamp)}
                  </Text>
                </View>
                <Text className="text-sm text-gray-600 mb-1">
                  {event.location}
                </Text>
                <Text className="text-sm text-gray-500">
                  {event.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View className="mt-6 space-y-3">
          <TouchableOpacity
            onPress={() => router.push(`/user/orders/${order.id}/support`)}
            className="bg-primary flex-row items-center justify-center py-4 rounded-xl"
          >
            <Ionicons name="chatbubble-outline" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">
              Precisa de Ajuda?
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push(`/user/orders/${order.id}/status`)}
            className="bg-gray-600 flex-row items-center justify-center py-4 rounded-xl"
          >
            <Ionicons name="information-circle-outline" size={20} color="white" />
            <Text className="text-white font-semibold ml-2">
              Ver Status Completo
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
} 