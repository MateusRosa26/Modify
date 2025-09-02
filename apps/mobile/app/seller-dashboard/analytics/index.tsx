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

const { width } = Dimensions.get("window");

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
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<"7d" | "30d" | "90d">("30d");

  // Dados mockados para demonstração
  const mockData = {
    revenue: "R$ 12.450,00",
    orders: "47",
    products: "23",
    customers: "31",
    revenueTrend: "+12.5%",
    ordersTrend: "+8.3%",
    productsTrend: "+15.2%",
    customersTrend: "+5.7%",
  };

  const mockChartData = [
    { label: "Camisetas", value: 15, color: "#3b82f6" },
    { label: "Calças", value: 12, color: "#10b981" },
    { label: "Vestidos", value: 8, color: "#f59e0b" },
    { label: "Jaquetas", value: 6, color: "#ef4444" },
    { label: "Acessórios", value: 4, color: "#8b5cf6" },
  ];

  const mockTopProducts = [
    { id: 1, name: "Camiseta Básica Algodão", category: "Camisetas", sales: 15 },
    { id: 2, name: "Calça Jeans Vintage", category: "Calças", sales: 12 },
    { id: 3, name: "Vestido Boho", category: "Vestidos", sales: 8 },
    { id: 4, name: "Jaqueta Denim", category: "Jaquetas", sales: 6 },
    { id: 5, name: "Boné Personalizado", category: "Acessórios", sales: 4 },
  ];

  const formatCurrency = (value: string) => {
    return value;
  };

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

          {/* Filtros de Período */}
          <View className="flex-row bg-neutral-100 rounded-lg p-1 mb-6">
            {[
              { key: "7d", label: "7 dias" },
              { key: "30d", label: "30 dias" },
              { key: "90d", label: "90 dias" },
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
                  value={mockData.revenue}
                  subtitle="Período selecionado"
                  icon="cash-outline"
                  trend="up"
                  trendValue={mockData.revenueTrend}
                  color="success"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Pedidos"
                  value={mockData.orders}
                  subtitle="Total de vendas"
                  icon="bag-outline"
                  trend="up"
                  trendValue={mockData.ordersTrend}
                  color="primary"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Produtos Ativos"
                  value={mockData.products}
                  subtitle="No catálogo"
                  icon="shirt-outline"
                  trend="up"
                  trendValue={mockData.productsTrend}
                  color="warning"
                />
              </View>
              <View className="w-[48%]">
                <MetricCard
                  title="Clientes"
                  value={mockData.customers}
                  subtitle="Novos clientes"
                  icon="people-outline"
                  trend="up"
                  trendValue={mockData.customersTrend}
                  color="error"
                />
              </View>
            </View>
          </View>

          {/* Gráfico de Vendas por Categoria */}
          <BarChart
            data={mockChartData}
            title="Vendas por Categoria"
          />

          {/* Produtos Mais Vendidos */}
          <TopProducts products={mockTopProducts} />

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

