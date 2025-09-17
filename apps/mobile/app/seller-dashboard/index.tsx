import { useRouter } from "expo-router";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../hooks/use-auth";
import { useSellerAnalytics } from "../../hooks/use-seller-analytics";
import { useSellerDashboard } from "../../hooks/use-seller-dashboard";
import { useProfile } from "../../hooks/use-profile";
import { SafeLayout, ScreenContainer } from "../../components/SafeLayout";

const { width } = Dimensions.get("window");

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  onPress,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: string;
  onPress?: () => void;
}) => (
  <TouchableOpacity
    className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100 flex-1 mx-1"
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View className="flex-row items-center justify-between mb-3">
      <Text className="text-sm font-medium text-text-secondary">{title}</Text>
      <View className="w-8 h-8 bg-brand-100 rounded-lg items-center justify-center">
        <Text className="text-icon-primary">
          <Ionicons name={icon as any} size={16} color="currentColor" />
        </Text>
      </View>
    </View>
    <Text className="text-xl font-bold text-text-primary mb-1">{value}</Text>
    {subtitle && (
      <Text className="text-xs text-text-secondary">{subtitle}</Text>
    )}
  </TouchableOpacity>
);

// Componente para seleção de período
const PeriodSelector = ({
  selectedPeriod,
  onPeriodChange,
}: {
  selectedPeriod: '7d' | '30d' | '60d';
  onPeriodChange: (period: '7d' | '30d' | '60d') => void;
}) => {
  const periods = [
    { key: '7d', label: '7 dias' },
    { key: '30d', label: '30 dias' },
    { key: '60d', label: '60 dias' },
  ] as const;

  return (
    <View className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100 mb-4">
      <Text className="text-sm font-medium text-text-secondary mb-3">
        Período de Análise
      </Text>
      <View className="flex-row gap-2">
        {periods.map((period) => (
          <TouchableOpacity
            key={period.key}
            onPress={() => onPeriodChange(period.key)}
            className={`px-4 py-2 rounded-lg flex-1 items-center ${
              selectedPeriod === period.key
                ? 'bg-brand-500'
                : 'bg-neutral-100'
            }`}
          >
            <Text
              className={`text-sm font-medium ${
                selectedPeriod === period.key
                  ? 'text-white'
                  : 'text-text-secondary'
              }`}
            >
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const OrderItem = ({ order }: { order: any }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800";
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendente";
      case "confirmed":
        return "Confirmado";
      case "in_progress":
        return "Em Produção";
      default:
        return "Status";
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <View className="bg-cardBg-primary rounded-lg p-4 mb-3 shadow-sm border border-neutral-100">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="font-semibold text-text-primary">{order.customer_name}</Text>
        <Text className="font-bold text-text-primary">
          {formatCurrency(order.value)}
        </Text>
      </View>
      <Text className="text-sm text-text-secondary mb-2">
        {order.product_name}
      </Text>
      <View className="flex-row items-center justify-between">
        <View
          className={`px-2 py-1 rounded-full ${getStatusColor(order.status)}`}
        >
          <Text className="text-xs font-medium">
            {getStatusText(order.status)}
          </Text>
        </View>
        <TouchableOpacity>
          <Text className="text-text-secondary text-sm font-medium">Ver detalhes</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function SellerDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile, isLoading: isLoadingProfile } = useProfile();
  
  // Estado para período selecionado
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '60d'>('30d');
  
  // Usar analytics FREE reais com período selecionado
  const { data: analytics, isLoading: isLoadingAnalytics, error: analyticsError } = useSellerAnalytics(selectedPeriod);
  
  const {
    recentOrders,
    isLoading: isLoadingOrders,
    error: ordersError,
    upgradeToSeller,
    isUpgrading,
    refetch,
  } = useSellerDashboard();

  const handleQuickAction = (action: string) => {
    switch (action) {
      case "add-product":
        router.push("/seller-dashboard/products");
        break;
      case "view-orders":
        router.push("/seller-dashboard/orders");
        break;
      case "messages":
        // Navegar para chat quando implementado
        console.log("Chat não implementado ainda");
        break;
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  // Verificar se usuário precisa ser upgradeado para vendedor
  const needsUpgrade = profile && profile.user_type !== "SELLER";

  // Loading state
  if (isLoadingAnalytics || isLoadingOrders || isLoadingProfile) {
    return (
      <SafeLayout className="flex-1 bg-background items-center justify-center">
        <Text className="text-success-500">
          <ActivityIndicator size="large" color="currentColor" />
        </Text>
        <Text className="mt-4 text-text-secondary">
          Carregando dashboard...
        </Text>
      </SafeLayout>
    );
  }

  // Error state
  if (analyticsError || ordersError) {
    return (
      <SafeLayout className="flex-1 bg-background items-center justify-center p-4">
        <Text className="text-error-500">
          <Ionicons name="alert-circle-outline" size={48} color="currentColor" />
        </Text>
        <Text className="text-lg font-semibold text-text-primary mt-4 text-center">
          Erro ao carregar dashboard
        </Text>
        <Text className="text-text-secondary mt-2 text-center">
          {analyticsError instanceof Error ? analyticsError.message : 
           ordersError instanceof Error ? ordersError.message : "Erro desconhecido"}
        </Text>
        <TouchableOpacity
          className="bg-cta rounded-xl px-6 py-3 mt-4"
          onPress={refetch}
        >
          <Text className="text-white font-semibold">Tentar novamente</Text>
        </TouchableOpacity>
      </SafeLayout>
    );
  }

  // Upgrade to seller prompt
  if (needsUpgrade) {
    return (
      <SafeLayout className="flex-1 bg-background items-center justify-center p-4">
        <Text className="text-icon-primary">
          <Ionicons name="storefront-outline" size={64} color="currentColor" />
        </Text>
        <Text className="text-2xl font-bold text-text-primary mt-4 text-center">
          Torne-se um Vendedor
        </Text>
        <Text className="text-text-secondary mt-2 text-center">
          Para acessar o dashboard de vendedor, você precisa ativar sua conta
          como vendedor.
        </Text>
        <TouchableOpacity
          className="bg-cta rounded-xl px-8 py-4 mt-6"
          onPress={upgradeToSeller}
          disabled={isUpgrading}
        >
          {isUpgrading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-semibold text-lg">
              Ativar Conta de Vendedor
            </Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity className="mt-4" onPress={() => router.push("/home")}>
          <Text className="text-text-secondary">Voltar ao início</Text>
        </TouchableOpacity>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header com saudação e ícone de Home */}
        <View className="px-4 pt-2 pb-6 flex-row items-start justify-between">
          <View className="flex-1">
                       <Text className="text-2xl font-bold text-text-primary mb-1">
             Olá, {profile?.first_name || user?.name || "Vendedor"}! 👋
           </Text>
            <Text className="text-text-secondary">
              Gerencie seu negócio e acompanhe suas vendas
            </Text>
          </View>
                     <TouchableOpacity
             accessibilityRole="button"
             accessibilityLabel="Home"
             onPress={() => router.push("/home")}
             className="p-2 rounded-full bg-neutral-100 ml-2"
           >
             <Text className="text-icon-neutral">
               <Ionicons name="home" size={20} color="currentColor" />
             </Text>
           </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View className="px-4 mb-6">
                     <Text className="text-lg font-semibold text-text-primary mb-3">
             Ações Rápidas
           </Text>
          <View className="flex-row gap-3">
                         <TouchableOpacity
               className="bg-cta rounded-xl p-4 flex-1 items-center"
               onPress={() => handleQuickAction("add-product")}
             >
               <Ionicons name="add-circle-outline" size={24} color="white" />
               <Text className="text-white font-medium mt-1">
                 Adicionar Produto
               </Text>
             </TouchableOpacity>

             <TouchableOpacity
               className="bg-brand-400 rounded-xl p-4 flex-1 items-center"
               onPress={() => handleQuickAction("view-orders")}
             >
               <Ionicons name="receipt-outline" size={24} color="white" />
               <Text className="text-white font-medium mt-1">Ver Pedidos</Text>
             </TouchableOpacity>
          </View>
        </View>

        {/* Period Selector */}
        <View className="px-4 mb-4">
          <PeriodSelector
            selectedPeriod={selectedPeriod}
            onPeriodChange={setSelectedPeriod}
          />
        </View>

        {/* Stats Grid */}
        <View className="px-4 mb-6">
                     <Text className="text-lg font-semibold text-text-primary mb-3">
             Estatísticas
           </Text>

          {/* Row 1 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Receita Total"
              value={analytics ? formatCurrency(analytics.sales_revenue) : "R$ 0"}
              subtitle={`Últimos ${selectedPeriod === '7d' ? '7' : selectedPeriod === '30d' ? '30' : '60'} dias`}
              icon="trending-up-outline"
            />
            <StatCard
              title="Vendas"
              value={analytics ? analytics.sales_count.toString() : "0"}
              subtitle="Pedidos realizados"
              icon="bag-outline"
              onPress={() => handleQuickAction("view-orders")}
            />
          </View>

          {/* Row 2 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Ticket Médio"
              value={analytics ? formatCurrency(analytics.avg_ticket) : "R$ 0"}
              subtitle="Por pedido"
              icon="calculator-outline"
            />
            <StatCard
              title="Visitas"
              value={analytics ? (analytics.product_views + analytics.store_views).toString() : "0"}
              subtitle="Produtos + Loja"
              icon="eye-outline"
            />
          </View>

          {/* Row 3 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Conversão"
              value={analytics ? formatPercentage(analytics.conversion_rate) : "0%"}
              subtitle="Vendas/Visitas"
              icon="swap-vertical-outline"
            />
            <StatCard
              title="Avaliação"
              value={analytics ? analytics.customer_rating.toFixed(1) : "0.0"}
              subtitle="Média dos clientes"
              icon="star-outline"
            />
          </View>

          {/* Row 4 - Saldo a Receber */}
          <View className="flex-row">
            <StatCard
              title="Saldo a Receber"
              value={analytics ? formatCurrency(analytics.pending_balance) : "R$ 0"}
              subtitle="Valores pendentes"
              icon="wallet-outline"
            />
            <View className="flex-1 mx-1" />
          </View>
        </View>

        {/* Gráfico Semanal */}
        <View className="px-4 mb-8">
          <ChartWeekly />
        </View>

        {/* Recent Orders */}
        <View className="px-4 mb-6">
          <View className="flex-row items-center justify-between mb-3">
                         <Text className="text-lg font-semibold text-text-primary">
               Pedidos Recentes
             </Text>
            <TouchableOpacity onPress={() => handleQuickAction("view-orders")}>
                             <Text className="text-text-secondary font-medium">Ver todos</Text>
            </TouchableOpacity>
          </View>

          {recentOrders && recentOrders.length > 0 ? (
            recentOrders.map((order) => (
              <OrderItem key={order.id} order={order} />
            ))
          ) : (
                         <View className="bg-cardBg-primary rounded-lg p-8 items-center">
               <Text className="text-icon-neutral">
                 <Ionicons name="receipt-outline" size={48} color="currentColor" />
               </Text>
               <Text className="text-text-secondary mt-2">
                 Nenhum pedido ainda
               </Text>
             </View>
          )}
        </View>

        {/* Additional Actions */}
        <View className="px-4 pb-20">
                     <Text className="text-lg font-semibold text-text-primary mb-3">
             Mais Ações
           </Text>
          
          {/* Row 1 */}
          <View className="flex-row gap-3 mb-3">
                         <TouchableOpacity
               className="bg-cardBg-primary border border-brand-500 rounded-xl p-4 flex-1 items-center"
               onPress={() => router.push("/seller-dashboard/settings")}
             >
               <Text className="text-icon-primary">
                 <Ionicons name="settings-outline" size={24} color="currentColor" />
               </Text>
               <Text className="text-text-secondary font-medium mt-1">Configurações</Text>
             </TouchableOpacity>

             <TouchableOpacity
               className="bg-cardBg-primary border border-brand-400 rounded-xl p-4 flex-1 items-center"
               onPress={() => router.push("/seller-dashboard/analytics")}
             >
               <Text className="text-icon-primary">
                 <Ionicons name="analytics-outline" size={24} color="currentColor" />
               </Text>
               <Text className="text-text-secondary font-medium mt-1">Analytics</Text>
             </TouchableOpacity>
          </View>

          {/* Row 2 */}
          <View className="flex-row gap-3 mb-3">
                         <TouchableOpacity
               className="bg-cardBg-primary border border-info-300 rounded-xl p-4 flex-1 items-center"
               onPress={() => router.push("/seller-dashboard/size-tables")}
             >
               <Text className="text-info-600">
                 <Ionicons name="resize-outline" size={24} color="currentColor" />
               </Text>
               <Text className="text-info-700 font-medium mt-1">Tabelas</Text>
             </TouchableOpacity>

             <TouchableOpacity
               className="bg-cardBg-primary border border-neutral-300 rounded-xl p-4 flex-1 items-center"
               onPress={() => router.push("/seller-dashboard/chat")}
             >
               <Text className="text-icon-neutral">
                 <Ionicons name="chatbubble-outline" size={24} color="currentColor" />
               </Text>
               <Text className="text-text-secondary font-medium mt-1">Chat</Text>
             </TouchableOpacity>
          </View>

          {/* Row 3 */}
          <View className="flex-row gap-3">
                         <TouchableOpacity
               className="bg-cardBg-primary border border-neutral-300 rounded-xl p-4 flex-1 items-center"
               onPress={() => router.push("/seller-dashboard/reviews")}
             >
               <Text className="text-icon-neutral">
                 <Ionicons name="star-outline" size={24} color="currentColor" />
               </Text>
               <Text className="text-text-secondary font-medium mt-1">Avaliações</Text>
             </TouchableOpacity>

            <View className="flex-1" />
          </View>
        </View>
      </ScrollView>
      
      {/* Navbar customizada - Integrada ao SafeLayout */}
      <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-neutral-200 shadow-lg">
        <TouchableOpacity
          className="items-center flex-1 py-2"
          onPress={() => router.push("/seller-dashboard")}
        >
          <Ionicons name="home-outline" size={24} color="#E6A57E" />
          <Text className="text-xs font-medium mt-1 text-brand-400">Dashboard</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className="items-center flex-1 py-2"
          onPress={() => router.push("/seller-dashboard/products")}
        >
          <Ionicons name="cube-outline" size={24} color="#6B7280" />
          <Text className="text-xs font-medium mt-1 text-neutral-500">Produtos</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className="items-center flex-1 py-2"
          onPress={() => router.push("/seller-dashboard/pricing")}
        >
          <Ionicons name="card-outline" size={24} color="#6B7280" />
          <Text className="text-xs font-medium mt-1 text-neutral-500">Planos</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className="items-center flex-1 py-2"
          onPress={() => router.push("/seller-dashboard/guide")}
        >
          <Ionicons name="book-outline" size={24} color="#6B7280" />
          <Text className="text-xs font-medium mt-1 text-neutral-500">Guia</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className="items-center flex-1 py-2"
          onPress={() => router.push("/seller-dashboard/analytics")}
        >
          <Ionicons name="analytics-outline" size={24} color="#6B7280" />
          <Text className="text-xs font-medium mt-1 text-neutral-500">Analytics</Text>
        </TouchableOpacity>
      </View>
    </SafeLayout>
  );
}

// Componente gráfico semanal simples
const ChartWeekly = () => {
  const data = [1200, 900, 1500, 700, 2000, 1800, 950];
  const labels = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const max = Math.max(...data);

     return (
     <View className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100">
       <Text className="font-semibold text-text-primary mb-4">
         Vendas da Semana (R$)
       </Text>
       <View className="flex-row items-end justify-between h-48">
         {data.map((v, idx) => (
           <View key={idx} className="items-center flex-1 mx-1">
             <View
               style={{ height: (v / max) * 160 }}
               className="w-full bg-brand-500 rounded-t-md"
             />
             <Text className="text-xs mt-1 text-text-secondary">
               {labels[idx]}
             </Text>
           </View>
         ))}
       </View>
     </View>
   );
};
