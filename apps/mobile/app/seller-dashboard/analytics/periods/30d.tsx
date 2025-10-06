import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { SafeLayout, ScreenContainer } from "../../../../components/SafeLayout";
import { useAnalyticsAccess } from "../../../../hooks/use-analytics-access";
import { useSellerAnalyticsPro } from "../../../../hooks/use-seller-analytics-pro";
import { ExportButton } from "../../../../components/ExportButton";

// Importar componentes lazy de analytics pro
import { 
  LazySalesFunnelChart,
  LazyAdvancedMetrics,
  LazyPeakHoursChart,
  LazyCategoryAnalysis,
  LazyLoyalCustomers,
  LazyPeriodComparison
} from "../../../../components/analytics-pro/LazyComponents";

const { width } = Dimensions.get("window");

// Componente para tela de upgrade
const UpgradeScreen = ({ subscriptionPlan, onUpgrade }: { subscriptionPlan: string; onUpgrade: () => void }) => (
  <SafeLayout>
    <ScreenContainer>
      <View className="flex-1 items-center justify-center">
        <View className="bg-warning-50 border border-warning-200 rounded-xl p-6 mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="lock-closed" size={24} color="#f59e0b" />
            <Text className="text-warning-800 font-semibold ml-2">Acesso Restrito</Text>
          </View>
          <Text className="text-warning-700 text-center mb-4">
            Analytics Pro está disponível apenas para vendedores com plano {subscriptionPlan === 'FREE' ? 'PLUS ou PRO' : 'PRO'}.
          </Text>
          <TouchableOpacity
            className="bg-warning-500 py-3 px-6 rounded-lg"
            onPress={onUpgrade}
          >
            <Text className="text-white font-semibold text-center">
              {subscriptionPlan === 'FREE' ? 'Fazer Upgrade' : 'Contatar Suporte'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenContainer>
  </SafeLayout>
);

// Componente para produtos mais vendidos
const TopProducts = ({ products }: { products: any[] }) => (
  <View className="bg-white rounded-xl p-4 border border-neutral-100 mb-4">
    <Text className="text-lg font-semibold text-text-primary mb-4">Produtos Mais Vendidos</Text>
    <View className="space-y-3">
      {products.slice(0, 5).map((product, index) => (
        <View key={product.id} className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <View className="w-8 h-8 bg-primary-100 rounded-lg items-center justify-center mr-3">
              <Text className="text-primary-600 font-semibold text-sm">#{index + 1}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-text-primary font-medium">{product.name}</Text>
              <Text className="text-text-secondary text-sm">{product.category}</Text>
            </View>
          </View>
          <Text className="text-text-primary font-semibold">{product.sales} vendas</Text>
        </View>
      ))}
    </View>
  </View>
);

// Componente para card de métrica
const MetricCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  color = "primary",
  borderColor = "border-neutral-200",
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: "primary" | "success" | "warning" | "error";
  borderColor?: string;
}) => {
  const getColorClasses = () => {
    switch (color) {
      case "success":
        return "bg-neutral-100/30 border-success-200";
      case "warning":
        return "bg-neutral-100/30 border-warning-200";
      case "error":
        return "bg-neutral-100/30 border-error-200";
      default:
        return "bg-neutral-100/30 border-primary-200";
    }
  };

  const getTrendIcon = () => {
    if (trend === "up") return "trending-up";
    if (trend === "down") return "trending-down";
    return "remove";
  };

  const getTrendColor = () => {
    if (trend === "up") return "text-success-600";
    if (trend === "down") return "text-error-600";
    return "text-neutral-500";
  };

  return (
    <View className={`${getColorClasses()} rounded-xl p-4 border-2 mb-4`} style={{ borderColor: borderColor === 'border-brand-400' ? '#FFA36880' : undefined }}>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-medium text-text-secondary">{title}</Text>
      </View>
      <Text className="text-2xl font-bold text-text-primary mb-1">{value}</Text>
      {subtitle && (
        <Text className="text-xs text-text-secondary mb-2">{subtitle}</Text>
      )}
      {trend && (
        <View className="flex-row items-center">
          <Ionicons name={getTrendIcon() as any} size={16} className={getTrendColor()} />
          <Text className={`text-sm font-medium ml-1 ${getTrendColor()}`}>
            {trendValue}
          </Text>
        </View>
      )}
    </View>
  );
};

export default function Analytics30d() {
  const router = useRouter();
  const navigation = useNavigation();
  const { canAccessAnalyticsPro, subscriptionPlan } = useAnalyticsAccess();
  
  // Hook para analytics PRO - período fixo 30d
  const { data: analyticsPro, isLoading, error } = useSellerAnalyticsPro("30d");

  // Memoizar dados computados para evitar recálculos
  const analyticsData = useMemo(() => {
    if (!analyticsPro) return null;
    return analyticsPro;
  }, [analyticsPro]) as any;

  // Memoizar o router para evitar re-criação
  const stableRouter = useMemo(() => router, []);

  // Função para navegar para pricing
  const handleUpgrade = useCallback(() => {
    try {
      if (stableRouter && typeof stableRouter.push === 'function') {
        stableRouter.push('/seller-dashboard/pricing');
      } else if (navigation && typeof navigation.navigate === 'function') {
        (navigation as any).navigate('seller-dashboard/pricing');
      }
    } catch (error) {
      console.warn('Navigation error:', error);
    }
  }, [stableRouter, navigation]);

  // Função para navegar entre períodos
  const handlePeriodChange = useCallback((period: string) => {
    try {
      if (stableRouter && typeof stableRouter.push === 'function') {
        stableRouter.push(`/seller-dashboard/analytics/periods/${period}`);
      }
    } catch (error) {
      console.warn('Period navigation error:', error);
    }
  }, [stableRouter]);
  
  // Apenas usuários PRO têm acesso à página Analytics PRO
  if (!canAccessAnalyticsPro) {
    return <UpgradeScreen subscriptionPlan={subscriptionPlan} onUpgrade={handleUpgrade} />;
  }

  // Loading state
  if (isLoading) {
    return (
      <SafeLayout>
        <ScreenContainer>
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text className="text-text-secondary mt-4">Carregando analytics...</Text>
          </View>
        </ScreenContainer>
      </SafeLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeLayout>
        <ScreenContainer>
          <View className="flex-1 items-center justify-center">
            <Ionicons name="alert-circle" size={48} color="#ef4444" />
            <Text className="text-error-600 font-semibold text-lg mt-4">Erro ao carregar dados</Text>
            <Text className="text-text-secondary text-center mt-2">
              Não foi possível carregar os dados de analytics. Tente novamente.
            </Text>
            <TouchableOpacity
              className="bg-primary-500 py-3 px-6 rounded-lg mt-4"
              onPress={() => window.location.reload()}
            >
              <Text className="text-white font-semibold">Tentar Novamente</Text>
            </TouchableOpacity>
          </View>
        </ScreenContainer>
      </SafeLayout>
    );
  }

  // Dados com fallback se analyticsData for null
  const analyticsDataWithFallback = analyticsData || {
    sales_revenue: 0,
    sales_count: 0,
    product_views: 0,
    store_views: 0,
    conversion_rate: 0,
    avg_ticket: 0,
    customer_rating: 0,
    top_products: [],
    category_performance: []
  };

  // Formatar dados para exibição
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR').format(value);
  };

  // Dados para gráficos
  const chartData = analyticsDataWithFallback.category_performance?.map((category, index) => ({
    label: category.category,
    value: category.sales_count,
    color: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"][index % 5]
  })) || [];

  const topProducts = analyticsDataWithFallback.top_products?.map(product => ({
    id: product.product_id,
    name: product.name,
    category: "Produto",
    sales: product.sales
  })) || [];

  return (
    <SafeLayout>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <ScreenContainer>
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6 pt-2">
            <View>
              <Text className="text-2xl font-bold text-text-primary">Analytics Pro</Text>
              <Text className="text-text-secondary">Análise avançada do seu negócio</Text>
            </View>
            <TouchableOpacity
              className="flex-row items-center bg-primary-500 py-2 px-4 rounded-lg"
              onPress={handleUpgrade}
            >
              <Ionicons name="star" size={16} color="white" />
              <Text className="text-white font-semibold ml-2">PRO</Text>
            </TouchableOpacity>
          </View>

          {/* Botão Voltar */}
          <View className="mb-4">
            <TouchableOpacity
              className="flex-row items-center"
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={20} color="#3b82f6" />
              <Text className="text-primary-600 font-medium ml-2">Voltar</Text>
            </TouchableOpacity>
          </View>

          {/* Filtros de Período */}
          <View className="flex-row bg-neutral-100 rounded-lg p-1 mb-6">
            {[
              { key: "7d", label: "7 dias" },
              { key: "30d", label: "30 dias" },
              { key: "60d", label: "60 dias" },
              { key: "90d", label: "90 dias" },
            ].map((period) => (
              <TouchableOpacity
                key={period.key}
                className={`flex-1 py-2 px-4 rounded-md ${
                  period.key === "30d"
                    ? "bg-white shadow-sm"
                    : "bg-transparent"
                }`}
                onPress={() => handlePeriodChange(period.key)}
              >
                <Text
                  className={`text-center font-medium ${
                    period.key === "30d"
                      ? "text-primary-600"
                      : "text-text-secondary"
                  }`}
                >
                  {period.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Visão Geral */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-4">Visão Geral</Text>
            <View className="flex-row flex-wrap justify-between">
              <View className="w-[48%]">
                <MetricCard
                  title="Receita Total"
                  value={formatCurrency(analyticsDataWithFallback.sales_revenue)}
                  subtitle="Período selecionado"
                  icon="cash-outline"
                  trend="up"
                  trendValue="+12.5%"
                  color="success"
                  borderColor="border-brand-400"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Pedidos"
                  value={formatNumber(analyticsDataWithFallback.sales_count)}
                  subtitle="Total de vendas"
                  icon="bag-outline"
                  trend="up"
                  trendValue="+8.3%"
                  color="primary"
                  borderColor="border-brand-400"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Visualizações"
                  value={formatNumber(analyticsDataWithFallback.product_views)}
                  subtitle="Produtos visualizados"
                  icon="eye-outline"
                  trend="up"
                  trendValue="+15.2%"
                  color="warning"
                  borderColor="border-brand-400"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Conversão"
                  value={`${analyticsDataWithFallback.conversion_rate.toFixed(1)}%`}
                  subtitle="Taxa de conversão"
                  icon="trending-up-outline"
                  trend="up"
                  trendValue="+5.7%"
                  color="error"
                  borderColor="border-brand-400"
                />
              </View>
            </View>
          </View>

          {/* Funil de Vendas */}
          <LazySalesFunnelChart 
            data={analyticsDataWithFallback.sales_funnel}
            periodComparison={analyticsDataWithFallback.period_comparison}
          />

          {/* Analytics Avançadas */}
          <LazyAdvancedMetrics 
            data={{
              cart_abandonment: analyticsDataWithFallback.cart_abandonment,
              repeat_customers: analyticsDataWithFallback.repeat_customers,
              churn_rate: analyticsDataWithFallback.churn_rate,
              loyal_customers_revenue: analyticsDataWithFallback.loyal_customers_revenue,
              loyal_customers_percentage: analyticsDataWithFallback.loyal_customers_percentage
            }}
            periodComparison={analyticsDataWithFallback.period_comparison}
          />

          {/* Horários de Pico */}
          <LazyPeakHoursChart 
            data={analyticsDataWithFallback.peak_hours}
            periodComparison={analyticsDataWithFallback.period_comparison}
          />

          {/* Análise por Categoria */}
          <LazyCategoryAnalysis 
            data={analyticsDataWithFallback.category_performance}
            periodComparison={analyticsDataWithFallback.period_comparison}
          />

          {/* Clientes Fiéis */}
          <LazyLoyalCustomers 
            data={{
              loyal_customers_revenue: analyticsDataWithFallback.loyal_customers_revenue,
              loyal_customers_percentage: analyticsDataWithFallback.loyal_customers_percentage,
              repeat_customers: analyticsDataWithFallback.repeat_customers,
              churn_rate: analyticsDataWithFallback.churn_rate,
              total_revenue: analyticsDataWithFallback.sales_revenue,
              total_customers: 0 // TODO: Implementar quando tivermos dados de clientes
            }}
            periodComparison={analyticsDataWithFallback.period_comparison}
          />

          {/* Comparativo de Períodos */}
          <LazyPeriodComparison 
            data={analyticsDataWithFallback.period_comparison}
          />

          {/* Produtos Mais Vendidos */}
          <TopProducts products={topProducts} />

          {/* Exportação de Dados */}
          <View className="bg-white rounded-xl p-4 border border-neutral-100 mb-4">
            <View className="flex-row items-center mb-4">
              <View className="flex-1">
                <Text className="text-lg font-semibold text-text-primary">Exportar Dados</Text>
                <Text className="text-sm text-text-secondary">Baixe seus dados em diferentes formatos</Text>
              </View>
              <Ionicons name="download-outline" size={24} color="#3b82f6" />
            </View>
            <ExportButton period="30d" />
          </View>

          {/* Espaço para o final */}
          <View className="h-20" />
        </ScreenContainer>
      </ScrollView>
    </SafeLayout>
  );
}
