import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView,
  Dimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Mock data para analytics
const mockAnalytics = {
  periods: {
    '7d': {
      revenue: 'R$ 2.450',
      orders: 18,
      views: 342,
      conversion: '5.2%',
      growth: '+15%'
    },
    '30d': {
      revenue: 'R$ 12.450',
      orders: 89,
      views: 1.523,
      conversion: '5.8%',
      growth: '+22%'
    },
    '90d': {
      revenue: 'R$ 28.300',
      orders: 203,
      views: 4.102,
      conversion: '4.9%',
      growth: '+18%'
    }
  },
  topProducts: [
    { name: 'Vestido Upcycling Floral', sales: 12, revenue: 'R$ 3.588' },
    { name: 'Blusa Vintage Anos 90', sales: 8, revenue: 'R$ 1.512' },
    { name: 'Jaqueta Custom Denim', sales: 5, revenue: 'R$ 2.250' },
  ],
  chartData: [
    { day: 'Seg', value: 450 },
    { day: 'Ter', value: 680 },
    { day: 'Qua', value: 590 },
    { day: 'Qui', value: 320 },
    { day: 'Sex', value: 780 },
    { day: 'Sab', value: 890 },
    { day: 'Dom', value: 420 },
  ]
};

const MetricCard = ({ title, value, subtitle, trend, icon }: {
  title: string;
  value: string;
  subtitle: string;
  trend: string;
  icon: string;
}) => (
  <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex-1">
    <View className="flex-row items-center justify-between mb-3">
      <View className="w-10 h-10 bg-primary/10 rounded-lg items-center justify-center">
        <Ionicons name={icon as any} size={20} color="#E6A57E" />
      </View>
      <View className={`px-2 py-1 rounded-full ${trend.startsWith('+') ? 'bg-green-100' : 'bg-red-100'}`}>
        <Text className={`text-xs font-medium ${trend.startsWith('+') ? 'text-green-800' : 'text-red-800'}`}>
          {trend}
        </Text>
      </View>
    </View>
    <Text className="text-2xl font-bold text-text mb-1">{value}</Text>
    <Text className="text-sm font-medium text-text-secondary mb-1">{title}</Text>
    <Text className="text-xs text-text-secondary">{subtitle}</Text>
  </View>
);

const SimpleChart = ({ data }: { data: any[] }) => {
  const maxValue = Math.max(...data.map(item => item.value));
  
  return (
    <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <Text className="text-lg font-semibold text-text mb-4">Vendas dos Últimos 7 Dias</Text>
      
      <View className="flex-row items-end justify-between h-32 mb-2">
        {data.map((item, index) => {
          const height = (item.value / maxValue) * 100;
          return (
            <View key={index} className="flex-1 items-center">
              <View 
                className="bg-primary rounded-t-sm w-6 mb-2"
                style={{ height: `${height}%`, minHeight: 8 }}
              />
              <Text className="text-xs text-text-secondary">{item.day}</Text>
            </View>
          );
        })}
      </View>
      
      <View className="flex-row items-center justify-center mt-2">
        <View className="w-3 h-3 bg-primary rounded-full mr-2" />
        <Text className="text-sm text-text-secondary">Receita diária</Text>
      </View>
    </View>
  );
};

const TopProductItem = ({ product, index }: { product: any; index: number }) => (
  <View className="flex-row items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
    <View className="flex-row items-center flex-1">
      <View className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center mr-3">
        <Text className="text-sm font-semibold text-gray-600">#{index + 1}</Text>
      </View>
      <View className="flex-1">
        <Text className="font-medium text-text" numberOfLines={1}>{product.name}</Text>
        <Text className="text-sm text-text-secondary">{product.sales} vendas</Text>
      </View>
    </View>
    <Text className="font-bold text-primary">{product.revenue}</Text>
  </View>
);

export default function SellerAnalytics() {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  
  const currentData = mockAnalytics.periods[selectedPeriod];

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 pt-4 pb-6">
          <Text className="text-2xl font-bold text-text mb-1">Analytics</Text>
          <Text className="text-text-secondary">Acompanhe o desempenho do seu negócio</Text>
        </View>

        {/* Period Selector */}
        <View className="px-4 mb-6">
          <View className="flex-row bg-gray-100 rounded-xl p-1">
            {(['7d', '30d', '90d'] as const).map((period) => (
              <TouchableOpacity
                key={period}
                className={`flex-1 py-2 rounded-lg items-center ${
                  selectedPeriod === period ? 'bg-white shadow-sm' : ''
                }`}
                onPress={() => setSelectedPeriod(period)}
              >
                <Text className={`text-sm font-medium ${
                  selectedPeriod === period ? 'text-text' : 'text-text-secondary'
                }`}>
                  {period === '7d' ? '7 dias' : period === '30d' ? '30 dias' : '90 dias'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Key Metrics */}
        <View className="px-4 mb-6">
          <View className="flex-row gap-3 mb-3">
            <MetricCard
              title="Receita"
              value={currentData.revenue}
              subtitle="No período"
              trend={currentData.growth}
              icon="cash-outline"
            />
            <MetricCard
              title="Pedidos"
              value={currentData.orders.toString()}
              subtitle="Vendas realizadas"
              trend={currentData.growth}
              icon="receipt-outline"
            />
          </View>
          
          <View className="flex-row gap-3">
            <MetricCard
              title="Visualizações"
              value={currentData.views.toLocaleString()}
              subtitle="Produtos vistos"
              trend="+8%"
              icon="eye-outline"
            />
            <MetricCard
              title="Conversão"
              value={currentData.conversion}
              subtitle="Taxa de vendas"
              trend="+2.1%"
              icon="trending-up-outline"
            />
          </View>
        </View>

        {/* Chart */}
        <View className="px-4 mb-6">
          <SimpleChart data={mockAnalytics.chartData} />
        </View>

        {/* Top Products */}
        <View className="px-4 mb-6">
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <Text className="text-lg font-semibold text-text mb-4">Produtos Mais Vendidos</Text>
            {mockAnalytics.topProducts.map((product, index) => (
              <TopProductItem key={index} product={product} index={index} />
            ))}
          </View>
        </View>

        {/* Additional Insights */}
        <View className="px-4 mb-8">
          <View className="bg-primary/5 rounded-xl p-4 border border-primary/10">
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 bg-primary/10 rounded-full items-center justify-center mr-3">
                <Ionicons name="bulb-outline" size={20} color="#E6A57E" />
              </View>
              <Text className="text-lg font-semibold text-text">Insights</Text>
            </View>
            
            <View className="space-y-2">
              <Text className="text-sm text-text-secondary mb-2">
                • Seus produtos vintage têm 23% mais engajamento
              </Text>
              <Text className="text-sm text-text-secondary mb-2">
                • Melhor horário para postar: 14h-18h
              </Text>
              <Text className="text-sm text-text-secondary">
                • Considere adicionar mais produtos upcycling - alta demanda
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 