import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface PeakHourData {
  hour: number;
  views: number;
  sales: number;
  conversion_rate: number;
}

interface PeakHoursChartProps {
  data: PeakHourData[];
  periodComparison?: {
    previous_period: PeakHourData[];
    growth_percentage: number;
  };
}

export function PeakHoursChart({ data, periodComparison }: PeakHoursChartProps) {
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'sales' | 'conversion'>('views');

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const formatHour = (hour: number) => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  const getMaxValue = () => {
    switch (selectedMetric) {
      case 'views':
        return Math.max(...data.map(item => item.views));
      case 'sales':
        return Math.max(...data.map(item => item.sales));
      case 'conversion':
        return Math.max(...data.map(item => item.conversion_rate));
      default:
        return 100;
    }
  };

  const getMetricValue = (item: PeakHourData) => {
    switch (selectedMetric) {
      case 'views':
        return item.views;
      case 'sales':
        return item.sales;
      case 'conversion':
        return item.conversion_rate;
      default:
        return 0;
    }
  };

  const getMetricLabel = () => {
    switch (selectedMetric) {
      case 'views':
        return 'Visualizações';
      case 'sales':
        return 'Vendas';
      case 'conversion':
        return 'Conversão';
      default:
        return 'Métrica';
    }
  };

  const getMetricIcon = () => {
    switch (selectedMetric) {
      case 'views':
        return 'eye-outline';
      case 'sales':
        return 'bag-outline';
      case 'conversion':
        return 'trending-up-outline';
      default:
        return 'analytics-outline';
    }
  };

  const getMetricColor = () => {
    return '#3b82f6';
  };

  const getPeakHours = () => {
    const sortedData = [...data].sort((a, b) => getMetricValue(b) - getMetricValue(a));
    return sortedData.slice(0, 3);
  };

  const getOffPeakHours = () => {
    const sortedData = [...data].sort((a, b) => getMetricValue(a) - getMetricValue(b));
    return sortedData.slice(0, 3);
  };

  const maxValue = getMaxValue();
  const peakHours = getPeakHours();
  const offPeakHours = getOffPeakHours();

  return (
    <View className="bg-cardBg-primary rounded-xl p-4 mb-4 border border-neutral-100">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-text-primary">Horários de Pico</Text>
        <View className="flex-row items-center">
          <Ionicons name="time-outline" size={20} color="#3b82f6" />
          <Text className="text-sm text-text-secondary ml-2">Análise Temporal</Text>
        </View>
      </View>

      {/* Seletor de Métrica */}
      <View className="flex-row bg-neutral-100 rounded-lg p-1 mb-4">
        {[
          { key: 'views', label: 'Visualizações', icon: 'eye-outline' },
          { key: 'sales', label: 'Vendas', icon: 'bag-outline' },
          { key: 'conversion', label: 'Conversão', icon: 'trending-up-outline' }
        ].map((metric) => (
          <TouchableOpacity
            key={metric.key}
            className={`flex-1 py-2 px-3 rounded-md ${
              selectedMetric === metric.key
                ? "bg-white shadow-sm"
                : "bg-transparent"
            }`}
            onPress={() => setSelectedMetric(metric.key as any)}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons 
                name={metric.icon as any} 
                size={16} 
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

      {/* Gráfico de Barras */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        <View className="flex-row items-end space-x-2 px-2">
          {data.map((item, index) => {
            const value = getMetricValue(item);
            const height = maxValue > 0 ? (value / maxValue) * 120 : 0;
            const isPeak = peakHours.some(peak => peak.hour === item.hour);
            const isOffPeak = offPeakHours.some(off => off.hour === item.hour);

            return (
              <View key={item.hour} className="items-center">
                <View className="items-center mb-2">
                  <Text className="text-xs text-text-secondary">
                    {formatHour(item.hour)}
                  </Text>
                  <Text className="text-xs font-semibold text-text-primary">
                    {selectedMetric === 'conversion' 
                      ? formatPercentage(value)
                      : formatNumber(value)
                    }
                  </Text>
                </View>
                
                <View
                  className="rounded-t-lg w-8"
                  style={{
                    height: Math.max(height, 4),
                    backgroundColor: '#3b82f6'
                  }}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Análise de Picos */}
      <View className="space-y-3">
        {/* Horários de Pico */}
        <View className="bg-success-50 rounded-lg p-3 border border-success-200">
          <View className="flex-row items-center mb-2">
            <Ionicons name="trending-up" size={16} color="#10b981" />
            <Text className="text-sm font-semibold text-success-700 ml-2">
              Horários de Pico ({getMetricLabel()})
            </Text>
          </View>
          <View className="space-y-1">
            {peakHours.map((item, index) => (
              <View key={item.hour} className="flex-row items-center justify-between">
                <Text className="text-sm text-success-600">
                  {formatHour(item.hour)}
                </Text>
                <Text className="text-sm font-semibold text-success-700">
                  {selectedMetric === 'conversion' 
                    ? formatPercentage(getMetricValue(item))
                    : formatNumber(getMetricValue(item))
                  }
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Horários de Baixa */}
        <View className="bg-error-50 rounded-lg p-3 border border-error-200">
          <View className="flex-row items-center mb-2">
            <Ionicons name="trending-down" size={16} color="#ef4444" />
            <Text className="text-sm font-semibold text-error-700 ml-2">
              Horários de Baixa ({getMetricLabel()})
            </Text>
          </View>
          <View className="space-y-1">
            {offPeakHours.map((item, index) => (
              <View key={item.hour} className="flex-row items-center justify-between">
                <Text className="text-sm text-error-600">
                  {formatHour(item.hour)}
                </Text>
                <Text className="text-sm font-semibold text-error-700">
                  {selectedMetric === 'conversion' 
                    ? formatPercentage(getMetricValue(item))
                    : formatNumber(getMetricValue(item))
                  }
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Recomendações */}
      <View className="bg-primary-50 rounded-lg p-3 mt-4">
        <Text className="text-sm font-semibold text-primary-800 mb-2">
          💡 Recomendações Baseadas nos Horários
        </Text>
        <View className="space-y-1">
          <Text className="text-xs text-primary-700">
            • Foque suas campanhas nos horários de pico
          </Text>
          <Text className="text-xs text-primary-700">
            • Considere promoções nos horários de baixa
          </Text>
          <Text className="text-xs text-primary-700">
            • Ajuste o atendimento conforme a demanda
          </Text>
        </View>
      </View>
    </View>
  );
}
