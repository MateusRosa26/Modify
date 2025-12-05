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
import { useAuthSupabase } from "../../hooks/use-auth-supabase";
import { useSellerAnalytics } from "../../hooks/use-seller-analytics";
import { useSellerDashboard } from "../../hooks/use-seller-dashboard";
import { useProfile } from "../../hooks/use-profile";
import { SafeLayout, ScreenContainer } from "../../components/SafeLayout";
import { SubscriptionStatusCard } from "../../components/SubscriptionStatusCard";
import SvgIcon from "../../components/SvgIcon";
// Importar ícones SVG do dashboard
import AlertaIcon from "../../assets/Icons/Icones Principais/Alerta.svg";
import VendedorIcon from "../../assets/Icons/Icones Principais/Vendedor.svg";
import VoltarIcon from "../../assets/Icons/Icones Principais/Voltar.svg";
import AdicionarIcon from "../../assets/Icons/Icones Principais/Adicionar.svg";
import TotalPedidosIcon from "../../assets/Icons/Dashboard/Total de pedidos.svg";
import CrescimentoGrowthIcon from "../../assets/Icons/Dashboard/Crescimento growth.svg";
import ProdutosAtivosIcon from "../../assets/Icons/Dashboard/Produtos Ativos.svg";
import VisitasIcon from "../../assets/Icons/Dashboard/visitas.svg";
import TicketMedioIcon from "../../assets/Icons/Dashboard/Ticket medio.svg";
import CarteiraIcon from "../../assets/Icons/Icones Principais/Carteira.svg";
import ConfiguracaoIcon from "../../assets/Icons/Icones Principais/Configuracao.svg";
import UsuarioIcon from "../../assets/Icons/Icones Principais/Usuario.svg";
import SuporteIcon from "../../assets/Icons/Icones Principais/Suporte.svg";
import SairContaIcon from "../../assets/Icons/Icones Principais/Sair da conta.svg";

const { width } = Dimensions.get("window");

// Função helper para renderizar ícone SVG (simplificada para SVG)
const renderBoldIconImage = (
  iconImage: any,
  iconSize: number = 28,
  tintColor: string = '#F87B2B'
) => {
  return (
    <SvgIcon
      Svg={iconImage}
      width={iconSize}
      height={iconSize}
      color={tintColor}
    />
  );
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  iconImage,
  iconSize = 26,
  onPress,
  boldIcon = false,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon?: string;
  iconImage?: any;
  iconSize?: number;
  onPress?: () => void;
  boldIcon?: boolean;
}) => {
  // Componente para renderizar ícone SVG (simplificado)
  const renderBoldIcon = () => {
    if (!iconImage) return null;
    return (
      <SvgIcon
        Svg={iconImage}
        width={iconSize}
        height={iconSize}
        color="#000000"
      />
    );
  };

  return (
    <TouchableOpacity
      className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100 flex-1 mx-1"
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-medium text-text-secondary">{title}</Text>
        <View className="w-9 h-9 rounded-lg items-center justify-center">
          {iconImage ? (
            boldIcon ? (
              renderBoldIcon()
            ) : (
              <SvgIcon
                Svg={iconImage}
                width={iconSize}
                height={iconSize}
                color="#000000"
              />
            )
          ) : (
            <Ionicons name={icon as any} size={iconSize} color="#000000" />
          )}
        </View>
      </View>
      <Text className="text-xl font-bold text-text-primary mb-1">{value}</Text>
      {subtitle && (
        <Text className="text-xs text-text-secondary">{subtitle}</Text>
      )}
    </TouchableOpacity>
  );
};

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
  const router = useRouter();
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING_PAYMENT":
      case "pending":
        return "bg-amber-100 text-amber-800";
      case "PAYMENT_CONFIRMED":
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "IN_PRODUCTION":
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING_PAYMENT":
      case "pending":
        return "Pendente";
      case "PAYMENT_CONFIRMED":
      case "confirmed":
        return "Confirmado";
      case "IN_PRODUCTION":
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

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  return (
    <TouchableOpacity
      className="bg-cardBg-primary rounded-lg p-4 mb-3 shadow-sm border border-neutral-100"
      onPress={() => router.push(`/seller-dashboard/orders/${order.id}`)}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text className="font-semibold text-text-primary">{order.customer_name}</Text>
        <View className="items-end">
          <Text className="text-xs text-text-secondary">
            {formatDate(order.order_date || order.created_at)}
          </Text>
          <Text className="font-bold text-text-primary text-sm mt-0.5">
            {formatCurrency(order.value)}
          </Text>
        </View>
      </View>
      
      {/* Itens do pedido */}
      {order.items && order.items.length > 0 ? (
        <View className="mb-2">
          {order.items.map((item: any, index: number) => (
            <View key={index} className="mb-1">
              <Text className="text-sm text-text-secondary">
                {item.quantity}x {item.product_name}
                {item.size && ` - Tamanho: ${item.size}`}
                {item.color && ` - Cor: ${item.color}`}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text className="text-sm text-text-secondary mb-2">
          {order.product_name}
        </Text>
      )}
      
      <View className="flex-row items-center justify-between">
        <View
          className={`px-2 py-1 rounded-full ${getStatusColor(order.status)}`}
        >
          <Text className="text-xs font-medium">
            {getStatusText(order.status)}
          </Text>
        </View>
        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation();
            router.push(`/seller-dashboard/orders/${order.id}`);
          }}
        >
          <Text className="text-text-secondary text-sm font-medium">Ver detalhes</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default function SellerDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthSupabase();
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
        <SvgIcon
          Svg={AlertaIcon}
          width={48}
          height={48}
          color="#EF4444"
        />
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
        <SvgIcon
          Svg={VendedorIcon}
          width={64}
          height={64}
          color="#F87B2B"
        />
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
             Olá, {profile?.first_name || user?.name || "Vendedor"}!
           </Text>
            <Text className="text-text-secondary">
              Gerencie seu negócio e acompanhe suas vendas
            </Text>
          </View>
                     <TouchableOpacity
             accessibilityRole="button"
             accessibilityLabel="Home"
             onPress={() => router.push("/home")}
             className="p-2 ml-2"
           >
             <SvgIcon
               Svg={VoltarIcon}
               width={32}
               height={32}
               color="#1F2937"
             />
           </TouchableOpacity>
        </View>

        {/* Status da Assinatura */}
        <View className="px-4 mb-6">
          <SubscriptionStatusCard />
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
               <SvgIcon
                 Svg={AdicionarIcon}
                 width={24}
                 height={24}
                 color="#FFFFFF"
               />
               <Text className="text-white font-medium mt-1">
                 Adicionar Produto
               </Text>
             </TouchableOpacity>

             <TouchableOpacity
               className="bg-brand-400 rounded-xl p-4 flex-1 items-center"
               onPress={() => handleQuickAction("view-orders")}
             >
               <SvgIcon
                 Svg={TotalPedidosIcon}
                 width={24}
                 height={24}
                 color="#FFFFFF"
               />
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
              iconImage={CrescimentoGrowthIcon}
            />
            <StatCard
              title="Vendas"
              value={analytics ? analytics.sales_count.toString() : "0"}
              subtitle="Vendas realizadas"
              iconImage={ProdutosAtivosIcon}
              boldIcon={true}
              onPress={() => handleQuickAction("view-orders")}
            />
          </View>

          {/* Row 2 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Visitas a Produtos"
              value={analytics ? analytics.product_views.toString() : "0"}
              subtitle="Visualizações de produtos"
              iconImage={TotalPedidosIcon}
            />
            <StatCard
              title="Visitas à Loja"
              value={analytics ? analytics.store_views.toString() : "0"}
              subtitle="Visualizações da loja"
              iconImage={VisitasIcon}
              boldIcon={true}
            />
          </View>

          {/* Row 3 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Ticket Médio"
              value={analytics ? formatCurrency(analytics.avg_ticket) : "R$ 0"}
              subtitle="Por pedido"
              iconImage={TicketMedioIcon}
              boldIcon={true}
            />
            <StatCard
              title="Conversão"
              value={analytics ? formatPercentage(analytics.conversion_rate) : "0%"}
              subtitle="Vendas/Visitas"
              icon="swap-vertical-outline"
            />
          </View>

          {/* Row 4 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Avaliação"
              value={analytics ? analytics.customer_rating.toFixed(1) : "0.0"}
              subtitle="Média dos clientes"
              icon="star-outline"
            />
            <StatCard
              title="Saldo a Receber"
              value={analytics ? formatCurrency(analytics.pending_balance) : "R$ 0"}
              subtitle="Valores pendentes"
              iconImage={CarteiraIcon}
              iconSize={34}
              boldIcon={true}
            />
          </View>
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
            recentOrders.slice(0, 3).map((order) => (
              <OrderItem key={order.id} order={order} />
            ))
          ) : (
                         <View className="bg-cardBg-primary rounded-lg p-8 items-center">
               <SvgIcon
                 Svg={TotalPedidosIcon}
                 width={48}
                 height={48}
                 color="#9CA3AF"
               />
               <Text className="text-text-secondary mt-2">
                 Nenhum pedido ainda
               </Text>
             </View>
          )}
        </View>

        {/* Additional Actions */}
        <View className="px-4 pb-6">
                     <Text className="text-lg font-semibold text-text-primary mb-3">
             Mais Ações
           </Text>
          
          {/* Row 1 - Configurações da Loja */}
          <View className="flex-row gap-3 mb-3">
            <TouchableOpacity
              className="bg-cardBg-primary border border-brand-500 rounded-xl p-5 flex-1 items-center"
              onPress={() => router.push("/seller-dashboard/settings")}
            >
              {renderBoldIconImage(
                ConfiguracaoIcon,
                30,
                '#F87B2B'
              )}
              <Text className="text-text-secondary font-medium mt-2">Configurações da Loja</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-cardBg-primary border border-brand-500 rounded-xl p-5 flex-1 items-center"
              onPress={() => router.push("/seller-dashboard/personal-data")}
            >
              <SvgIcon
                Svg={UsuarioIcon}
                width={36}
                height={36}
                color="#F87B2B"
              />
              <Text className="text-text-secondary font-medium mt-2">Dados Pessoais</Text>
            </TouchableOpacity>
          </View>

          {/* Row 2 - Seções da Loja (ocupa espaço de 2 botões) */}
          <View className="flex-row gap-3 mb-3">
            <TouchableOpacity
              className="bg-cardBg-primary border border-brand-500 rounded-xl p-5 flex-[2] items-center"
              onPress={() => router.push("/seller-dashboard/store-sections")}
            >
              {renderBoldIconImage(
                VendedorIcon,
                36,
                '#F87B2B'
              )}
              <Text className="text-text-secondary font-medium mt-2 text-center">
                Seções da Loja
              </Text>
            </TouchableOpacity>
          </View>

          {/* Row 3 - Suporte e Avaliações */}
          <View className="flex-row gap-3 mb-3">
            <TouchableOpacity
              className="bg-cardBg-primary border border-brand-500 rounded-xl p-5 flex-1 items-center"
              onPress={() => router.push("/seller-dashboard/support")}
            >
              <SvgIcon
                Svg={SuporteIcon}
                width={28}
                height={28}
                color="#F87B2B"
              />
              <Text className="text-text-secondary font-medium mt-2">Suporte</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-cardBg-primary border border-brand-500 rounded-xl p-5 flex-1 items-center"
              onPress={() => router.push("/seller-dashboard/reviews")}
            >
              <Ionicons name="star-outline" size={28} color="#F87B2B" />
              <Text className="text-text-secondary font-medium mt-2">Avaliações</Text>
            </TouchableOpacity>
          </View>

          {/* Botão de Logout */}
          <View className="border-t border-neutral-200 mt-4 pt-4">
            <TouchableOpacity 
              className="flex-row items-center justify-center py-4"
              onPress={async () => {
                await logout();
                router.replace("/home");
              }}
            >
              <SvgIcon
                Svg={SairContaIcon}
                width={20}
                height={20}
                color="#DC2626"
              />
              <Text className="text-error-500 font-medium ml-2">Sair da Conta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      
    </SafeLayout>
  );
}

