import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AdvancedMetricsData {
  cart_abandonment: number;
  repeat_customers: number;
  churn_rate: number;
  loyal_customers_revenue: number;
  loyal_customers_percentage: number;
}

interface AdvancedMetricsProps {
  data: AdvancedMetricsData;
  periodComparison?: {
    previous_period: AdvancedMetricsData;
    growth_percentage: number;
  };
}

export const AdvancedMetrics = memo(function AdvancedMetrics({ data, periodComparison }: AdvancedMetricsProps) {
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

  const getMetricColor = (metric: string, value: number) => {
    switch (metric) {
      case 'cart_abandonment':
        return value > 70 ? 'error' : value > 50 ? 'warning' : 'success';
      case 'repeat_customers':
        return value > 30 ? 'success' : value > 15 ? 'warning' : 'error';
      case 'churn_rate':
        return value < 20 ? 'success' : value < 40 ? 'warning' : 'error';
      case 'loyal_customers_percentage':
        return value > 40 ? 'success' : value > 20 ? 'warning' : 'error';
      default:
        return 'primary';
    }
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'cart_abandonment':
        return 'cart-outline';
      case 'repeat_customers':
        return 'people-outline';
      case 'churn_rate':
        return 'trending-down-outline';
      case 'loyal_customers_revenue':
        return 'cash-outline';
      case 'loyal_customers_percentage':
        return 'heart-outline';
      default:
        return 'analytics-outline';
    }
  };

  const getMetricTitle = (metric: string) => {
    switch (metric) {
      case 'cart_abandonment':
        return 'Abandono de Carrinho';
      case 'repeat_customers':
        return 'Clientes Recorrentes';
      case 'churn_rate':
        return 'Taxa de Churn';
      case 'loyal_customers_revenue':
        return 'Receita de Clientes Fiéis';
      case 'loyal_customers_percentage':
        return '% Clientes Fiéis';
      default:
        return 'Métrica';
    }
  };

  const getMetricDescription = (metric: string) => {
    switch (metric) {
      case 'cart_abandonment':
        return 'Carrinhos abandonados antes da compra';
      case 'repeat_customers':
        return 'Clientes que compraram mais de uma vez';
      case 'churn_rate':
        return 'Clientes que não voltaram a comprar';
      case 'loyal_customers_revenue':
        return 'Receita gerada por clientes fiéis';
      case 'loyal_customers_percentage':
        return 'Percentual da receita de clientes fiéis';
      default:
        return 'Descrição da métrica';
    }
  };

  const getMetricRecommendation = (metric: string, value: number) => {
    switch (metric) {
      case 'cart_abandonment':
        if (value > 70) return 'Considere adicionar frete grátis ou desconto';
        if (value > 50) return 'Melhore o processo de checkout';
        return 'Excelente taxa de abandono!';
      case 'repeat_customers':
        if (value < 15) return 'Implemente programa de fidelidade';
        if (value < 30) return 'Melhore a experiência pós-venda';
        return 'Ótima retenção de clientes!';
      case 'churn_rate':
        if (value > 40) return 'Foque na retenção de clientes';
        if (value > 20) return 'Melhore o atendimento';
        return 'Baixa taxa de churn, parabéns!';
      case 'loyal_customers_percentage':
        if (value < 20) return 'Desenvolva estratégias de fidelização';
        if (value < 40) return 'Invista em relacionamento com clientes';
        return 'Excelente base de clientes fiéis!';
      default:
        return 'Continue monitorando esta métrica';
    }
  };

  const metrics = [
    {
      key: 'cart_abandonment',
      value: data.cart_abandonment,
      format: 'percentage',
      icon: getMetricIcon('cart_abandonment'),
      title: getMetricTitle('cart_abandonment'),
      description: getMetricDescription('cart_abandonment'),
      color: getMetricColor('cart_abandonment', data.cart_abandonment),
      recommendation: getMetricRecommendation('cart_abandonment', data.cart_abandonment)
    },
    {
      key: 'repeat_customers',
      value: data.repeat_customers,
      format: 'percentage',
      icon: getMetricIcon('repeat_customers'),
      title: getMetricTitle('repeat_customers'),
      description: getMetricDescription('repeat_customers'),
      color: getMetricColor('repeat_customers', data.repeat_customers),
      recommendation: getMetricRecommendation('repeat_customers', data.repeat_customers)
    },
    {
      key: 'churn_rate',
      value: data.churn_rate,
      format: 'percentage',
      icon: getMetricIcon('churn_rate'),
      title: getMetricTitle('churn_rate'),
      description: getMetricDescription('churn_rate'),
      color: getMetricColor('churn_rate', data.churn_rate),
      recommendation: getMetricRecommendation('churn_rate', data.churn_rate)
    },
    {
      key: 'loyal_customers_revenue',
      value: data.loyal_customers_revenue,
      format: 'currency',
      icon: getMetricIcon('loyal_customers_revenue'),
      title: getMetricTitle('loyal_customers_revenue'),
      description: getMetricDescription('loyal_customers_revenue'),
      color: getMetricColor('loyal_customers_percentage', data.loyal_customers_percentage),
      recommendation: getMetricRecommendation('loyal_customers_percentage', data.loyal_customers_percentage)
    }
  ];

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
        <Text className="text-lg font-semibold text-text-primary">Analytics Avançadas</Text>
        <View className="flex-row items-center">
          <Ionicons name="analytics-outline" size={20} color="#3b82f6" />
          <Text className="text-sm text-text-secondary ml-2">Métricas PRO</Text>
        </View>
      </View>

      <View className="space-y-3">
        {metrics.map((metric) => {
          const previousValue = periodComparison?.previous_period?.[metric.key as keyof AdvancedMetricsData] as number || 0;
          const currentValue = metric.value;
          const trendIcon = getTrendIcon(currentValue, previousValue);
          const trendColor = getTrendColor(currentValue, previousValue);

          return (
            <View key={metric.key} className={`${getColorClasses(metric.color)} rounded-lg p-3 border-2`} style={{ borderColor: '#FFA36880' }}>
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                    <Ionicons name={metric.icon as any} size={20} color="#3b82f6" />
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-text-primary">{metric.title}</Text>
                    <Text className="text-xs text-text-secondary">{metric.description}</Text>
                  </View>
                </View>
                
                <View className="items-end">
                  <Text className="text-xl font-bold text-text-primary">
                    {metric.format === 'currency' 
                      ? formatCurrency(metric.value)
                      : formatPercentage(metric.value)
                    }
                  </Text>
                  {periodComparison && (
                    <View className="flex-row items-center mt-1">
                      <Ionicons 
                        name={trendIcon as any} 
                        size={14} 
                        color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                      />
                      <Text className={`text-xs font-medium ml-1 ${trendColor}`}>
                        {currentValue > previousValue ? '+' : ''}
                        {metric.format === 'currency' 
                          ? formatCurrency(currentValue - previousValue)
                          : formatPercentage(currentValue - previousValue)
                        }
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Recomendação */}
              <View className="bg-white rounded-lg p-2 mt-2">
                <Text className={`text-xs font-medium ${getTextColor(metric.color)}`}>
                  💡 {metric.recommendation}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Resumo Geral */}
      <View className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-3 mt-4">
        <Text className="text-sm font-semibold text-primary-800 mb-2">Resumo das Métricas</Text>
        <View className="flex-row justify-between">
          <View className="items-center">
            <Text className="text-xs text-primary-600">Abandono</Text>
            <Text className="text-sm font-bold text-primary-800">
              {formatPercentage(data.cart_abandonment)}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-xs text-primary-600">Recorrentes</Text>
            <Text className="text-sm font-bold text-primary-800">
              {formatPercentage(data.repeat_customers)}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-xs text-primary-600">Churn</Text>
            <Text className="text-sm font-bold text-primary-800">
              {formatPercentage(data.churn_rate)}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-xs text-primary-600">Fiéis</Text>
            <Text className="text-sm font-bold text-primary-800">
              {formatPercentage(data.loyal_customers_percentage)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
});
