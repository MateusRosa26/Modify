import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSellerAnalyticsPro } from '../../hooks/use-seller-analytics-pro';
import { useAnalyticsAccess } from '../../hooks/use-analytics-access';
import { PeriodComparison } from './PeriodComparison';

const PERIODS = [
  { key: '7d', label: '7 dias', icon: 'calendar-outline' },
  { key: '30d', label: '30 dias', icon: 'calendar-outline' },
  { key: '60d', label: '60 dias', icon: 'calendar-outline' },
  { key: '90d', label: '90 dias', icon: 'calendar-outline' }
];

interface PeriodCarouselProps {
  className?: string;
}

export const PeriodCarousel = ({ className = "" }: PeriodCarouselProps) => {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const { canAccessAnalyticsPro } = useAnalyticsAccess();
  
  // Hook para analytics do período selecionado
  const { data: analyticsData, isLoading, error } = useSellerAnalyticsPro(selectedPeriod as any);
  
  // Calcular período anterior para comparação
  const getPreviousPeriod = (currentPeriod: string) => {
    switch (currentPeriod) {
      case '7d': return '7d'; // Para 7 dias, comparamos com os 7 dias anteriores
      case '30d': return '30d'; // Para 30 dias, comparamos com os 30 dias anteriores
      case '60d': return '30d'; // Para 60 dias, comparamos com os 30 dias anteriores
      case '90d': return '60d'; // Para 90 dias, comparamos com os 60 dias anteriores
      default: return '30d';
    }
  };
  
  const previousPeriod = getPreviousPeriod(selectedPeriod);
  
  // Hook para analytics do período anterior (para comparação)
  const { data: previousAnalyticsData } = useSellerAnalyticsPro(previousPeriod as any);

  // Criar dados de comparação de períodos (simplificado)
  const periodComparisonData = React.useMemo(() => {
    if (!analyticsData || !previousAnalyticsData) {
      return null;
    }

    // Calcular crescimento percentual
    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    return {
      current_period: {
        product_views: analyticsData.product_views || 0,
        store_views: analyticsData.store_views || 0,
        sales_count: analyticsData.sales_count || 0,
        sales_revenue: analyticsData.sales_revenue || 0,
        conversion_rate: analyticsData.conversion_rate || 0,
        avg_ticket: analyticsData.avg_ticket || 0,
        customer_rating: analyticsData.customer_rating || 0,
        pending_balance: analyticsData.pending_balance || 0,
      },
      previous_period: {
        product_views: previousAnalyticsData.product_views || 0,
        store_views: previousAnalyticsData.store_views || 0,
        sales_count: previousAnalyticsData.sales_count || 0,
        sales_revenue: previousAnalyticsData.sales_revenue || 0,
        conversion_rate: previousAnalyticsData.conversion_rate || 0,
        avg_ticket: previousAnalyticsData.avg_ticket || 0,
        customer_rating: previousAnalyticsData.customer_rating || 0,
        pending_balance: previousAnalyticsData.pending_balance || 0,
      },
      growth_percentage: calculateGrowth(
        analyticsData.sales_revenue || 0,
        previousAnalyticsData.sales_revenue || 0
      ),
      period_type: selectedPeriod === '7d' ? 'week' : selectedPeriod === '30d' ? 'month' : 'quarter'
    };
  }, [analyticsData, previousAnalyticsData, selectedPeriod]);

  // Função para mudar período (simplificada)
  const handlePeriodChange = (period: string) => {
    if (period !== selectedPeriod) {
      setSelectedPeriod(period);
    }
  };

  // Se não tem acesso
  if (!canAccessAnalyticsPro) {
    return null;
  }

  // Loading state
  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={{ color: '#6b7280', marginTop: 16 }}>Carregando comparação...</Text>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Ionicons name="alert-circle-outline" size={80} color="#ef4444" />
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1f2937', marginTop: 24, marginBottom: 8 }}>
          Erro ao carregar dados
        </Text>
        <Text style={{ fontSize: 16, color: '#6b7280', textAlign: 'center' }}>
          Tente novamente em alguns instantes.
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Header com seletor de período */}
      <View style={{ 
        backgroundColor: '#ffffff', 
        borderRadius: 12, 
        padding: 16, 
        marginBottom: 16, 
        borderWidth: 1, 
        borderColor: '#e5e7eb' 
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', color: '#1f2937' }}>Comparativo de Períodos</Text>
        </View>
        
        {/* Seletor de Período */}
        <View style={{ 
          flexDirection: 'row', 
          backgroundColor: '#f5f5f5', 
          borderRadius: 8, 
          padding: 4 
        }}>
          {PERIODS.map((period) => (
            <TouchableOpacity
              key={period.key}
              style={{
                flex: 1,
                paddingVertical: 8,
                paddingHorizontal: 12,
                borderRadius: 6,
                backgroundColor: selectedPeriod === period.key ? '#ffffff' : 'transparent',
                shadowColor: selectedPeriod === period.key ? '#000' : 'transparent',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: selectedPeriod === period.key ? 2 : 0,
              }}
              onPress={() => handlePeriodChange(period.key)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons 
                  name={period.icon as any} 
                  size={16} 
                  color={selectedPeriod === period.key ? "#3b82f6" : "#6b7280"} 
                />
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '500',
                    marginLeft: 4,
                    color: selectedPeriod === period.key ? "#3b82f6" : "#6b7280"
                  }}
                >
                  {period.label}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Comparativo de Períodos */}
      {periodComparisonData && (
        <PeriodComparison 
          data={periodComparisonData}
        />
      )}
    </View>
  );
};