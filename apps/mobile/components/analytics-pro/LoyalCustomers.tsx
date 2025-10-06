import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface LoyalCustomersData {
  loyal_customers_revenue: number;
  loyal_customers_percentage: number;
  repeat_customers: number;
  churn_rate: number;
  total_revenue: number;
  total_customers: number;
}

interface LoyalCustomersProps {
  data: LoyalCustomersData;
  periodComparison?: {
    previous_period: LoyalCustomersData;
    growth_percentage: number;
  };
}

export function LoyalCustomers({ data, periodComparison }: LoyalCustomersProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    if (typeof value !== 'number' || isNaN(value)) return '0.0%';
    return `${value.toFixed(1)}%`;
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const getTrendIcon = (current: number, previous: number) => {
    if (current > previous) return 'trending-up';
    if (current < previous) return 'trending-down';
    return 'remove';
  };

  const getTrendColor = (current: number, previous: number) => {
    if (current > previous) return 'text-success-600';
    if (current < previous) return 'text-error-600';
    return 'text-neutral-500';
  };

  const getLoyaltyLevel = (percentage: number) => {
    if (percentage >= 50) return { level: 'Excelente', color: 'success', icon: 'trophy' };
    if (percentage >= 30) return { level: 'Bom', color: 'warning', icon: 'star' };
    if (percentage >= 15) return { level: 'Regular', color: 'error', icon: 'alert-circle' };
    return { level: 'Baixo', color: 'error', icon: 'warning' };
  };

  const getRetentionLevel = (churnRate: number) => {
    if (churnRate <= 20) return { level: 'Excelente', color: 'success', icon: 'checkmark-circle' };
    if (churnRate <= 40) return { level: 'Bom', color: 'warning', icon: 'star' };
    if (churnRate <= 60) return { level: 'Regular', color: 'error', icon: 'alert-circle' };
    return { level: 'Crítico', color: 'error', icon: 'warning' };
  };

  const loyaltyLevel = getLoyaltyLevel(data.loyal_customers_percentage);
  const retentionLevel = getRetentionLevel(data.churn_rate);
  const newCustomersRevenue = data.total_revenue - data.loyal_customers_revenue;
  const newCustomersPercentage = data.total_revenue > 0 ? (newCustomersRevenue / data.total_revenue) * 100 : 0;

  const getColorClasses = (color: string) => {
    return 'bg-white border-neutral-200';
  };

  const getTextColor = (color: string) => {
    switch (color) {
      case 'success':
        return 'text-success-700';
      case 'warning':
        return 'text-warning-700';
      case 'error':
        return 'text-error-700';
      default:
        return 'text-primary-700';
    }
  };

  return (
    <View className="bg-cardBg-primary rounded-xl p-4 mb-4 border border-neutral-100">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-text-primary">Clientes Fiéis</Text>
        <View className="flex-row items-center">
          <Ionicons name="heart-outline" size={20} color="#3b82f6" />
          <Text className="text-sm text-text-secondary ml-2">Fidelização</Text>
        </View>
      </View>

      {/* Métricas Principais */}
      <View className="space-y-3 mb-4">
        {/* Receita de Clientes Fiéis */}
        <View className={`${getColorClasses(loyaltyLevel.color)} rounded-lg p-3 border-2`} style={{ borderColor: '#FFA36880' }}>
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                <Ionicons name="cash-outline" size={20} color="#3b82f6" />
              </View>
              <View>
                <Text className="font-semibold text-text-primary">Receita de Clientes Fiéis</Text>
                <Text className="text-xs text-text-secondary">Receita gerada por clientes recorrentes</Text>
              </View>
            </View>
            
            <View className="items-end">
              <Text className="text-xl font-bold text-text-primary">
                {formatCurrency(data.loyal_customers_revenue)}
              </Text>
              <Text className="text-sm font-semibold text-text-primary">
                {formatPercentage(data.loyal_customers_percentage)} do total
              </Text>
              {periodComparison && (
                <View className="flex-row items-center mt-1">
                  <Ionicons 
                    name={getTrendIcon(data.loyal_customers_revenue, periodComparison.previous_period.loyal_customers_revenue) as any} 
                    size={14} 
                    color={getTrendIcon(data.loyal_customers_revenue, periodComparison.previous_period.loyal_customers_revenue) === 'trending-up' ? '#10b981' : '#ef4444'} 
                  />
                  <Text className={`text-xs font-medium ml-1 ${
                    getTrendColor(data.loyal_customers_revenue, periodComparison.previous_period.loyal_customers_revenue)
                  }`}>
                    {data.loyal_customers_revenue > periodComparison.previous_period.loyal_customers_revenue ? '+' : ''}
                    {formatCurrency(data.loyal_customers_revenue - periodComparison.previous_period.loyal_customers_revenue)}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Nível de Fidelização */}
          <View className="bg-white rounded-lg p-2 mt-2">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name={loyaltyLevel.icon as any} size={16} color={loyaltyLevel.color === 'success' ? '#10b981' : loyaltyLevel.color === 'warning' ? '#f59e0b' : '#ef4444'} />
                <Text className={`text-sm font-medium ml-2 ${getTextColor(loyaltyLevel.color)}`}>
                  Nível de Fidelização: {loyaltyLevel.level}
                </Text>
              </View>
              <Text className="text-xs text-text-secondary">
                {formatPercentage(data.loyal_customers_percentage)} da receita
              </Text>
            </View>
          </View>
        </View>

        {/* Taxa de Retenção */}
        <View className={`${getColorClasses(retentionLevel.color)} rounded-lg p-3 border-2`} style={{ borderColor: '#FFA36880' }}>
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                <Ionicons name="people-outline" size={20} color="#3b82f6" />
              </View>
              <View>
                <Text className="font-semibold text-text-primary">Taxa de Retenção</Text>
                <Text className="text-xs text-text-secondary">Clientes que continuam comprando</Text>
              </View>
            </View>
            
            <View className="items-end">
              <Text className="text-xl font-bold text-text-primary">
                {formatPercentage(100 - data.churn_rate)}
              </Text>
              <Text className="text-sm text-text-secondary">
                (Churn: {formatPercentage(data.churn_rate)})
              </Text>
            </View>
          </View>

          {/* Nível de Retenção */}
          <View className="bg-white rounded-lg p-2 mt-2">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name={retentionLevel.icon as any} size={16} color={retentionLevel.color === 'success' ? '#10b981' : retentionLevel.color === 'warning' ? '#f59e0b' : '#ef4444'} />
                <Text className={`text-sm font-medium ml-2 ${getTextColor(retentionLevel.color)}`}>
                  Retenção: {retentionLevel.level}
                </Text>
              </View>
              <Text className="text-xs text-text-secondary">
                {formatPercentage(data.churn_rate)} de churn
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Análise Comparativa */}
      <View className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-3 mb-4">
        <Text className="text-sm font-semibold text-primary-800 mb-3">Análise Comparativa</Text>
        <View className="space-y-2">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-primary-700">Clientes Fiéis</Text>
            <Text className="text-sm font-semibold text-primary-800">
              {formatCurrency(data.loyal_customers_revenue)} ({formatPercentage(data.loyal_customers_percentage)})
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-primary-700">Novos Clientes</Text>
            <Text className="text-sm font-semibold text-primary-800">
              {formatCurrency(newCustomersRevenue)} ({formatPercentage(newCustomersPercentage)})
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-primary-700">Total de Receita</Text>
            <Text className="text-sm font-semibold text-primary-800">
              {formatCurrency(data.total_revenue)}
            </Text>
          </View>
        </View>
      </View>

      {/* Recomendações */}
      <View className="bg-primary-50 rounded-lg p-3">
        <Text className="text-sm font-semibold text-primary-800 mb-2">
          💡 Estratégias de Fidelização
        </Text>
        <View className="space-y-1">
          {data.loyal_customers_percentage < 30 && (
            <Text className="text-xs text-primary-700">
              • Implemente programa de fidelidade com pontos e recompensas
            </Text>
          )}
          {data.churn_rate > 40 && (
            <Text className="text-xs text-primary-700">
              • Foque na retenção com follow-up pós-venda
            </Text>
          )}
          <Text className="text-xs text-primary-700">
            • Envie ofertas exclusivas para clientes fiéis
          </Text>
          <Text className="text-xs text-primary-700">
            • Crie conteúdo educativo sobre seus produtos
          </Text>
          <Text className="text-xs text-primary-700">
            • Implemente sistema de avaliações e feedback
          </Text>
        </View>
      </View>
    </View>
  );
}
