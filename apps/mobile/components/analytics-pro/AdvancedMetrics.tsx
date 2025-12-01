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
      case 'retention_rate':
        return 'people-outline';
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
      case 'retention_rate':
        return 'Taxa de Retenção';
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
      case 'retention_rate':
        return 'Clientes que continuam comprando';
      case 'loyal_customers_revenue':
        return 'Receita gerada por clientes fiéis';
      case 'loyal_customers_percentage':
        return 'Percentual da receita de clientes fiéis';
      default:
        return 'Descrição da métrica';
    }
  };

  const getRetentionLevel = (churnRate: number) => {
    if (churnRate <= 20) return 'success';
    if (churnRate <= 40) return 'warning';
    if (churnRate <= 60) return 'error';
    return 'error';
  };

  const retentionRate = 100 - data.churn_rate;
  const previousRetentionRate = periodComparison?.previous_period ? 100 - periodComparison.previous_period.churn_rate : 0;

  const metrics = [
    {
      key: 'cart_abandonment',
      value: data.cart_abandonment,
      format: 'percentage',
      icon: getMetricIcon('cart_abandonment'),
      title: getMetricTitle('cart_abandonment'),
      description: getMetricDescription('cart_abandonment'),
      color: getMetricColor('cart_abandonment', data.cart_abandonment)
    },
    {
      key: 'repeat_customers',
      value: data.repeat_customers,
      format: 'percentage',
      icon: getMetricIcon('repeat_customers'),
      title: getMetricTitle('repeat_customers'),
      description: getMetricDescription('repeat_customers'),
      color: getMetricColor('repeat_customers', data.repeat_customers)
    },
    {
      key: 'churn_rate',
      value: data.churn_rate,
      format: 'percentage',
      icon: getMetricIcon('churn_rate'),
      title: getMetricTitle('churn_rate'),
      description: getMetricDescription('churn_rate'),
      color: getMetricColor('churn_rate', data.churn_rate)
    },
    {
      key: 'retention_rate',
      value: retentionRate,
      format: 'percentage',
      icon: getMetricIcon('retention_rate'),
      title: getMetricTitle('retention_rate'),
      description: getMetricDescription('retention_rate'),
      color: getRetentionLevel(data.churn_rate),
      previousValue: previousRetentionRate,
      churnRate: data.churn_rate
    },
    {
      key: 'loyal_customers_revenue',
      value: data.loyal_customers_revenue,
      format: 'currency',
      icon: getMetricIcon('loyal_customers_revenue'),
      title: getMetricTitle('loyal_customers_revenue'),
      description: getMetricDescription('loyal_customers_revenue'),
      color: getMetricColor('loyal_customers_percentage', data.loyal_customers_percentage)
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
          <Text className="text-sm text-text-secondary">Métricas PRO</Text>
        </View>
      </View>

      <View>
        {metrics.map((metric, index) => {
          const previousValue = metric.previousValue !== undefined 
            ? metric.previousValue 
            : (periodComparison?.previous_period?.[metric.key as keyof AdvancedMetricsData] as number || 0);
          const currentValue = metric.value;
          const trendIcon = getTrendIcon(currentValue, previousValue);
          const trendColor = getTrendColor(currentValue, previousValue);

          return (
            <View key={metric.key} className={`${getColorClasses(metric.color)} rounded-lg p-3 border-2 ${index < metrics.length - 1 ? 'mb-4' : ''}`} style={{ borderColor: '#FFA36880' }}>
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1">
                  <View className="w-10 h-10 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                    <Ionicons name={metric.icon as any} size={24} color="#000000" />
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
                  {metric.key === 'retention_rate' && metric.churnRate !== undefined && (
                    <Text className="text-sm text-text-secondary">
                      (Churn: {formatPercentage(metric.churnRate)})
                    </Text>
                  )}
                  {(periodComparison || metric.previousValue !== undefined) && (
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
            </View>
          );
        })}
      </View>
    </View>
  );
});
