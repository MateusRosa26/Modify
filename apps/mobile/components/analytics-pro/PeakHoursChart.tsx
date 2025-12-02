import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
// import { TabCarousel } from './TabCarousel';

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
    if (typeof value !== 'number' || isNaN(value)) return '0.0%';
    return `${value.toFixed(1)}%`;
  };

  const formatHour = (hour: number) => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  const getMaxValue = (metric: 'views' | 'sales' | 'conversion') => {
    switch (metric) {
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

  const getMetricValue = (item: PeakHourData, metric: 'views' | 'sales' | 'conversion') => {
    switch (metric) {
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

  const getMetricLabel = (metric: 'views' | 'sales' | 'conversion') => {
    switch (metric) {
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

  const getMetricIcon = (metric: 'views' | 'sales' | 'conversion') => {
    switch (metric) {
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

  const getMetricColor = (metric: 'views' | 'sales' | 'conversion') => {
    return '#7EBFE6'; // Cor chart do Tailwind para as barras do gráfico
  };

  const getPeakHours = (metric: 'views' | 'sales' | 'conversion') => {
    const sortedData = [...data].sort((a, b) => getMetricValue(b, metric) - getMetricValue(a, metric));
    return sortedData.slice(0, 3);
  };

  const getOffPeakHours = (metric: 'views' | 'sales' | 'conversion') => {
    const sortedData = [...data].sort((a, b) => getMetricValue(a, metric) - getMetricValue(b, metric));
    return sortedData.slice(0, 3);
  };

  // Componente para aba de Visualizações
  const ViewsTab = () => {
    const metric = 'views';
    const maxValue = getMaxValue(metric);
    const peakHours = getPeakHours(metric);
    const offPeakHours = getOffPeakHours(metric);

    return (
      <View style={{ flex: 1 }}>
        {/* Gráfico de Barras */}
        <View style={{ marginBottom: 16 }}>
          <Text style={{ 
            fontSize: 14, 
            fontWeight: '600', 
            color: '#1f2937', 
            marginBottom: 12 
          }}>
            Gráfico de Visualizações
          </Text>
          <View style={{ 
            height: 150, 
            backgroundColor: '#f5f5f5', 
            borderRadius: 8, 
            padding: 10 
          }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120 }}>
                {data.map((item, index) => {
                  const value = getMetricValue(item, metric);
                  const height = maxValue > 0 ? (value / maxValue) * 100 : 10;
                  const isPeak = peakHours.some(peak => peak.hour === item.hour);
                  
                  return (
                    <View key={index} style={{ 
                      alignItems: 'center', 
                      marginHorizontal: 4, 
                      minWidth: 50 
                    }}>
                      <View style={{ alignItems: 'center', marginBottom: 8 }}>
                        <Text style={{ 
                          fontSize: 10, 
                          color: '#6b7280' 
                        }}>
                          {formatHour(item.hour)}
                        </Text>
                        <Text style={{ 
                          fontSize: 10, 
                          fontWeight: '600', 
                          color: '#1f2937' 
                        }}>
                          {formatNumber(value)}
                        </Text>
                      </View>
                      <View
                        style={{
                          width: 32,
                          borderTopLeftRadius: 4,
                          borderTopRightRadius: 4,
                          height: Math.max(height, 10),
                          backgroundColor: isPeak ? getMetricColor(metric) : `${getMetricColor(metric)}80`
                        }}
                      />
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Cards lado a lado */}
        <View style={{ flexDirection: 'row' }}>
          {/* Horários de Pico */}
          <View style={{ 
            backgroundColor: '#f0fdf4', 
            borderRadius: 8, 
            padding: 12,
            flex: 1,
            marginRight: 6
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Image 
                source={require('../../assets/Icons/Dashboard/foguete.webp')} 
                style={{ width: 24, height: 24, marginRight: 6 }}
                resizeMode="contain"
              />
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '600', 
                color: '#166534'
              }}>
                Horários de Pico
              </Text>
            </View>
            <View>
              {peakHours.map((item) => (
                <View key={item.hour} style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: 4
                }}>
                  <Text style={{ 
                    fontSize: 12, 
                    color: '#16a34a' 
                  }}>
                    {formatHour(item.hour)}
                  </Text>
                  <Text style={{ 
                    fontSize: 12, 
                    fontWeight: '600', 
                    color: '#15803d' 
                  }}>
                    {formatNumber(getMetricValue(item, metric))}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Horários de Baixa */}
          <View style={{ 
            backgroundColor: '#fef2f2', 
            borderRadius: 8, 
            padding: 12,
            flex: 1,
            marginLeft: 6
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Image 
                source={require('../../assets/Icons/Dashboard/Horarios de baixa.webp')} 
                style={{ width: 24, height: 24, marginRight: 6 }}
                resizeMode="contain"
              />
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '600', 
                color: '#991b1b'
              }}>
                Horários de Baixa
              </Text>
            </View>
            <View>
              {offPeakHours.map((item) => (
                <View key={item.hour} style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: 4
                }}>
                  <Text style={{ 
                    fontSize: 12, 
                    color: '#dc2626' 
                  }}>
                    {formatHour(item.hour)}
                  </Text>
                  <Text style={{ 
                    fontSize: 12, 
                    fontWeight: '600', 
                    color: '#b91c1c' 
                  }}>
                    {formatNumber(getMetricValue(item, metric))}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Componente para aba de Vendas
  const SalesTab = () => {
    const metric = 'sales';
    const maxValue = getMaxValue(metric);
    const peakHours = getPeakHours(metric);
    const offPeakHours = getOffPeakHours(metric);

    return (
      <View style={{ flex: 1 }}>
        {/* Gráfico de Barras */}
        <View style={{ marginBottom: 16 }}>
          <Text style={{ 
            fontSize: 14, 
            fontWeight: '600', 
            color: '#1f2937', 
            marginBottom: 12 
          }}>
            Gráfico de Vendas
          </Text>
          <View style={{ 
            height: 150, 
            backgroundColor: '#f5f5f5', 
            borderRadius: 8, 
            padding: 10 
          }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120 }}>
                {data.map((item, index) => {
                  const value = getMetricValue(item, metric);
                  const height = maxValue > 0 ? (value / maxValue) * 100 : 10;
                  const isPeak = peakHours.some(peak => peak.hour === item.hour);
                  
                  return (
                    <View key={index} style={{ 
                      alignItems: 'center', 
                      marginHorizontal: 4, 
                      minWidth: 50 
                    }}>
                      <View style={{ alignItems: 'center', marginBottom: 8 }}>
                        <Text style={{ 
                          fontSize: 10, 
                          color: '#6b7280' 
                        }}>
                          {formatHour(item.hour)}
                        </Text>
                        <Text style={{ 
                          fontSize: 10, 
                          fontWeight: '600', 
                          color: '#1f2937' 
                        }}>
                          {formatNumber(value)}
                        </Text>
                      </View>
                      <View
                        style={{
                          width: 32,
                          borderTopLeftRadius: 4,
                          borderTopRightRadius: 4,
                          height: Math.max(height, 10),
                          backgroundColor: isPeak ? getMetricColor(metric) : `${getMetricColor(metric)}80`
                        }}
                      />
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Cards lado a lado */}
        <View style={{ flexDirection: 'row' }}>
          {/* Horários de Pico */}
          <View style={{ 
            backgroundColor: '#f0fdf4', 
            borderRadius: 8, 
            padding: 12,
            flex: 1,
            marginRight: 6
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Image 
                source={require('../../assets/Icons/Dashboard/foguete.webp')} 
                style={{ width: 24, height: 24, marginRight: 6 }}
                resizeMode="contain"
              />
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '600', 
                color: '#166534'
              }}>
                Horários de Pico
              </Text>
            </View>
            <View>
              {peakHours.map((item) => (
                <View key={item.hour} style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: 4
                }}>
                  <Text style={{ 
                    fontSize: 12, 
                    color: '#16a34a' 
                  }}>
                    {formatHour(item.hour)}
                  </Text>
                  <Text style={{ 
                    fontSize: 12, 
                    fontWeight: '600', 
                    color: '#15803d' 
                  }}>
                    {formatNumber(getMetricValue(item, metric))}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Horários de Baixa */}
          <View style={{ 
            backgroundColor: '#fef2f2', 
            borderRadius: 8, 
            padding: 12,
            flex: 1,
            marginLeft: 6
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Image 
                source={require('../../assets/Icons/Dashboard/Horarios de baixa.webp')} 
                style={{ width: 24, height: 24, marginRight: 6 }}
                resizeMode="contain"
              />
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '600', 
                color: '#991b1b'
              }}>
                Horários de Baixa
              </Text>
            </View>
            <View>
              {offPeakHours.map((item) => (
                <View key={item.hour} style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: 4
                }}>
                  <Text style={{ 
                    fontSize: 12, 
                    color: '#dc2626' 
                  }}>
                    {formatHour(item.hour)}
                  </Text>
                  <Text style={{ 
                    fontSize: 12, 
                    fontWeight: '600', 
                    color: '#b91c1c' 
                  }}>
                    {formatNumber(getMetricValue(item, metric))}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Componente para aba de Conversão
  const ConversionTab = () => {
    const metric = 'conversion';
    const maxValue = getMaxValue(metric);
    const peakHours = getPeakHours(metric);
    const offPeakHours = getOffPeakHours(metric);

    return (
      <View style={{ flex: 1 }}>
        {/* Gráfico de Barras */}
        <View style={{ marginBottom: 16 }}>
          <Text style={{ 
            fontSize: 14, 
            fontWeight: '600', 
            color: '#1f2937', 
            marginBottom: 12 
          }}>
            Gráfico de Conversão
          </Text>
          <View style={{ 
            height: 150, 
            backgroundColor: '#f5f5f5', 
            borderRadius: 8, 
            padding: 10 
          }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120 }}>
                {data.map((item, index) => {
                  const value = getMetricValue(item, metric);
                  const height = maxValue > 0 ? (value / maxValue) * 100 : 10;
                  const isPeak = peakHours.some(peak => peak.hour === item.hour);
                  
                  return (
                    <View key={index} style={{ 
                      alignItems: 'center', 
                      marginHorizontal: 4, 
                      minWidth: 50 
                    }}>
                      <View style={{ alignItems: 'center', marginBottom: 8 }}>
                        <Text style={{ 
                          fontSize: 10, 
                          color: '#6b7280' 
                        }}>
                          {formatHour(item.hour)}
                        </Text>
                        <Text style={{ 
                          fontSize: 10, 
                          fontWeight: '600', 
                          color: '#1f2937' 
                        }}>
                          {formatPercentage(value)}
                        </Text>
                      </View>
                      <View
                        style={{
                          width: 32,
                          borderTopLeftRadius: 4,
                          borderTopRightRadius: 4,
                          height: Math.max(height, 10),
                          backgroundColor: isPeak ? getMetricColor(metric) : `${getMetricColor(metric)}80`
                        }}
                      />
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Cards lado a lado */}
        <View style={{ flexDirection: 'row' }}>
          {/* Horários de Pico */}
          <View style={{ 
            backgroundColor: '#f0fdf4', 
            borderRadius: 8, 
            padding: 12,
            flex: 1,
            marginRight: 6
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Image 
                source={require('../../assets/Icons/Dashboard/foguete.webp')} 
                style={{ width: 24, height: 24, marginRight: 6 }}
                resizeMode="contain"
              />
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '600', 
                color: '#166534'
              }}>
                Horários de Pico
              </Text>
            </View>
            <View>
              {peakHours.map((item) => (
                <View key={item.hour} style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: 4
                }}>
                  <Text style={{ 
                    fontSize: 12, 
                    color: '#16a34a' 
                  }}>
                    {formatHour(item.hour)}
                  </Text>
                  <Text style={{ 
                    fontSize: 12, 
                    fontWeight: '600', 
                    color: '#15803d' 
                  }}>
                    {formatPercentage(getMetricValue(item, metric))}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Horários de Baixa */}
          <View style={{ 
            backgroundColor: '#fef2f2', 
            borderRadius: 8, 
            padding: 12,
            flex: 1,
            marginLeft: 6
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
              <Image 
                source={require('../../assets/Icons/Dashboard/Horarios de baixa.webp')} 
                style={{ width: 24, height: 24, marginRight: 6 }}
                resizeMode="contain"
              />
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '600', 
                color: '#991b1b'
              }}>
                Horários de Baixa
              </Text>
            </View>
            <View>
              {offPeakHours.map((item) => (
                <View key={item.hour} style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  marginBottom: 4
                }}>
                  <Text style={{ 
                    fontSize: 12, 
                    color: '#dc2626' 
                  }}>
                    {formatHour(item.hour)}
                  </Text>
                  <Text style={{ 
                    fontSize: 12, 
                    fontWeight: '600', 
                    color: '#b91c1c' 
                  }}>
                    {formatPercentage(getMetricValue(item, metric))}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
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
          Horários de Pico
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ 
            fontSize: 12, 
            color: '#6b7280'
          }}>
            Análise Temporal
          </Text>
        </View>
      </View>

      {/* Seletor de Métrica (abas simples) */}
      <View style={{ 
        flexDirection: 'row', 
        backgroundColor: '#f5f5f5', 
        borderRadius: 8, 
        padding: 4, 
        marginBottom: 16 
      }}>
        {[
          { key: 'views', label: 'Visualizações', icon: 'eye-outline' },
          { key: 'sales', label: 'Vendas', icon: 'bag-outline' },
          { key: 'conversion', label: 'Conversão', icon: 'trending-up-outline' }
        ].map((metric) => (
          <TouchableOpacity
            key={metric.key}
            style={{
              flex: 1,
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 6,
              backgroundColor: selectedMetric === metric.key ? '#ffffff' : 'transparent',
              shadowColor: selectedMetric === metric.key ? '#000' : 'transparent',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.1,
              shadowRadius: 2,
              elevation: selectedMetric === metric.key ? 2 : 0,
            }}
            onPress={() => setSelectedMetric(metric.key as any)}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons 
                name={metric.icon as any} 
                size={16} 
                color={selectedMetric === metric.key ? "#FFA368" : "#6b7280"} 
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '500',
                  marginLeft: 4,
                  color: selectedMetric === metric.key ? "#FFA368" : "#6b7280"
                }}
              >
                {metric.label}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Conteúdo das abas */}
      {selectedMetric === 'views' && <ViewsTab />}
      {selectedMetric === 'sales' && <SalesTab />}
      {selectedMetric === 'conversion' && <ConversionTab />}
    </View>
  );
}