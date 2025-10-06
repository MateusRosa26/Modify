import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TabCarousel } from './TabCarousel';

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
    if (typeof value !== 'number' || isNaN(value)) return '0.0%';
    return `${value.toFixed(1)}%`;
  };

  const getMetricValue = (item: CategoryPerformanceData, metric: 'revenue' | 'sales' | 'ticket') => {
    switch (metric) {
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

  const getMetricLabel = (metric: 'revenue' | 'sales' | 'ticket') => {
    switch (metric) {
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

  const getMetricIcon = (metric: 'revenue' | 'sales' | 'ticket') => {
    switch (metric) {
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

  const getMetricColor = (metric: 'revenue' | 'sales' | 'ticket') => {
    switch (metric) {
      case 'revenue':
        return '#3b82f6';
      case 'sales':
        return '#10b981';
      case 'ticket':
        return '#f59e0b';
      default:
        return '#3b82f6';
    }
  };

  const getSortedData = (metric: 'revenue' | 'sales' | 'ticket') => {
    return [...data].sort((a, b) => {
      const aValue = getMetricValue(a, metric);
      const bValue = getMetricValue(b, metric);
      return sortOrder === 'desc' ? bValue - aValue : aValue - bValue;
    });
  };

  const getTotalValue = (metric: 'revenue' | 'sales' | 'ticket') => {
    return data.reduce((sum, item) => sum + getMetricValue(item, metric), 0);
  };

  // Componente para aba de Receita
  const RevenueTab = () => {
    const metric = 'revenue';
    const sortedData = getSortedData(metric);
    const totalValue = getTotalValue(metric);

    return (
      <View style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View>
            {sortedData.map((item, index) => {
              const value = getMetricValue(item, metric);
              const percentage = totalValue > 0 ? (value / totalValue) * 100 : 0;
              const isTopCategory = index === 0;

              return (
                <View
                  key={item.category}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    padding: 16,
                    marginBottom: 12,
                    borderWidth: 1,
                    borderColor: isTopCategory ? '#16a34a' : '#e5e7eb'
                  }}
                >
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    justifyContent: 'space-between' 
                  }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        marginBottom: 8 
                      }}>
                        <View style={{
                          width: 12,
                          height: 12,
                          borderRadius: 6,
                          marginRight: 12,
                          backgroundColor: isTopCategory ? '#16a34a' : '#3b82f6'
                        }} />
                        <Text style={{ 
                          fontSize: 14, 
                          fontWeight: '600', 
                          color: '#1f2937' 
                        }}>
                          {item.category}
                        </Text>
                      </View>
                      
                      <View style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        justifyContent: 'space-between' 
                      }}>
                        <View style={{ flex: 1 }}>
                          <View style={{ 
                            backgroundColor: '#f3f4f6', 
                            borderRadius: 4, 
                            height: 8, 
                            marginBottom: 8 
                          }}>
                            <View
                              style={{
                                backgroundColor: getMetricColor(metric),
                                height: 8,
                                borderRadius: 4,
                                width: `${Math.min(percentage, 100)}%`
                              }}
                            />
                          </View>
                          <Text style={{ 
                            fontSize: 12, 
                            color: '#6b7280' 
                          }}>
                            {formatPercentage(percentage)} do total
                          </Text>
                        </View>
                        
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ 
                            fontSize: 18, 
                            fontWeight: 'bold',
                            color: isTopCategory ? '#15803d' : '#1f2937'
                          }}>
                            {formatCurrency(value)}
                          </Text>
                          <Text style={{ 
                            fontSize: 12, 
                            color: '#6b7280' 
                          }}>
                            {formatPercentage(percentage)} do total
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };

  // Componente para aba de Vendas
  const SalesTab = () => {
    const metric = 'sales';
    const sortedData = getSortedData(metric);
    const totalValue = getTotalValue(metric);

    return (
      <View style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View>
            {sortedData.map((item, index) => {
              const value = getMetricValue(item, metric);
              const percentage = totalValue > 0 ? (value / totalValue) * 100 : 0;
              const isTopCategory = index === 0;

              return (
                <View
                  key={item.category}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    padding: 16,
                    marginBottom: 12,
                    borderWidth: 1,
                    borderColor: isTopCategory ? '#16a34a' : '#e5e7eb'
                  }}
                >
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    justifyContent: 'space-between' 
                  }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        marginBottom: 8 
                      }}>
                        <View style={{
                          width: 12,
                          height: 12,
                          borderRadius: 6,
                          marginRight: 12,
                          backgroundColor: isTopCategory ? '#16a34a' : '#3b82f6'
                        }} />
                        <Text style={{ 
                          fontSize: 14, 
                          fontWeight: '600', 
                          color: '#1f2937' 
                        }}>
                          {item.category}
                        </Text>
                      </View>
                      
                      <View style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        justifyContent: 'space-between' 
                      }}>
                        <View style={{ flex: 1 }}>
                          <View style={{ 
                            backgroundColor: '#f3f4f6', 
                            borderRadius: 4, 
                            height: 8, 
                            marginBottom: 8 
                          }}>
                            <View
                              style={{
                                backgroundColor: getMetricColor(metric),
                                height: 8,
                                borderRadius: 4,
                                width: `${Math.min(percentage, 100)}%`
                              }}
                            />
                          </View>
                          <Text style={{ 
                            fontSize: 12, 
                            color: '#6b7280' 
                          }}>
                            {formatPercentage(percentage)} do total
                          </Text>
                        </View>
                        
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ 
                            fontSize: 18, 
                            fontWeight: 'bold',
                            color: isTopCategory ? '#15803d' : '#1f2937'
                          }}>
                            {formatNumber(value)}
                          </Text>
                          <Text style={{ 
                            fontSize: 12, 
                            color: '#6b7280' 
                          }}>
                            {formatPercentage(percentage)} do total
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };

  // Componente para aba de Ticket Médio
  const TicketTab = () => {
    const metric = 'ticket';
    const sortedData = getSortedData(metric);
    const totalValue = getTotalValue(metric);

    return (
      <View style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View>
            {sortedData.map((item, index) => {
              const value = getMetricValue(item, metric);
              const percentage = totalValue > 0 ? (value / totalValue) * 100 : 0;
              const isTopCategory = index === 0;

              return (
                <View
                  key={item.category}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    padding: 16,
                    marginBottom: 12,
                    borderWidth: 1,
                    borderColor: isTopCategory ? '#16a34a' : '#e5e7eb'
                  }}
                >
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    justifyContent: 'space-between' 
                  }}>
                    <View style={{ flex: 1 }}>
                      <View style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        marginBottom: 8 
                      }}>
                        <View style={{
                          width: 12,
                          height: 12,
                          borderRadius: 6,
                          marginRight: 12,
                          backgroundColor: isTopCategory ? '#16a34a' : '#3b82f6'
                        }} />
                        <Text style={{ 
                          fontSize: 14, 
                          fontWeight: '600', 
                          color: '#1f2937' 
                        }}>
                          {item.category}
                        </Text>
                      </View>
                      
                      <View style={{ 
                        flexDirection: 'row', 
                        alignItems: 'center', 
                        justifyContent: 'space-between' 
                      }}>
                        <View style={{ flex: 1 }}>
                          <View style={{ 
                            backgroundColor: '#f3f4f6', 
                            borderRadius: 4, 
                            height: 8, 
                            marginBottom: 8 
                          }}>
                            <View
                              style={{
                                backgroundColor: getMetricColor(metric),
                                height: 8,
                                borderRadius: 4,
                                width: `${Math.min(percentage, 100)}%`
                              }}
                            />
                          </View>
                          <Text style={{ 
                            fontSize: 12, 
                            color: '#6b7280' 
                          }}>
                            {formatPercentage(percentage)} do total
                          </Text>
                        </View>
                        
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={{ 
                            fontSize: 18, 
                            fontWeight: 'bold',
                            color: isTopCategory ? '#15803d' : '#1f2937'
                          }}>
                            {formatCurrency(value)}
                          </Text>
                          <Text style={{ 
                            fontSize: 12, 
                            color: '#6b7280' 
                          }}>
                            {formatPercentage(percentage)} do total
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={{ 
      backgroundColor: '#ffffff', 
      borderRadius: 12, 
      padding: 16, 
      marginBottom: 16, 
      borderWidth: 1, 
      borderColor: '#e5e7eb' 
    }}>
      <View style={{ 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        marginBottom: 16 
      }}>
        <Text style={{ 
          fontSize: 18, 
          fontWeight: '600', 
          color: '#1f2937' 
        }}>
          Análise por Categoria
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="grid-outline" size={20} color="#3b82f6" />
          <Text style={{ 
            fontSize: 12, 
            color: '#6b7280', 
            marginLeft: 8 
          }}>
            Performance
          </Text>
        </View>
      </View>

      {/* Carrossel de Abas */}
      <TabCarousel
        tabs={[
          { key: 'revenue', label: 'Receita', icon: 'cash-outline' },
          { key: 'sales', label: 'Vendas', icon: 'bag-outline' },
          { key: 'ticket', label: 'Ticket', icon: 'receipt-outline' }
        ]}
        initialTab="revenue"
        onTabChange={(tabKey) => setSelectedMetric(tabKey as any)}
      >
        <RevenueTab />
        <SalesTab />
        <TicketTab />
      </TabCarousel>

      {/* Recomendações */}
      <View style={{ 
        backgroundColor: '#eff6ff', 
        borderRadius: 8, 
        padding: 12, 
        marginTop: 16 
      }}>
        <Text style={{ 
          fontSize: 14, 
          fontWeight: '600', 
          color: '#1e40af', 
          marginBottom: 8 
        }}>
          💡 Insights por Categoria
        </Text>
        <View>
          <Text style={{ 
            fontSize: 12, 
            color: '#1d4ed8',
            marginBottom: 4
          }}>
            • Foque nas categorias de maior receita
          </Text>
          <Text style={{ 
            fontSize: 12, 
            color: '#1d4ed8',
            marginBottom: 4
          }}>
            • Analise oportunidades de crescimento
          </Text>
          <Text style={{ 
            fontSize: 12, 
            color: '#1d4ed8'
          }}>
            • Otimize o mix de produtos
          </Text>
        </View>
      </View>
    </View>
  );
}