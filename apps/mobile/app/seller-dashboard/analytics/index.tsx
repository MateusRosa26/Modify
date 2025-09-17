import React, { useState } from "react";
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
import { SafeLayout, ScreenContainer } from "../../../components/SafeLayout";
import { useAnalyticsAccess } from "../../../hooks/use-analytics-access";
import { useSellerAnalyticsPro } from "../../../hooks/use-seller-analytics-pro";
import { ExportButton } from "../../../components/ExportButton";

const { width } = Dimensions.get("window");

// Componente para tela de upgrade
const UpgradeScreen = ({ subscriptionPlan, onUpgrade }: { subscriptionPlan: string; onUpgrade: () => void }) => (
  <View className="flex-1 items-center justify-center p-6">
    <View className="w-20 h-20 bg-primary-100 rounded-full items-center justify-center mb-6">
      <Ionicons name="analytics" size={40} color="#3b82f6" />
    </View>
    
    <Text className="text-2xl font-bold text-text-primary mb-4 text-center">
      Analytics Pro
    </Text>
    
    <Text className="text-center mb-6 text-text-secondary leading-6">
      {subscriptionPlan === 'FREE' 
        ? "Upgrade para PRO e desbloqueie analytics avançadas para maximizar suas vendas"
        : "Upgrade para PRO e desbloqueie analytics avançadas para maximizar suas vendas"
      }
    </Text>
    
    <View className="bg-primary-50 rounded-xl p-4 mb-6 w-full">
      <Text className="text-lg font-semibold text-primary-800 mb-3 text-center">
        O que você ganha com Analytics Pro:
      </Text>
      <View className="space-y-2">
        <View className="flex-row items-center">
          <Ionicons name="checkmark-circle" size={20} color="#10b981" />
          <Text className="text-primary-700 font-medium ml-3">Funil de vendas completo</Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="checkmark-circle" size={20} color="#10b981" />
          <Text className="text-primary-700 font-medium ml-3">Produtos top performers</Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="checkmark-circle" size={20} color="#10b981" />
          <Text className="text-primary-700 font-medium ml-3">Insights automáticos</Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="checkmark-circle" size={20} color="#10b981" />
          <Text className="text-primary-700 font-medium ml-3">Análise de clientes fiéis</Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons name="checkmark-circle" size={20} color="#10b981" />
          <Text className="text-primary-700 font-medium ml-3">Exportação de dados</Text>
        </View>
      </View>
    </View>
    
    <TouchableOpacity 
      className="bg-primary-500 px-8 py-4 rounded-xl w-full"
      onPress={onUpgrade}
    >
      <Text className="text-white font-semibold text-center text-lg">
        Upgrade para PRO
      </Text>
    </TouchableOpacity>
    
    <Text className="text-xs text-text-secondary mt-4 text-center">
      {subscriptionPlan === 'FREE' 
        ? "Você tem acesso às analytics básicas no dashboard principal"
        : "Você tem acesso às analytics básicas no dashboard principal"
      }
    </Text>
  </View>
);

// Componente para cards de métricas
const MetricCard = ({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  color = "primary",
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: "primary" | "success" | "warning" | "error";
}) => {
  const getColorClasses = () => {
    switch (color) {
      case "success":
        return "bg-success-50 border-success-200";
      case "warning":
        return "bg-warning-50 border-warning-200";
      case "error":
        return "bg-error-50 border-error-200";
      default:
        return "bg-primary-50 border-primary-200";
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
    <View className={`${getColorClasses()} rounded-xl p-4 border-2 mb-4`}>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-medium text-text-secondary">{title}</Text>
        <View className="w-10 h-10 bg-white rounded-lg items-center justify-center shadow-sm">
          <Text className="text-icon-primary">
            <Ionicons name={icon as any} size={20} color="currentColor" />
          </Text>
        </View>
      </View>
      <Text className="text-2xl font-bold text-text-primary mb-1">{value}</Text>
      {subtitle && (
        <Text className="text-xs text-text-secondary mb-2">{subtitle}</Text>
      )}
      {trend && (
        <View className="flex-row items-center">
          <Ionicons 
            name={getTrendIcon() as any} 
            size={16} 
            color={trend === "up" ? "#10b981" : trend === "down" ? "#ef4444" : "#6b7280"} 
          />
          <Text className={`text-xs font-medium ml-1 ${getTrendColor()}`}>
            {trendValue}
          </Text>
        </View>
      )}
    </View>
  );
};

// Componente para gráfico de barras simples
const BarChart = ({
  data,
  title,
}: {
  data: { label: string; value: number; color: string }[];
  title: string;
}) => {
  const maxValue = Math.max(...data.map(item => item.value));
  
  return (
    <View className="bg-cardBg-primary rounded-xl p-4 mb-4 border border-neutral-100">
      <Text className="text-lg font-semibold text-text-primary mb-4">{title}</Text>
      {data.map((item, index) => (
        <View key={index} className="mb-3">
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-sm text-text-secondary">{item.label}</Text>
            <Text className="text-sm font-medium text-text-primary">{item.value}</Text>
          </View>
          <View className="w-full bg-neutral-200 rounded-full h-2">
            <View
              className="h-2 rounded-full"
              style={{
                width: `${(item.value / maxValue) * 100}%`,
                backgroundColor: item.color,
              }}
            />
          </View>
        </View>
      ))}
    </View>
  );
};

// Componente para lista de produtos mais vendidos
const TopProducts = ({ products }: { products: any[] }) => (
  <View className="bg-cardBg-primary rounded-xl p-4 mb-4 border border-neutral-100">
    <Text className="text-lg font-semibold text-text-primary mb-4">Produtos Mais Vendidos</Text>
    {products.map((product, index) => (
      <View key={product.id} className="flex-row items-center justify-between py-2 border-b border-neutral-100 last:border-b-0">
        <View className="flex-row items-center flex-1">
          <View className="w-8 h-8 bg-primary-100 rounded-full items-center justify-center mr-3">
            <Text className="text-primary-600 font-bold text-sm">{index + 1}</Text>
          </View>
          <View className="flex-1">
            <Text className="font-medium text-text-primary">{product.name}</Text>
            <Text className="text-xs text-text-secondary">{product.category}</Text>
          </View>
        </View>
        <View className="items-end">
          <Text className="font-semibold text-text-primary">{product.sales}</Text>
          <Text className="text-xs text-text-secondary">vendas</Text>
        </View>
      </View>
    ))}
  </View>
);

export default function Analytics() {
  const router = useRouter();
  const { canAccessAnalyticsPro, subscriptionPlan } = useAnalyticsAccess();
  const [selectedPeriod, setSelectedPeriod] = useState<"7d" | "30d" | "60d">("30d");
  
  // Hook para analytics PRO
  const { data: analyticsPro, isLoading, error } = useSellerAnalyticsPro(selectedPeriod);
  
  // Função para navegar para pricing
  const handleUpgrade = () => {
    router.push('/seller-dashboard/pricing');
  };
  
  // Apenas usuários PRO têm acesso à página Analytics PRO
  if (!canAccessAnalyticsPro) {
    return (
      <SafeLayout>
        <ScreenContainer>
          <UpgradeScreen 
            subscriptionPlan={subscriptionPlan || 'FREE'} 
            onUpgrade={handleUpgrade}
          />
        </ScreenContainer>
      </SafeLayout>
    );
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
          <View className="flex-1 items-center justify-center p-6">
            <Ionicons name="alert-circle" size={60} color="#ef4444" />
            <Text className="text-xl font-bold text-text-primary mb-2 mt-4">Erro ao carregar</Text>
            <Text className="text-text-secondary text-center mb-6">
              Não foi possível carregar os dados de analytics. Tente novamente.
            </Text>
            <TouchableOpacity 
              className="bg-primary-500 px-6 py-3 rounded-lg"
              onPress={() => router.back()}
            >
              <Text className="text-white font-semibold">Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        </ScreenContainer>
      </SafeLayout>
    );
  }

  // Dados reais do analyticsPro
  const analyticsData = analyticsPro || {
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
  const chartData = analyticsData.category_performance?.map((category, index) => ({
    label: category.category,
    value: category.sales_count,
    color: ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"][index % 5]
  })) || [];

  const topProducts = analyticsData.top_products?.map(product => ({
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
              <Text className="text-2xl font-bold text-text-primary">Analytics</Text>
              <Text className="text-text-secondary">Acompanhe seu desempenho</Text>
            </View>
            <TouchableOpacity
              className="w-10 h-10 bg-primary-100 rounded-full items-center justify-center"
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={20} color="#3b82f6" />
            </TouchableOpacity>
          </View>

          {/* Exportação de Dados */}
          <View className="bg-white rounded-xl p-4 mb-6 border border-neutral-100">
            <View className="flex-row items-center justify-between mb-3">
              <View>
                <Text className="text-lg font-semibold text-text-primary">Exportar Dados</Text>
                <Text className="text-sm text-text-secondary">Baixe seus dados em diferentes formatos</Text>
              </View>
              <Ionicons name="download-outline" size={24} color="#3b82f6" />
            </View>
            <ExportButton period={selectedPeriod} />
          </View>

          {/* Filtros de Período */}
          <View className="flex-row bg-neutral-100 rounded-lg p-1 mb-6">
            {[
              { key: "7d", label: "7 dias" },
              { key: "30d", label: "30 dias" },
              { key: "60d", label: "60 dias" },
            ].map((period) => (
              <TouchableOpacity
                key={period.key}
                className={`flex-1 py-2 px-4 rounded-md ${
                  selectedPeriod === period.key
                    ? "bg-white shadow-sm"
                    : "bg-transparent"
                }`}
                onPress={() => setSelectedPeriod(period.key as any)}
              >
                <Text
                  className={`text-center font-medium ${
                    selectedPeriod === period.key
                      ? "text-primary-600"
                      : "text-text-secondary"
                  }`}
                >
                  {period.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Métricas Principais */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-4">Visão Geral</Text>
            <View className="flex-row flex-wrap justify-between">
              <View className="w-[48%]">
                <MetricCard
                  title="Receita Total"
                  value={formatCurrency(analyticsData.sales_revenue)}
                  subtitle="Período selecionado"
                  icon="cash-outline"
                  trend="up"
                  trendValue="+12.5%"
                  color="success"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Pedidos"
                  value={formatNumber(analyticsData.sales_count)}
                  subtitle="Total de vendas"
                  icon="bag-outline"
                  trend="up"
                  trendValue="+8.3%"
                  color="primary"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Visualizações"
                  value={formatNumber(analyticsData.product_views)}
                  subtitle="Produtos visualizados"
                  icon="eye-outline"
                  trend="up"
                  trendValue="+15.2%"
                  color="warning"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Conversão"
                  value={`${analyticsData.conversion_rate.toFixed(1)}%`}
                  subtitle="Taxa de conversão"
                  icon="trending-up-outline"
                  trend="up"
                  trendValue="+5.7%"
                  color="error"
                />
              </View>
            </View>
          </View>

          {/* Gráfico de Vendas por Categoria */}
          <BarChart
            data={chartData}
            title="Vendas por Categoria"
          />

          {/* Produtos Mais Vendidos */}
          <TopProducts products={topProducts} />

          {/* Ações Rápidas */}
          <View className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-xl p-4 mb-6">
            <Text className="text-lg font-semibold text-primary-800 mb-3">
              Ações Recomendadas
            </Text>
            <View className="space-y-2">
              <TouchableOpacity className="flex-row items-center bg-white rounded-lg p-3">
                <Ionicons name="trending-up" size={20} color="#3b82f6" />
                <Text className="text-primary-800 font-medium ml-3">
                  Otimizar produtos com baixa performance
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className="flex-row items-center bg-white rounded-lg p-3">
                <Ionicons name="people" size={20} color="#3b82f6" />
                <Text className="text-primary-800 font-medium ml-3">
                  Campanha para clientes recorrentes
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className="flex-row items-center bg-white rounded-lg p-3">
                <Ionicons name="analytics" size={20} color="#3b82f6" />
                <Text className="text-primary-800 font-medium ml-3">
                  Relatório detalhado de vendas
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Espaço para o final */}
          <View className="h-20" />
        </ScreenContainer>
      </ScrollView>
    </SafeLayout>
  );
}

