import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TabCarousel } from './TabCarousel';

interface PeriodData {
  product_views: number;
  store_views: number;
  sales_count: number;
  sales_revenue: number;
  conversion_rate: number;
  avg_ticket: number;
  customer_rating: number;
  pending_balance: number;
}

interface PeriodComparisonData {
  current_period: PeriodData;
  previous_period: PeriodData;
  growth_percentage: number;
  period_type: 'week' | 'month' | 'quarter';
}

interface PeriodComparisonProps {
  data: PeriodComparisonData;
}

export function PeriodComparison({ data }: PeriodComparisonProps) {
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'sales' | 'views' | 'conversion' | 'ticket' | 'rating'>('revenue');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const formatPercentage = (value: number) => {
    if (typeof value !== 'number' || isNaN(value)) return '0.0%';
    return `${value.toFixed(1)}%`;
  };

  const getMetricData = () => {
    switch (selectedMetric) {
      case 'revenue':
        return {
          current: data.current_period.sales_revenue,
          previous: data.previous_period.sales_revenue,
          label: 'Receita',
          icon: 'cash-outline',
          color: '#10b981',
          format: 'currency'
        };
      case 'sales':
        return {
          current: data.current_period.sales_count,
          previous: data.previous_period.sales_count,
          label: 'Vendas',
          icon: 'bag-outline',
          color: '#3b82f6',
          format: 'number'
        };
      case 'views':
        return {
          current: data.current_period.product_views + data.current_period.store_views,
          previous: data.previous_period.product_views + data.previous_period.store_views,
          label: 'Visualizações',
          icon: 'eye-outline',
          color: '#f59e0b',
          format: 'number'
        };
      case 'conversion':
        return {
          current: data.current_period.conversion_rate,
          previous: data.previous_period.conversion_rate,
          label: 'Conversão',
          icon: 'trending-up-outline',
          color: '#8b5cf6',
          format: 'percentage'
        };
      case 'ticket':
        return {
          current: data.current_period.avg_ticket,
          previous: data.previous_period.avg_ticket,
          label: 'Ticket Médio',
          icon: 'receipt-outline',
          color: '#ef4444',
          format: 'currency'
        };
      case 'rating':
        return {
          current: data.current_period.customer_rating,
          previous: data.previous_period.customer_rating,
          label: 'Avaliação',
          icon: 'star-outline',
          color: '#f59e0b',
          format: 'rating'
        };
      default:
        return {
          current: 0,
          previous: 0,
          label: 'Métrica',
          icon: 'analytics-outline',
          color: '#6b7280',
          format: 'number'
        };
    }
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

  const getGrowthPercentage = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const getGrowthLevel = (percentage: number) => {
    if (percentage > 20) return { level: 'Excelente', color: 'success', icon: 'trophy' };
    if (percentage > 10) return { level: 'Bom', color: 'warning', icon: 'star' };
    if (percentage > 0) return { level: 'Positivo', color: 'primary', icon: 'trending-up' };
    if (percentage > -10) return { level: 'Estável', color: 'neutral', icon: 'remove' };
    return { level: 'Negativo', color: 'error', icon: 'trending-down' };
  };

  const metricData = getMetricData();
  const growthPercentage = getGrowthPercentage(metricData.current, metricData.previous);
  const growthLevel = getGrowthLevel(growthPercentage);
  const trendIcon = getTrendIcon(metricData.current, metricData.previous);
  const trendColor = getTrendColor(metricData.current, metricData.previous);

  const formatValue = (value: number, format: string) => {
    switch (format) {
      case 'currency':
        return formatCurrency(value);
      case 'percentage':
        return formatPercentage(value);
      case 'rating':
        if (typeof value !== 'number' || isNaN(value)) return '0.0';
        return value.toFixed(1);
      default:
        return formatNumber(value);
    }
  };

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
      case 'primary':
        return 'text-primary-700';
      default:
        return 'text-neutral-700';
    }
  };

  const getPeriodLabel = () => {
    switch (data.period_type) {
      case 'week':
        return 'semana';
      case 'month':
        return 'mês';
      case 'quarter':
        return 'trimestre';
      default:
        return 'período';
    }
  };

  // Função para obter dados de uma métrica específica
  const getMetricDataForTab = (metric: 'revenue' | 'sales' | 'views' | 'conversion' | 'ticket' | 'rating') => {
    switch (metric) {
      case 'revenue':
        return {
          current: data.current_period.sales_revenue,
          previous: data.previous_period.sales_revenue,
          label: 'Receita',
          icon: 'cash-outline',
          color: '#10b981',
          format: 'currency'
        };
      case 'sales':
        return {
          current: data.current_period.sales_count,
          previous: data.previous_period.sales_count,
          label: 'Vendas',
          icon: 'bag-outline',
          color: '#3b82f6',
          format: 'number'
        };
      case 'views':
        return {
          current: data.current_period.product_views + data.current_period.store_views,
          previous: data.previous_period.product_views + data.previous_period.store_views,
          label: 'Visualizações',
          icon: 'eye-outline',
          color: '#f59e0b',
          format: 'number'
        };
      case 'conversion':
        return {
          current: data.current_period.conversion_rate,
          previous: data.previous_period.conversion_rate,
          label: 'Conversão',
          icon: 'trending-up-outline',
          color: '#8b5cf6',
          format: 'percentage'
        };
      case 'ticket':
        return {
          current: data.current_period.avg_ticket,
          previous: data.previous_period.avg_ticket,
          label: 'Ticket Médio',
          icon: 'receipt-outline',
          color: '#ef4444',
          format: 'currency'
        };
      case 'rating':
        return {
          current: data.current_period.customer_rating,
          previous: data.previous_period.customer_rating,
          label: 'Avaliação',
          icon: 'star-outline',
          color: '#f59e0b',
          format: 'rating'
        };
      default:
        return {
          current: 0,
          previous: 0,
          label: 'Métrica',
          icon: 'analytics-outline',
          color: '#6b7280',
          format: 'number'
        };
    }
  };

  // Componente para aba de Receita
  const RevenueTab = () => {
    const metricData = getMetricDataForTab('revenue');
    const growthPercentage = getGrowthPercentage(metricData.current, metricData.previous);
    const growthLevel = getGrowthLevel(growthPercentage);
    const trendIcon = getTrendIcon(metricData.current, metricData.previous);
    const trendColor = getTrendColor(metricData.current, metricData.previous);

    return (
      <View style={{ flex: 1 }}>
        {/* Métrica Selecionada */}
        <View className={`${getColorClasses(growthLevel.color)} rounded-lg p-4 border-2 mb-4`} style={{ borderColor: '#FFA36880' }}>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                <Ionicons name={metricData.icon as any} size={24} color={metricData.color} />
              </View>
              <View>
                <Text className="font-semibold text-text-primary">{metricData.label}</Text>
                <Text className="text-xs text-text-secondary">
                  Comparativo com {getPeriodLabel()} anterior
                </Text>
              </View>
            </View>
            
            <View className="items-end">
              <Text className="text-2xl font-bold text-text-primary">
                {formatValue(metricData.current, metricData.format)}
              </Text>
              <View className="flex-row items-center mt-1">
                <Ionicons 
                  name={trendIcon as any} 
                  size={16} 
                  color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                />
                <Text className={`text-sm font-medium ml-1 ${trendColor}`}>
                  {formatPercentage(Math.abs(growthPercentage))}
                </Text>
              </View>
            </View>
          </View>

          {/* Nível de Crescimento */}
          <View className="bg-white rounded-lg p-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name={growthLevel.icon as any} size={16} color={growthLevel.color === 'success' ? '#10b981' : growthLevel.color === 'warning' ? '#f59e0b' : growthLevel.color === 'error' ? '#ef4444' : '#6b7280'} />
                <Text className={`text-sm font-medium ml-2 ${getTextColor(growthLevel.color)}`}>
                  Crescimento: {growthLevel.level}
                </Text>
              </View>
              <Text className="text-xs text-text-secondary">
                {formatValue(metricData.previous, metricData.format)} → {formatValue(metricData.current, metricData.format)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Componente para aba de Vendas
  const SalesTab = () => {
    const metricData = getMetricDataForTab('sales');
    const growthPercentage = getGrowthPercentage(metricData.current, metricData.previous);
    const growthLevel = getGrowthLevel(growthPercentage);
    const trendIcon = getTrendIcon(metricData.current, metricData.previous);
    const trendColor = getTrendColor(metricData.current, metricData.previous);

    return (
      <View style={{ flex: 1 }}>
        {/* Métrica Selecionada */}
        <View className={`${getColorClasses(growthLevel.color)} rounded-lg p-4 border-2 mb-4`} style={{ borderColor: '#FFA36880' }}>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                <Ionicons name={metricData.icon as any} size={24} color={metricData.color} />
              </View>
              <View>
                <Text className="font-semibold text-text-primary">{metricData.label}</Text>
                <Text className="text-xs text-text-secondary">
                  Comparativo com {getPeriodLabel()} anterior
                </Text>
              </View>
            </View>
            
            <View className="items-end">
              <Text className="text-2xl font-bold text-text-primary">
                {formatValue(metricData.current, metricData.format)}
              </Text>
              <View className="flex-row items-center mt-1">
                <Ionicons 
                  name={trendIcon as any} 
                  size={16} 
                  color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                />
                <Text className={`text-sm font-medium ml-1 ${trendColor}`}>
                  {formatPercentage(Math.abs(growthPercentage))}
                </Text>
              </View>
            </View>
          </View>

          {/* Nível de Crescimento */}
          <View className="bg-white rounded-lg p-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name={growthLevel.icon as any} size={16} color={growthLevel.color === 'success' ? '#10b981' : growthLevel.color === 'warning' ? '#f59e0b' : growthLevel.color === 'error' ? '#ef4444' : '#6b7280'} />
                <Text className={`text-sm font-medium ml-2 ${getTextColor(growthLevel.color)}`}>
                  Crescimento: {growthLevel.level}
                </Text>
              </View>
              <Text className="text-xs text-text-secondary">
                {formatValue(metricData.previous, metricData.format)} → {formatValue(metricData.current, metricData.format)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Componente para aba de Visualizações
  const ViewsTab = () => {
    const metricData = getMetricDataForTab('views');
    const growthPercentage = getGrowthPercentage(metricData.current, metricData.previous);
    const growthLevel = getGrowthLevel(growthPercentage);
    const trendIcon = getTrendIcon(metricData.current, metricData.previous);
    const trendColor = getTrendColor(metricData.current, metricData.previous);

    return (
      <View style={{ flex: 1 }}>
        {/* Métrica Selecionada */}
        <View className={`${getColorClasses(growthLevel.color)} rounded-lg p-4 border-2 mb-4`} style={{ borderColor: '#FFA36880' }}>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                <Ionicons name={metricData.icon as any} size={24} color={metricData.color} />
              </View>
              <View>
                <Text className="font-semibold text-text-primary">{metricData.label}</Text>
                <Text className="text-xs text-text-secondary">
                  Comparativo com {getPeriodLabel()} anterior
                </Text>
              </View>
            </View>
            
            <View className="items-end">
              <Text className="text-2xl font-bold text-text-primary">
                {formatValue(metricData.current, metricData.format)}
              </Text>
              <View className="flex-row items-center mt-1">
                <Ionicons 
                  name={trendIcon as any} 
                  size={16} 
                  color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                />
                <Text className={`text-sm font-medium ml-1 ${trendColor}`}>
                  {formatPercentage(Math.abs(growthPercentage))}
                </Text>
              </View>
            </View>
          </View>

          {/* Nível de Crescimento */}
          <View className="bg-white rounded-lg p-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name={growthLevel.icon as any} size={16} color={growthLevel.color === 'success' ? '#10b981' : growthLevel.color === 'warning' ? '#f59e0b' : growthLevel.color === 'error' ? '#ef4444' : '#6b7280'} />
                <Text className={`text-sm font-medium ml-2 ${getTextColor(growthLevel.color)}`}>
                  Crescimento: {growthLevel.level}
                </Text>
              </View>
              <Text className="text-xs text-text-secondary">
                {formatValue(metricData.previous, metricData.format)} → {formatValue(metricData.current, metricData.format)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Componente para aba de Conversão
  const ConversionTab = () => {
    const metricData = getMetricDataForTab('conversion');
    const growthPercentage = getGrowthPercentage(metricData.current, metricData.previous);
    const growthLevel = getGrowthLevel(growthPercentage);
    const trendIcon = getTrendIcon(metricData.current, metricData.previous);
    const trendColor = getTrendColor(metricData.current, metricData.previous);

    return (
      <View style={{ flex: 1 }}>
        {/* Métrica Selecionada */}
        <View className={`${getColorClasses(growthLevel.color)} rounded-lg p-4 border-2 mb-4`} style={{ borderColor: '#FFA36880' }}>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                <Ionicons name={metricData.icon as any} size={24} color={metricData.color} />
              </View>
              <View>
                <Text className="font-semibold text-text-primary">{metricData.label}</Text>
                <Text className="text-xs text-text-secondary">
                  Comparativo com {getPeriodLabel()} anterior
                </Text>
              </View>
            </View>
            
            <View className="items-end">
              <Text className="text-2xl font-bold text-text-primary">
                {formatValue(metricData.current, metricData.format)}
              </Text>
              <View className="flex-row items-center mt-1">
                <Ionicons 
                  name={trendIcon as any} 
                  size={16} 
                  color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                />
                <Text className={`text-sm font-medium ml-1 ${trendColor}`}>
                  {formatPercentage(Math.abs(growthPercentage))}
                </Text>
              </View>
            </View>
          </View>

          {/* Nível de Crescimento */}
          <View className="bg-white rounded-lg p-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name={growthLevel.icon as any} size={16} color={growthLevel.color === 'success' ? '#10b981' : growthLevel.color === 'warning' ? '#f59e0b' : growthLevel.color === 'error' ? '#ef4444' : '#6b7280'} />
                <Text className={`text-sm font-medium ml-2 ${getTextColor(growthLevel.color)}`}>
                  Crescimento: {growthLevel.level}
                </Text>
              </View>
              <Text className="text-xs text-text-secondary">
                {formatValue(metricData.previous, metricData.format)} → {formatValue(metricData.current, metricData.format)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Componente para aba de Ticket Médio
  const TicketTab = () => {
    const metricData = getMetricDataForTab('ticket');
    const growthPercentage = getGrowthPercentage(metricData.current, metricData.previous);
    const growthLevel = getGrowthLevel(growthPercentage);
    const trendIcon = getTrendIcon(metricData.current, metricData.previous);
    const trendColor = getTrendColor(metricData.current, metricData.previous);

    return (
      <View style={{ flex: 1 }}>
        {/* Métrica Selecionada */}
        <View className={`${getColorClasses(growthLevel.color)} rounded-lg p-4 border-2 mb-4`} style={{ borderColor: '#FFA36880' }}>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                <Ionicons name={metricData.icon as any} size={24} color={metricData.color} />
              </View>
              <View>
                <Text className="font-semibold text-text-primary">{metricData.label}</Text>
                <Text className="text-xs text-text-secondary">
                  Comparativo com {getPeriodLabel()} anterior
                </Text>
              </View>
            </View>
            
            <View className="items-end">
              <Text className="text-2xl font-bold text-text-primary">
                {formatValue(metricData.current, metricData.format)}
              </Text>
              <View className="flex-row items-center mt-1">
                <Ionicons 
                  name={trendIcon as any} 
                  size={16} 
                  color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                />
                <Text className={`text-sm font-medium ml-1 ${trendColor}`}>
                  {formatPercentage(Math.abs(growthPercentage))}
                </Text>
              </View>
            </View>
          </View>

          {/* Nível de Crescimento */}
          <View className="bg-white rounded-lg p-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name={growthLevel.icon as any} size={16} color={growthLevel.color === 'success' ? '#10b981' : growthLevel.color === 'warning' ? '#f59e0b' : growthLevel.color === 'error' ? '#ef4444' : '#6b7280'} />
                <Text className={`text-sm font-medium ml-2 ${getTextColor(growthLevel.color)}`}>
                  Crescimento: {growthLevel.level}
                </Text>
              </View>
              <Text className="text-xs text-text-secondary">
                {formatValue(metricData.previous, metricData.format)} → {formatValue(metricData.current, metricData.format)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Componente para aba de Avaliação
  const RatingTab = () => {
    const metricData = getMetricDataForTab('rating');
    const growthPercentage = getGrowthPercentage(metricData.current, metricData.previous);
    const growthLevel = getGrowthLevel(growthPercentage);
    const trendIcon = getTrendIcon(metricData.current, metricData.previous);
    const trendColor = getTrendColor(metricData.current, metricData.previous);

    return (
      <View style={{ flex: 1 }}>
        {/* Métrica Selecionada */}
        <View className={`${getColorClasses(growthLevel.color)} rounded-lg p-4 border-2 mb-4`} style={{ borderColor: '#FFA36880' }}>
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center">
              <View className="w-12 h-12 bg-white rounded-lg items-center justify-center mr-3 shadow-sm">
                <Ionicons name={metricData.icon as any} size={24} color={metricData.color} />
              </View>
              <View>
                <Text className="font-semibold text-text-primary">{metricData.label}</Text>
                <Text className="text-xs text-text-secondary">
                  Comparativo com {getPeriodLabel()} anterior
                </Text>
              </View>
            </View>
            
            <View className="items-end">
              <Text className="text-2xl font-bold text-text-primary">
                {formatValue(metricData.current, metricData.format)}
              </Text>
              <View className="flex-row items-center mt-1">
                <Ionicons 
                  name={trendIcon as any} 
                  size={16} 
                  color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                />
                <Text className={`text-sm font-medium ml-1 ${trendColor}`}>
                  {formatPercentage(Math.abs(growthPercentage))}
                </Text>
              </View>
            </View>
          </View>

          {/* Nível de Crescimento */}
          <View className="bg-white rounded-lg p-3">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <Ionicons name={growthLevel.icon as any} size={16} color={growthLevel.color === 'success' ? '#10b981' : growthLevel.color === 'warning' ? '#f59e0b' : growthLevel.color === 'error' ? '#ef4444' : '#6b7280'} />
                <Text className={`text-sm font-medium ml-2 ${getTextColor(growthLevel.color)}`}>
                  Crescimento: {growthLevel.level}
                </Text>
              </View>
              <Text className="text-xs text-text-secondary">
                {formatValue(metricData.previous, metricData.format)} → {formatValue(metricData.current, metricData.format)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View className="bg-cardBg-primary rounded-xl p-4 mb-4 border border-neutral-100">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-text-primary">Comparativo de Períodos</Text>
        <View className="flex-row items-center">
          <Ionicons name="analytics-outline" size={20} color="#3b82f6" />
          <Text className="text-sm text-text-secondary ml-2">Evolução</Text>
        </View>
      </View>

      {/* TabCarousel para navegação */}
      <TabCarousel
        tabs={[
          { key: 'revenue', label: 'Receita', icon: 'cash-outline' },
          { key: 'sales', label: 'Vendas', icon: 'bag-outline' },
          { key: 'views', label: 'Views', icon: 'eye-outline' },
          { key: 'conversion', label: 'Conversão', icon: 'trending-up-outline' },
          { key: 'ticket', label: 'Ticket', icon: 'receipt-outline' },
          { key: 'rating', label: 'Rating', icon: 'star-outline' }
        ]}
        initialTab="revenue"
        onTabChange={(tabKey) => setSelectedMetric(tabKey as any)}
      >
        <RevenueTab />
        <SalesTab />
        <ViewsTab />
        <ConversionTab />
        <TicketTab />
        <RatingTab />
      </TabCarousel>

      {/* Resumo Geral */}
      <View className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-3 mb-4">
        <Text className="text-sm font-semibold text-primary-800 mb-3">Resumo Geral</Text>
        <View className="space-y-2">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-primary-700">Crescimento Total</Text>
            <Text className="text-sm font-semibold text-primary-800">
              {formatPercentage(data.growth_percentage)}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-primary-700">Período</Text>
            <Text className="text-sm font-semibold text-primary-800">
              {getPeriodLabel().charAt(0).toUpperCase() + getPeriodLabel().slice(1)} anterior
            </Text>
          </View>
        </View>
      </View>

      {/* Todas as Métricas */}
      <View className="space-y-2">
        <Text className="text-sm font-semibold text-text-primary mb-2">Todas as Métricas</Text>
        {[
          { key: 'revenue', label: 'Receita', current: data.current_period.sales_revenue, previous: data.previous_period.sales_revenue, format: 'currency' },
          { key: 'sales', label: 'Vendas', current: data.current_period.sales_count, previous: data.previous_period.sales_count, format: 'number' },
          { key: 'views', label: 'Visualizações', current: data.current_period.product_views + data.current_period.store_views, previous: data.previous_period.product_views + data.previous_period.store_views, format: 'number' },
          { key: 'conversion', label: 'Conversão', current: data.current_period.conversion_rate, previous: data.previous_period.conversion_rate, format: 'percentage' },
          { key: 'ticket', label: 'Ticket Médio', current: data.current_period.avg_ticket, previous: data.previous_period.avg_ticket, format: 'currency' },
          { key: 'rating', label: 'Avaliação', current: data.current_period.customer_rating, previous: data.previous_period.customer_rating, format: 'rating' }
        ].map((metric) => {
          const growth = getGrowthPercentage(metric.current, metric.previous);
          const trendIcon = getTrendIcon(metric.current, metric.previous);
          const trendColor = getTrendColor(metric.current, metric.previous);

          return (
            <View key={metric.key} className="bg-white rounded-lg p-3 border border-neutral-100">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-medium text-text-primary">{metric.label}</Text>
                <View className="flex-row items-center">
                  <Text className="text-sm font-semibold text-text-primary mr-2">
                    {formatValue(metric.current, metric.format)}
                  </Text>
                  <Ionicons 
                    name={trendIcon as any} 
                    size={14} 
                    color={trendIcon === 'trending-up' ? '#10b981' : trendIcon === 'trending-down' ? '#ef4444' : '#6b7280'} 
                  />
                  <Text className={`text-xs font-medium ml-1 ${trendColor}`}>
                    {formatPercentage(Math.abs(growth))}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
