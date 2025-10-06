import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CategoryPerformanceData {
  category: string;
  avg_ticket: number;
  revenue: number;
  sales_count: number;
  upsell_potential: number;
}

interface CategoryAnalysisProps {
  data: CategoryPerformanceData[];
  periodComparison?: {
    previous_period: CategoryPerformanceData[];
    growth_percentage: number;
  };
}

export function CategoryAnalysis({ data, periodComparison }: CategoryAnalysisProps) {
  const [selectedMetric, setSelectedMetric] = useState<'revenue' | 'sales' | 'ticket'>('revenue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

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
    return `${value.toFixed(1)}%`;
  };

  const getMetricValue = (item: CategoryPerformanceData) => {
    switch (selectedMetric) {
      case 'revenue':
        return item.revenue;
      case 'sales':
        return item.sales_count;
      case 'ticket':
        return item.avg_ticket;
      default:
        return 0;
    }
  };

  const getMetricLabel = () => {
    switch (selectedMetric) {
      case 'revenue':
        return 'Receita';
      case 'sales':
        return 'Vendas';
      case 'ticket':
        return 'Ticket Médio';
      default:
        return 'Métrica';
    }
  };

  const getMetricIcon = () => {
    switch (selectedMetric) {
      case 'revenue':
        return 'cash-outline';
      case 'sales':
        return 'bag-outline';
      case 'ticket':
        return 'receipt-outline';
      default:
        return 'analytics-outline';
    }
  };

  const getMetricColor = () => {
    switch (selectedMetric) {
      case 'revenue':
        return '#3b82f6';
      case 'sales':
        return '#3b82f6';
      case 'ticket':
        return '#3b82f6';
      default:
        return '#3b82f6';
    }
  };

  const getSortedData = () => {
    const sorted = [...data].sort((a, b) => {
      const aValue = getMetricValue(a);
      const bValue = getMetricValue(b);
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });
    return sorted;
  };

  const getMaxValue = () => {
    return Math.max(...data.map(item => getMetricValue(item)));
  };

  const getTotalRevenue = () => {
    return data.reduce((sum, item) => sum + item.revenue, 0);
  };

  const getTotalSales = () => {
    return data.reduce((sum, item) => sum + item.sales_count, 0);
  };

  const getAverageTicket = () => {
    const totalRevenue = getTotalRevenue();
    const totalSales = getTotalSales();
    return totalSales > 0 ? totalRevenue / totalSales : 0;
  };

  const getTopCategory = () => {
    return data.reduce((top, item) => 
      item.revenue > top.revenue ? item : top, data[0] || { category: 'N/A', revenue: 0 }
    );
  };

  const getUpsellOpportunities = () => {
    return data.filter(item => item.upsell_potential > 0).length;
  };

  const sortedData = getSortedData();
  const maxValue = getMaxValue();
  const totalRevenue = getTotalRevenue();
  const totalSales = getTotalSales();
  const averageTicket = getAverageTicket();
  const topCategory = getTopCategory();
  const upsellOpportunities = getUpsellOpportunities();

  return (
    <View className="bg-cardBg-primary rounded-xl p-4 mb-4 border border-neutral-100">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-text-primary">Análise por Categoria</Text>
        <View className="flex-row items-center">
          <Ionicons name="grid-outline" size={20} color="#3b82f6" />
          <Text className="text-sm text-text-secondary ml-2">Performance</Text>
        </View>
      </View>

      {/* Resumo Geral */}
      <View className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-3 mb-4">
        <Text className="text-sm font-semibold text-primary-800 mb-2">Resumo Geral</Text>
        <View className="flex-row justify-between">
          <View className="items-center">
            <Text className="text-xs text-primary-600">Receita Total</Text>
            <Text className="text-sm font-bold text-primary-800">
              {formatCurrency(totalRevenue)}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-xs text-primary-600">Vendas</Text>
            <Text className="text-sm font-bold text-primary-800">
              {formatNumber(totalSales)}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-xs text-primary-600">Ticket Médio</Text>
            <Text className="text-sm font-bold text-primary-800">
              {formatCurrency(averageTicket)}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-xs text-primary-600">Categorias</Text>
            <Text className="text-sm font-bold text-primary-800">
              {data.length}
            </Text>
          </View>
        </View>
      </View>

      {/* Seletor de Métrica */}
      <View className="flex-row bg-neutral-100 rounded-lg p-1 mb-4">
        {[
          { key: 'revenue', label: 'Receita', icon: 'cash-outline' },
          { key: 'sales', label: 'Vendas', icon: 'bag-outline' },
          { key: 'ticket', label: 'Ticket', icon: 'receipt-outline' }
        ].map((metric) => (
          <TouchableOpacity
            key={metric.key}
            className={`flex-1 py-2 px-2 rounded-md ${
              selectedMetric === metric.key
                ? "bg-white shadow-sm"
                : "bg-transparent"
            }`}
            onPress={() => setSelectedMetric(metric.key as any)}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons 
                name={metric.icon as any} 
                size={14} 
                color={selectedMetric === metric.key ? "#3b82f6" : "#6b7280"} 
              />
              <Text
                className={`text-xs font-medium ml-1 ${
                  selectedMetric === metric.key
                    ? "text-primary-600"
                    : "text-text-secondary"
                }`}
              >
                {metric.label}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Ordenação */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm text-text-secondary">
          Ordenado por: {getMetricLabel()}
        </Text>
        <TouchableOpacity
          className="flex-row items-center"
          onPress={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
        >
          <Ionicons 
            name={sortOrder === 'desc' ? 'arrow-down' : 'arrow-up'} 
            size={16} 
            color="#3b82f6" 
          />
          <Text className="text-sm text-primary-600 ml-1">
            {sortOrder === 'desc' ? 'Maior' : 'Menor'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Lista de Categorias */}
      <View className="space-y-2">
        {sortedData.map((item, index) => {
          const value = getMetricValue(item);
          const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
          const isTopCategory = item.category === topCategory.category;

          return (
            <View key={item.category} className={`rounded-lg p-3 border ${
              isTopCategory 
                ? 'bg-success-50 border-success-200' 
                : 'bg-white border-neutral-100'
            }`}>
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center flex-1">
                  {isTopCategory && (
                    <View className="w-6 h-6 bg-success-500 rounded-full items-center justify-center mr-2">
                      <Ionicons name="trophy" size={12} color="white" />
                    </View>
                  )}
                  <Text className={`font-semibold ${
                    isTopCategory ? 'text-success-700' : 'text-text-primary'
                  }`}>
                    {item.category}
                  </Text>
                  {index === 0 && (
                    <View className="bg-primary-100 rounded-full px-2 py-1 ml-2">
                      <Text className="text-xs font-medium text-primary-700">#1</Text>
                    </View>
                  )}
                </View>
                
                <View className="items-end">
                  <Text className={`text-lg font-bold ${
                    isTopCategory ? 'text-success-700' : 'text-text-primary'
                  }`}>
                    {selectedMetric === 'revenue' || selectedMetric === 'ticket'
                      ? formatCurrency(value)
                      : selectedMetric === 'upsell'
                        ? formatPercentage(value)
                        : formatNumber(value)
                    }
                  </Text>
                  <Text className="text-xs text-text-secondary">
                    {formatPercentage(percentage)} do total
                  </Text>
                </View>
              </View>

              {/* Barra de Progresso */}
              <View className="flex-row items-center">
                <View className="flex-1 bg-neutral-200 rounded-full h-2 mr-3">
                  <View
                    className="h-2 rounded-full"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: isTopCategory ? '#10b981' : getMetricColor()
                    }}
                  />
                </View>
                <Text className="text-xs text-text-secondary">
                  {formatPercentage(percentage)}
                </Text>
              </View>

              {/* Detalhes Adicionais */}
              <View className="flex-row justify-between mt-2">
                <View className="items-center">
                  <Text className="text-xs text-text-secondary">Receita</Text>
                  <Text className="text-sm font-semibold text-text-primary">
                    {formatCurrency(item.revenue)}
                  </Text>
                </View>
                <View className="items-center">
                  <Text className="text-xs text-text-secondary">Vendas</Text>
                  <Text className="text-sm font-semibold text-text-primary">
                    {formatNumber(item.sales_count)}
                  </Text>
                </View>
                <View className="items-center">
                  <Text className="text-xs text-text-secondary">Ticket</Text>
                  <Text className="text-sm font-semibold text-text-primary">
                    {formatCurrency(item.avg_ticket)}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>

      {/* Insights e Recomendações */}
      <View className="bg-primary-50 rounded-lg p-3 mt-4">
        <Text className="text-sm font-semibold text-primary-800 mb-2">
          💡 Insights e Recomendações
        </Text>
        <View className="space-y-1">
          <Text className="text-xs text-primary-700">
            • Categoria top: {topCategory.category} ({formatCurrency(topCategory.revenue)})
          </Text>
          <Text className="text-xs text-primary-700">
            • {upsellOpportunities} categorias com potencial de upsell
          </Text>
          <Text className="text-xs text-primary-700">
            • Foque nas categorias com maior ticket médio
          </Text>
          <Text className="text-xs text-primary-700">
            • Considere promoções nas categorias de baixa performance
          </Text>
        </View>
      </View>
    </View>
  );
}
