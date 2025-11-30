import { useRouter } from "expo-router";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Image,
} from "react-native";
import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useAuthSupabase } from "../../hooks/use-auth-supabase";
import { useSellerAnalytics } from "../../hooks/use-seller-analytics";
import { useSellerDashboard } from "../../hooks/use-seller-dashboard";
import { useProfile } from "../../hooks/use-profile";
import { SafeLayout, ScreenContainer } from "../../components/SafeLayout";
import { SubscriptionStatusCard } from "../../components/SubscriptionStatusCard";

const { width } = Dimensions.get("window");

// Função helper para renderizar ícone com espessura aumentada (reutilizável)
const renderBoldIconImage = (
  iconImage: any,
  iconSize: number = 28,
  tintColor: string = '#F87B2B'
) => {
  // Técnica otimizada: 4 offsets (norte, sul, leste, oeste) para simular maior espessura
  // Offset reduzido e opacidade ajustada para melhor nitidez
  const offset = 0.5;
  const offsets = [
    { x: 0, y: -offset }, // Norte
    { x: 0, y: offset },  // Sul
    { x: -offset, y: 0 }, // Oeste
    { x: offset, y: 0 },  // Leste
  ];
  
  return (
    <View style={{ 
      position: 'relative', 
      width: iconSize, 
      height: iconSize,
    }}>
      {/* Camadas de fundo para criar efeito de espessura - opacidade reduzida para nitidez */}
      {offsets.map(({ x, y }, index) => (
        <Image
          key={`offset-${index}`}
          source={iconImage}
          style={{
            position: 'absolute',
            width: iconSize,
            height: iconSize,
            left: x,
            top: y,
            tintColor: tintColor,
            opacity: 0.15, // Reduzido para menos borrão
          }}
          resizeMode="contain"
        />
      ))}
      {/* Camada principal - 100% opaca para máxima nitidez */}
      <Image
        source={iconImage}
        style={{
          position: 'absolute',
          width: iconSize,
          height: iconSize,
          tintColor: tintColor,
          opacity: 1,
        }}
        resizeMode="contain"
      />
    </View>
  );
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  iconImage,
  iconSize = 24,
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
  // Componente para renderizar ícone com efeito de espessura aumentada
  const renderBoldIcon = () => {
    if (!iconImage) return null;
    
    // Técnica otimizada: 4 offsets (norte, sul, leste, oeste) para simular maior espessura
    // Offset reduzido e opacidade ajustada para melhor nitidez
    const offset = 0.5;
    const offsets = [
      { x: 0, y: -offset }, // Norte
      { x: 0, y: offset },  // Sul
      { x: -offset, y: 0 }, // Oeste
      { x: offset, y: 0 },  // Leste
    ];
    
    // Scale para aumentar o tamanho visual do ícone (compensa padding extra na imagem)
    const scale = 1.15;
    
    return (
      <View style={{ 
        position: 'relative', 
        width: iconSize, 
        height: iconSize,
        transform: [{ scale }]
      }}>
        {/* Camadas de fundo para criar efeito de espessura - opacidade reduzida para nitidez */}
        {offsets.map(({ x, y }, index) => (
          <Image
            key={`offset-${index}`}
            source={iconImage}
            style={{
              position: 'absolute',
              width: iconSize,
              height: iconSize,
              left: x,
              top: y,
              tintColor: '#000000',
              opacity: 0.15, // Reduzido de 0.25 para 0.15 para menos borrão
            }}
            resizeMode="contain"
          />
        ))}
        {/* Camada principal - 100% opaca para máxima nitidez */}
        <Image
          source={iconImage}
          style={{
            position: 'absolute',
            width: iconSize,
            height: iconSize,
            tintColor: '#000000',
            opacity: 1,
          }}
          resizeMode="contain"
        />
      </View>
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
              <Image
                source={iconImage}
                style={{ 
                  width: iconSize, 
                  height: iconSize,
                  tintColor: '#000000'
                }}
                resizeMode="contain"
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
        <Image
          source={require("../../assets/Icons/Icones Principais/Alerta.webp")}
          style={{ 
            width: 48, 
            height: 48,
            tintColor: '#EF4444'
          }}
          resizeMode="contain"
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
        <Image
          source={require("../../assets/Icons/Icones Principais/Vendedor.webp")}
          style={{ 
            width: 64, 
            height: 64,
            tintColor: '#F87B2B'
          }}
          resizeMode="contain"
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
             <Image
               source={require("../../assets/Icons/Icones Principais/Voltar.webp")}
               style={{ 
                 width: 20, 
                 height: 20,
                 tintColor: '#6B7280'
               }}
               resizeMode="contain"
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
               <Image
                 source={require("../../assets/Icons/Icones Principais/Adicionar.webp")}
                 style={{ 
                   width: 24, 
                   height: 24,
                   tintColor: '#FFFFFF'
                 }}
                 resizeMode="contain"
               />
               <Text className="text-white font-medium mt-1">
                 Adicionar Produto
               </Text>
             </TouchableOpacity>

             <TouchableOpacity
               className="bg-brand-400 rounded-xl p-4 flex-1 items-center"
               onPress={() => handleQuickAction("view-orders")}
             >
               <Image
                 source={require("../../assets/Icons/Dashboard/Total de pedidos.webp")}
                 style={{ 
                   width: 24, 
                   height: 24,
                   tintColor: '#FFFFFF'
                 }}
                 resizeMode="contain"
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
              iconImage={require("../../assets/Icons/Dashboard/Crescimento growth.webp")}
            />
            <StatCard
              title="Vendas"
              value={analytics ? analytics.sales_count.toString() : "0"}
              subtitle="Vendas realizadas"
              iconImage={require("../../assets/Icons/Dashboard/Produtos Ativos.webp")}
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
              iconImage={require("../../assets/Icons/Dashboard/Total de pedidos.webp")}
            />
            <StatCard
              title="Visitas à Loja"
              value={analytics ? analytics.store_views.toString() : "0"}
              subtitle="Visualizações da loja"
              iconImage={require("../../assets/Icons/Dashboard/visitas.webp")}
              boldIcon={true}
            />
          </View>

          {/* Row 3 */}
          <View className="flex-row mb-3">
            <StatCard
              title="Ticket Médio"
              value={analytics ? formatCurrency(analytics.avg_ticket) : "R$ 0"}
              subtitle="Por pedido"
              iconImage={require("../../assets/Icons/Dashboard/Ticket medio.webp")}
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
              iconImage={require("../../assets/Icons/Icones Principais/Carteira.webp")}
              iconSize={30}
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
               <Image
                 source={require("../../assets/Icons/Dashboard/Total de pedidos.webp")}
                 style={{ 
                   width: 48, 
                   height: 48,
                   tintColor: '#9CA3AF'
                 }}
                 resizeMode="contain"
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
                require("../../assets/Icons/Icones Principais/Configuracao.webp"),
                30,
                '#F87B2B'
              )}
              <Text className="text-text-secondary font-medium mt-2">Configurações da Loja</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-cardBg-primary border border-brand-500 rounded-xl p-5 flex-1 items-center"
              onPress={() => router.push("/seller-dashboard/personal-data")}
            >
              <Image
                source={require("../../assets/Icons/Icones Principais/Usuario.webp")}
                style={{ 
                  width: 36, 
                  height: 36,
                  tintColor: '#F87B2B'
                }}
                resizeMode="contain"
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
                require("../../assets/Icons/Icones Principais/Vendedor.webp"),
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
              <Image
                source={require("../../assets/Icons/Icones Principais/Suporte.webp")}
                style={{ 
                  width: 28, 
                  height: 28,
                  tintColor: '#F87B2B'
                }}
                resizeMode="contain"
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
              <Image
                source={require("../../assets/Icons/Icones Principais/Sair da conta.webp")}
                style={{ 
                  width: 20, 
                  height: 20,
                  tintColor: '#DC2626'
                }}
                resizeMode="contain"
              />
              <Text className="text-error-500 font-medium ml-2">Sair da Conta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      
    </SafeLayout>
  );
}

