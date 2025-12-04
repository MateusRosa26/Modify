import React, { memo } from 'react';
import { View, Text, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface SalesFunnelData {
  store_views: number;
  product_views: number;
  cart_adds: number;
  order_reviews: number;
  sales_completed: number;
  funnel_percentages: {
    store_to_product: number;
    product_to_cart: number;
    cart_to_review: number;
    review_to_sale: number;
  };
}

interface SalesFunnelChartProps {
  data: SalesFunnelData;
  periodComparison?: {
    previous_period: SalesFunnelData;
    growth_percentage: number;
  };
}

export const SalesFunnelChart = memo(function SalesFunnelChart({ data, periodComparison }: SalesFunnelChartProps) {
  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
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

  const getTrendBackgroundColor = (current: number, previous: number) => {
    if (current > previous) return 'bg-success-100';
    if (current < previous) return 'bg-error-100';
    return 'bg-neutral-100';
  };

  const getTrendTextColor = (current: number, previous: number) => {
    if (current > previous) return 'text-success-800';
    if (current < previous) return 'text-error-800';
    return 'text-neutral-700';
  };

  const funnelSteps = [
    {
      id: 'store_views',
      title: 'Visitas à Loja',
      value: data.store_views,
      percentage: 100,
      icon: 'storefront-outline',
      color: '#7EBFE6', // Cor chart do Tailwind
      description: 'Acessos à sua loja'
    },
    {
      id: 'product_views',
      title: 'Visualizações de Produtos',
      value: data.product_views,
      percentage: data.funnel_percentages.store_to_product,
      icon: 'eye-outline',
      color: '#7EBFE6', // Cor chart do Tailwind
      description: 'Cliques em produtos'
    },
    {
      id: 'cart_adds',
      title: 'Adicionados ao Carrinho',
      value: data.cart_adds,
      percentage: data.funnel_percentages.product_to_cart,
      icon: 'cart-outline',
      color: '#7EBFE6', // Cor chart do Tailwind
      description: 'Produtos adicionados'
    },
    {
      id: 'order_reviews',
      title: 'Revisões de Pedido',
      value: data.order_reviews,
      percentage: data.funnel_percentages.cart_to_review,
      icon: 'document-text-outline',
      color: '#7EBFE6', // Cor chart do Tailwind
      description: 'Chegaram ao checkout'
    },
    {
      id: 'sales_completed',
      title: 'Vendas Concluídas',
      value: data.sales_completed,
      percentage: data.funnel_percentages.review_to_sale,
      icon: 'checkmark-circle-outline',
      color: '#7EBFE6', // Cor chart do Tailwind
      description: 'Pedidos finalizados'
    }
  ];

  return (
    <View className="bg-cardBg-primary rounded-xl p-4 mb-4 border border-neutral-100">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-text-primary">Funil de Vendas</Text>
        <View className="flex-row items-center">
          <Text className="text-sm text-text-secondary">Jornada do Cliente</Text>
        </View>
      </View>

      {/* Funil Visual */}
      <View className="mb-4">
        {funnelSteps.map((step, index) => {
          const isLast = index === funnelSteps.length - 1;
          const previousStep = index > 0 ? funnelSteps[index - 1] : null;
          const previousValue = periodComparison?.previous_period?.[step.id as keyof SalesFunnelData] as number || 0;
          const currentValue = step.value;
          const trendIcon = getTrendIcon(currentValue, previousValue);
          const trendColor = getTrendColor(currentValue, previousValue);
          const trendBackgroundColor = getTrendBackgroundColor(currentValue, previousValue);
          const trendTextColor = getTrendTextColor(currentValue, previousValue);

          return (
            <View key={step.id} className="mb-3">
              {/* Linha de Conexão */}
              {!isLast && (
                <View className="absolute left-6 top-12 w-0.5 h-8 bg-neutral-200 z-0" />
              )}
              
              {/* Card do Passo */}
              <View className="flex-row items-center bg-white rounded-lg p-3 border border-neutral-100">
                {/* Ícone */}
                <View 
                  className="w-12 h-12 rounded-full items-center justify-center mr-3"
                  style={{ backgroundColor: 'transparent' }}
                >
                  <Ionicons name={step.icon as any} size={28} color="#000000" />
                </View>

                {/* Conteúdo */}
                <View className="flex-1">
                  <View className="flex-row items-center justify-between mb-1">
                    <Text className="font-semibold text-text-primary">{step.title}</Text>
                    <View className="flex-row items-center">
                      <Text className="text-lg font-bold text-text-primary mr-2">
                        {formatNumber(step.value)}
                      </Text>
                      {periodComparison && (
                        <Ionicons 
                          name={trendIcon as any} 
                          size={16} 
                          color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                        />
                      )}
                    </View>
                  </View>
                  
                  <Text className="text-sm text-text-secondary mb-2">{step.description}</Text>
                  
                  {/* Barra de Progresso */}
                  <View className="flex-row items-center">
                    <View className="flex-1 bg-neutral-200 rounded-full h-2 mr-3">
                      <View
                        className="h-2 rounded-full"
                        style={{
                          width: `${Math.min(step.percentage, 100)}%`,
                          backgroundColor: step.color,
                        }}
                      />
                    </View>
                    <Text className="text-sm font-medium text-text-primary">
                      {formatPercentage(step.percentage)}
                    </Text>
                  </View>

                  {/* Comparativo com período anterior */}
                  {periodComparison && (
                    <View className={`mt-2 ${trendBackgroundColor} rounded-full px-3 py-1.5 self-start`}>
                      <Text className={`text-xs font-bold ${trendTextColor} text-center`}>
                        {currentValue > previousValue 
                          ? `${formatNumber(Math.abs(currentValue - previousValue))} acima do período anterior`
                          : currentValue < previousValue
                          ? `${formatNumber(Math.abs(currentValue - previousValue))} abaixo do período anterior`
                          : 'igual ao período anterior'}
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
