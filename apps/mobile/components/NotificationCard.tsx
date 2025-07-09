import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Notification } from '../mock/types/user';

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead?: (notificationId: string) => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onMarkAsRead,
}) => {
  const router = useRouter();

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'order_update':
        return { name: 'bag-outline', color: '#7A8450' };
      case 'shipping_update':
        return { name: 'car-outline', color: '#3B82F6' };
      case 'payment_received':
        return { name: 'card-outline', color: '#10B981' };
      case 'promotion':
        return { name: 'pricetag-outline', color: '#F59E0B' };
      case 'review_request':
        return { name: 'star-outline', color: '#EF4444' };
      case 'support_response':
        return { name: 'chatbubble-outline', color: '#8B5CF6' };
      default:
        return { name: 'notifications-outline', color: '#6B7280' };
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Agora há pouco';
    } else if (diffInHours < 24) {
      return `há ${diffInHours}h`;
    } else if (diffInHours < 48) {
      return 'Ontem';
    } else {
      return date.toLocaleDateString('pt-BR');
    }
  };

  const handlePress = () => {
    if (!notification.read && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }
    
    if (notification.actionUrl) {
      router.push(notification.actionUrl);
    }
  };

  const iconData = getTypeIcon(notification.type);

  return (
    <TouchableOpacity
      onPress={handlePress}
      className={`bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100 ${
        !notification.read ? 'bg-blue-50' : ''
      }`}
    >
      <View className="flex-row items-start">
        {/* Ícone */}
        <View className="mr-3 mt-1">
          <View className={`w-10 h-10 rounded-full items-center justify-center ${
            !notification.read ? 'bg-blue-100' : 'bg-gray-100'
          }`}>
            <Ionicons name={iconData.name as any} size={20} color={iconData.color} />
          </View>
          {!notification.read && (
            <View className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full" />
          )}
        </View>

        {/* Conteúdo */}
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <Text className={`text-base font-semibold ${
              !notification.read ? 'text-primary' : 'text-gray-700'
            }`} numberOfLines={1}>
              {notification.title}
            </Text>
            <Text className="text-gray-500 text-xs">
              {formatTimestamp(notification.timestamp)}
            </Text>
          </View>
          
          <Text className={`text-sm leading-5 ${
            !notification.read ? 'text-gray-700' : 'text-gray-600'
          }`} numberOfLines={3}>
            {notification.message}
          </Text>
        </View>

        {/* Imagem (se houver) */}
        {notification.imageUrl && (
          <View className="ml-3">
            <Image
              source={{ uri: notification.imageUrl }}
              className="w-12 h-12 rounded-lg"
            />
          </View>
        )}
      </View>

      {/* Ação */}
      {notification.actionUrl && (
        <View className="mt-3 pt-3 border-t border-gray-100">
          <View className="flex-row items-center">
            <Ionicons name="arrow-forward-outline" size={16} color="#7A8450" />
            <Text className="text-primary text-sm font-medium ml-2">
              {notification.type === 'order_update' ? 'Ver Pedido' :
               notification.type === 'shipping_update' ? 'Rastrear Envio' :
               notification.type === 'promotion' ? 'Ver Oferta' :
               notification.type === 'review_request' ? 'Avaliar Produto' :
               notification.type === 'support_response' ? 'Ver Resposta' :
               'Ver Detalhes'}
            </Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}; 