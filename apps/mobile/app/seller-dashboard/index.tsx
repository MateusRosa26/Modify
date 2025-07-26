import React from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView,
  Dimensions 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/use-auth';

const { width } = Dimensions.get('window');

// Mock data para demonstração
const mockStats = {
  totalSales: 'R$ 12.450',
  totalOrders: 127,
  averageTicket: 'R$ 98',
  activeProducts: 24,
  pendingOrders: 8,
  visits: 342,
  conversion: '5,2%',
  monthlyGrowth: '+12%',
  rating: 4.8,
  responseTime: '2h',
};

const mockRecentOrders = [
  { id: '1', customer: 'Maria Silva', product: 'Vestido Upcycling', value: 'R$ 299', status: 'pending' },
  { id: '2', customer: 'Ana Costa', product: 'Blusa Vintage', value: 'R$ 189', status: 'confirmed' },
  { id: '3', customer: 'João Santos', product: 'Jaqueta Custom', value: 'R$ 450', status: 'in_progress' },
];

const StatCard = ({ title, value, subtitle, icon, onPress }: {
  title: string;
  value: string;
  subtitle?: string;
  icon: string;
  onPress?: () => void;
}) => (
  <TouchableOpacity 
    className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex-1 mx-1"
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View className="flex-row items-center justify-between mb-3">
      <Text className="text-sm font-medium text-text-secondary">{title}</Text>
      <View className="w-8 h-8 bg-primary/10 rounded-lg items-center justify-center">
        <Ionicons name={icon as any} size={16} color="#E6A57E" />
      </View>
    </View>
    <Text className="text-xl font-bold text-text mb-1">{value}</Text>
    {subtitle && (
      <Text className="text-xs text-text-secondary">{subtitle}</Text>
    )}
  </TouchableOpacity>
);

const OrderItem = ({ order }: { order: any }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-amber-100 text-amber-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'confirmed': return 'Confirmado';
      case 'in_progress': return 'Em Produção';
      default: return 'Status';
    }
  };

  return (
    <View className="bg-white rounded-lg p-4 mb-3 shadow-sm border border-gray-100">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="font-semibold text-text">{order.customer}</Text>
        <Text className="font-bold text-black">{order.value}</Text>
      </View>
      <Text className="text-sm text-text-secondary mb-2">{order.product}</Text>
      <View className="flex-row items-center justify-between">
        <View className={`px-2 py-1 rounded-full ${getStatusColor(order.status)}`}>
          <Text className="text-xs font-medium">{getStatusText(order.status)}</Text>
        </View>
        <TouchableOpacity>
          <Text className="text-black text-sm font-medium">Ver detalhes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function SellerDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'add-product':
        router.push('/seller-dashboard/products');
        break;
      case 'view-orders':
        router.push('/seller-dashboard/orders');
        break;
      case 'chat':
        router.push('/seller-dashboard/chat');
        break;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header com saudação e ícone de Configurações */}
        <View className="px-4 pt-4 pb-6 flex-row items-start justify-between">
          {/* Saudação */}
          <View className="flex-1">
            <Text className="text-2xl font-bold text-text mb-1">
              Olá, {user?.firstName || 'Vendedor'}! 👋
            </Text>
            <Text className="text-text-secondary">
              Gerencie seu negócio e acompanhe suas vendas
            </Text>
          </View>

          {/* Botão Home */}
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Home"
            onPress={() => router.push({ pathname: '/home' })}
            className="p-2 rounded-full bg-gray-100 ml-2"
          >
            <Ionicons name="home" size={20} color="#000" />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View className="px-4 mb-6">
          <Text className="text-lg font-semibold text-text mb-3">Ações Rápidas</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity 
              className="bg-primary rounded-xl p-4 flex-1 items-center"
              onPress={() => handleQuickAction('add-product')}
            >
              <Ionicons name="add-circle-outline" size={24} color="white" />
              <Text className="text-white font-medium mt-1">Adicionar Produto</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="bg-secondary rounded-xl p-4 flex-1 items-center"
              onPress={() => handleQuickAction('view-orders')}
            >
              <Ionicons name="receipt-outline" size={24} color="white" />
              <Text className="text-white font-medium mt-1">Ver Pedidos</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Grid */}
        <View className="px-4 mb-6">
          <Text className="text-lg font-semibold text-text mb-3">Estatísticas</Text>
          
          {/* Row 1 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Vendas Totais"
              value={mockStats.totalSales}
              subtitle={`${mockStats.monthlyGrowth} vs mês anterior`}
              icon="trending-up-outline"
            />
            <StatCard
              title="Pendentes"
              value={mockStats.pendingOrders.toString()}
              subtitle="Pedidos a enviar"
              icon="time-outline"
              onPress={() => handleQuickAction('view-orders')}
            />
          </View>

          {/* Row 2 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Ticket Médio"
              value={mockStats.averageTicket}
              subtitle="Por pedido"
              icon="calculator-outline"
            />
            <StatCard
              title="Visitas"
              value={mockStats.visits.toString()}
              subtitle="Últimos 7 dias"
              icon="eye-outline"
            />
          </View>

          {/* Row 3 */}
          <View className="flex-row">
            <StatCard
              title="Conversão"
              value={mockStats.conversion}
              subtitle="Vendas/Visitas"
              icon="swap-vertical-outline"
            />
            <StatCard
              title="Produtos Ativos"
              value={mockStats.activeProducts.toString()}
              subtitle="No catálogo"
              icon="cube-outline"
            />
          </View>
        </View>

        {/* Gráfico Semanal */}
        <View className="px-4 mb-8">
          <ChartWeekly />
        </View>

        {/* Recent Orders */}
        <View className="px-4 mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-semibold text-text">Pedidos Recentes</Text>
            <TouchableOpacity onPress={() => handleQuickAction('view-orders')}>
              <Text className="text-primary font-medium">Ver todos</Text>
            </TouchableOpacity>
          </View>
          
          {mockRecentOrders.map((order) => (
            <OrderItem key={order.id} order={order} />
          ))}
        </View>

        {/* Additional Actions */}
        <View className="px-4 pb-8">
          <Text className="text-lg font-semibold text-text mb-3">Mais Ações</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity 
              className="bg-white border border-primary rounded-xl p-4 flex-1 items-center"
              onPress={() => handleQuickAction('chat')}
            >
              <Ionicons name="chatbubble-outline" size={24} color="#E6A57E" />
              <Text className="text-primary font-medium mt-1">Mensagens</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="bg-white border border-secondary rounded-xl p-4 flex-1 items-center"
              onPress={() => router.push('/seller-dashboard/settings')}
            >
              <Ionicons name="settings-outline" size={24} color="#7A8450" />
              <Text className="text-secondary font-medium mt-1">Configurações</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 

// Componente gráfico semanal simples
const ChartWeekly = () => {
  const data = [1200, 900, 1500, 700, 2000, 1800, 950];
  const labels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const max = Math.max(...data);

  return (
    <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <Text className="font-semibold text-text mb-4">Vendas da Semana (R$)</Text>
      <View className="flex-row items-end justify-between h-48">
        {data.map((v, idx) => (
          <View key={idx} className="items-center flex-1 mx-1">
            <View
              style={{ height: (v / max) * 160 }}
              className="w-full bg-primary rounded-t-md"
            />
            <Text className="text-xs mt-1 text-text-secondary">{labels[idx]}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}; 