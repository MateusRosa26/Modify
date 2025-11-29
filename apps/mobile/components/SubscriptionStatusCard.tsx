import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSubscriptionManagement } from '../hooks/use-subscription-management';

// Otimização: Carregar ícone uma vez fora do componente
const PECA_UNICA_ICON = require("../assets/Icons/Cadastro de Produto/Peca Unica.webp");

interface SubscriptionStatusCardProps {
  onPress?: () => void;
}

export const SubscriptionStatusCard: React.FC<SubscriptionStatusCardProps> = ({ onPress }) => {
  const router = useRouter();
  const { currentSubscription, isLoadingSubscription } = useSubscriptionManagement();

  const getPlanInfo = (planSlug: string) => {
    const plans = {
      'free': {
        name: 'Free',
        color: 'text-neutral-600',
        bgColor: 'bg-neutral-100',
        icon: 'gift-outline' as const,
        description: 'Plano gratuito'
      },
      'plus': {
        name: 'Plus',
        color: 'text-info-600',
        bgColor: 'bg-info-100',
        icon: 'star-outline' as const,
        description: 'Plano intermediário'
      },
      'premium': {
        name: 'Pro',
        color: 'text-brand-600',
        bgColor: 'bg-brand-100',
        icon: 'diamond-outline' as const,
        description: 'Plano premium'
      },
      'pro': {
        name: 'Pro',
        color: 'text-brand-600',
        bgColor: 'bg-brand-100',
        icon: 'diamond-outline' as const,
        description: 'Plano premium'
      }
    };
    return plans[planSlug as keyof typeof plans] || plans.free;
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push('/seller-dashboard/subscription-management');
    }
  };

  if (isLoadingSubscription) {
    return (
      <View className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="w-8 h-8 bg-neutral-200 rounded-lg items-center justify-center mr-3">
              <Ionicons name="time-outline" size={16} color="#9CA3AF" />
            </View>
            <View>
              <Text className="text-sm font-medium text-text-secondary">Carregando...</Text>
              <Text className="text-xs text-text-muted">Verificando assinatura</Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  const planSlug = currentSubscription?.plan?.slug || 'free';
  const planInfo = getPlanInfo(planSlug);
  const isActive = currentSubscription?.status === 'active';
  const isCancelled = currentSubscription?.status === 'cancelled';

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100"
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <View className={`w-8 h-8 ${planInfo.bgColor} rounded-lg items-center justify-center mr-3`}>
            {(planSlug === 'premium' || planSlug === 'pro') ? (
              <Image
                source={PECA_UNICA_ICON}
                style={{ 
                  width: 32, 
                  height: 32,
                  tintColor: '#F87B2B'
                }}
                resizeMode="contain"
              />
            ) : (
              <Ionicons 
                name={planInfo.icon} 
                size={16} 
                color={planInfo.color === 'text-neutral-600' ? '#737373' : 
                       planInfo.color === 'text-info-600' ? '#2563EB' : 
                       '#F87B2B'} 
              />
            )}
          </View>
          <View className="flex-1">
            <View className="flex-row items-center">
              <Text className="text-sm font-medium text-text-secondary">
                Plano Atual
              </Text>
              {isCancelled && (
                <View className="ml-2 bg-warning-100 px-2 py-1 rounded-full">
                  <Text className="text-xs text-warning-800 font-medium">
                    Cancelado
                  </Text>
                </View>
              )}
            </View>
            <Text className={`text-lg font-bold ${planInfo.color}`}>
              {planInfo.name}
            </Text>
            <Text className="text-xs text-text-muted">
              {planInfo.description}
            </Text>
          </View>
        </View>
        
        <View className="flex-row items-center">
          <Ionicons 
            name="chevron-forward" 
            size={16} 
            color="#9CA3AF" 
          />
        </View>
      </View>

      {/* Informações adicionais para planos pagos */}
      {currentSubscription && planSlug !== 'free' && (
        <View className="mt-3 pt-3 border-t border-neutral-100">
          <View className="flex-row justify-between items-center">
            <Text className="text-xs text-text-muted">
              {isActive ? 'Renovação automática' : 'Status'}
            </Text>
            <Text className={`text-xs font-medium ${
              isActive ? 'text-success-600' : 'text-warning-600'
            }`}>
              {isActive ? 'Ativa' : 'Cancelada'}
            </Text>
          </View>
          
          {currentSubscription.end_date && (
            <View className="flex-row justify-between items-center mt-1">
              <Text className="text-xs text-text-muted">
                {isActive ? 'Próxima cobrança' : 'Expira em'}
              </Text>
              <Text className="text-xs text-text-secondary">
                {new Date(currentSubscription.end_date).toLocaleDateString('pt-BR')}
              </Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};
