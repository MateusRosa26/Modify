import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, ImageSourcePropType } from 'react-native';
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

  // Helper para obter a imagem da categoria
  const getCategoryImage = (categoryName: string): ImageSourcePropType | null => {
    const normalizedCategoryName = categoryName?.toLowerCase().trim() || '';
    
    // Mapear nomes de categorias para arquivos WEBP
    const categoryImageMap: Record<string, ImageSourcePropType> = {
      'blusas e camisas': require('../../assets/Icons/Categorias/Blusas e Camisas.webp'),
      'bolsas e acessórios': require('../../assets/Icons/Categorias/Bolsas e Acessorios.webp'),
      'bolsas e acessorios': require('../../assets/Icons/Categorias/Bolsas e Acessorios.webp'),
      'calçados': require('../../assets/Icons/Categorias/Calcados.webp'),
      'calcados': require('../../assets/Icons/Categorias/Calcados.webp'),
      'calças': require('../../assets/Icons/Categorias/Calcas.webp'),
      'calcas': require('../../assets/Icons/Categorias/Calcas.webp'),
      'camisetas e tops': require('../../assets/Icons/Categorias/Camisetas e Tops.webp'),
      'casacos e jaquetas': require('../../assets/Icons/Categorias/Casacos e Jaquetas.webp'),
      'infantil': require('../../assets/Icons/Categorias/infantil.webp'),
      'íntima e homewear': require('../../assets/Icons/Categorias/Intima e Homewear.webp'),
      'intima e homewear': require('../../assets/Icons/Categorias/Intima e Homewear.webp'),
      'macacões': require('../../assets/Icons/Categorias/Macacoes.webp'),
      'macacoes': require('../../assets/Icons/Categorias/Macacoes.webp'),
      'moda pet': require('../../assets/Icons/Categorias/moda pet.webp'),
      'praia': require('../../assets/Icons/Categorias/Praia.webp'),
      'saias': require('../../assets/Icons/Categorias/Saias.webp'),
      'shorts e bermudas': require('../../assets/Icons/Categorias/Shorts e Bermudas.webp'),
      'vestidos': require('../../assets/Icons/Categorias/Vestidos.webp'),
    };

    // Tentar correspondência exata
    if (categoryImageMap[normalizedCategoryName]) {
      return categoryImageMap[normalizedCategoryName];
    }

    // Tentar correspondência parcial
    for (const [key, value] of Object.entries(categoryImageMap)) {
      if (normalizedCategoryName.includes(key) || key.includes(normalizedCategoryName)) {
        return value;
      }
    }

    return null;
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
                    borderColor: '#e5e7eb'
                  }}
                >
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center'
                  }}>
                    {/* Ícone da categoria à esquerda */}
                    {getCategoryImage(item.category) && (
                      <View style={{ 
                        marginRight: 16,
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}>
                        <Image 
                          source={getCategoryImage(item.category)!}
                          style={{ width: 40, height: 40 }}
                          resizeMode="contain"
                        />
                      </View>
                    )}
                    
                    {/* Conteúdo à direita do ícone */}
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <Text style={{ 
                        fontSize: 14, 
                        fontWeight: '600', 
                        color: '#1f2937',
                        marginBottom: 8
                      }}>
                        {item.category}
                      </Text>
                      
                      <View style={{ 
                        backgroundColor: '#f3f4f6', 
                        borderRadius: 4, 
                        height: 8, 
                        marginBottom: 8,
                        width: '100%'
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
                    
                    {/* Valor à direita, centralizado verticalmente */}
                    <View style={{ 
                      alignItems: 'flex-end', 
                      justifyContent: 'center',
                      paddingRight: 12
                    }}>
                      <Text style={{ 
                        fontSize: 18, 
                        fontWeight: 'bold',
                        color: '#1f2937'
                      }}>
                        {formatCurrency(value)}
                      </Text>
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
                    borderColor: '#e5e7eb'
                  }}
                >
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center'
                  }}>
                    {/* Ícone da categoria à esquerda */}
                    {getCategoryImage(item.category) && (
                      <View style={{ 
                        marginRight: 16,
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}>
                        <Image 
                          source={getCategoryImage(item.category)!}
                          style={{ width: 40, height: 40 }}
                          resizeMode="contain"
                        />
                      </View>
                    )}
                    
                    {/* Conteúdo à direita do ícone */}
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <Text style={{ 
                        fontSize: 14, 
                        fontWeight: '600', 
                        color: '#1f2937',
                        marginBottom: 8
                      }}>
                        {item.category}
                      </Text>
                      
                      <View style={{ 
                        backgroundColor: '#f3f4f6', 
                        borderRadius: 4, 
                        height: 8, 
                        marginBottom: 8,
                        width: '100%'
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
                    
                    {/* Valor à direita, centralizado verticalmente */}
                    <View style={{ 
                      alignItems: 'flex-end', 
                      justifyContent: 'center',
                      paddingRight: 12
                    }}>
                      <Text style={{ 
                        fontSize: 18, 
                        fontWeight: 'bold',
                        color: '#1f2937'
                      }}>
                        {formatNumber(value)}
                      </Text>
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
                    borderColor: '#e5e7eb'
                  }}
                >
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center'
                  }}>
                    {/* Ícone da categoria à esquerda */}
                    {getCategoryImage(item.category) && (
                      <View style={{ 
                        marginRight: 16,
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}>
                        <Image 
                          source={getCategoryImage(item.category)!}
                          style={{ width: 40, height: 40 }}
                          resizeMode="contain"
                        />
                      </View>
                    )}
                    
                    {/* Conteúdo à direita do ícone */}
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <Text style={{ 
                        fontSize: 14, 
                        fontWeight: '600', 
                        color: '#1f2937',
                        marginBottom: 8
                      }}>
                        {item.category}
                      </Text>
                      
                      <View style={{ 
                        backgroundColor: '#f3f4f6', 
                        borderRadius: 4, 
                        height: 8, 
                        marginBottom: 8,
                        width: '100%'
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
                    
                    {/* Valor à direita, centralizado verticalmente */}
                    <View style={{ 
                      alignItems: 'flex-end', 
                      justifyContent: 'center',
                      paddingRight: 12
                    }}>
                      <Text style={{ 
                        fontSize: 18, 
                        fontWeight: 'bold',
                        color: '#1f2937'
                      }}>
                        {formatCurrency(value)}
                      </Text>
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
          <Text style={{ 
            fontSize: 12, 
            color: '#6b7280'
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

    </View>
  );
}