import { useMemo } from "react";
import { useSellerAnalytics } from "./use-seller-analytics";
import { useSellerProducts } from "./use-seller-products";
import { useSellerOrders } from "./use-seller-orders";

// Interface do SellerStats (mantida do useSellerDashboard)
export interface SellerStats {
  totalSales: number;
  totalOrders: number;
  averageTicket: number;
  activeProducts: number;
  pendingOrders: number;
  visits: number;
  conversion: number;
  monthlyGrowth: number;
  rating: number;
  responseTime: string;
}

/**
 * Adapter que mapeia useSellerAnalytics para SellerStats
 * Mantém compatibilidade com o dashboard existente
 */
export const useSellerAnalyticsAdapter = (period: '7d' | '30d' | '60d' = '30d') => {
  const { data: analytics, isLoading: analyticsLoading, error: analyticsError } = useSellerAnalytics(period);
  const { data: products, isLoading: productsLoading } = useSellerProducts();
  const { data: orders, isLoading: ordersLoading } = useSellerOrders();
  
  // Calcular monthlyGrowth (comparar com período anterior)
  const monthlyGrowth = useMemo(() => {
    if (!analytics) return 0;
    // TODO: Implementar cálculo real comparando períodos
    // Por enquanto, mock data para manter funcionalidade
    return 12; // Mock temporário
  }, [analytics]);
  
  // Mapear SellerAnalytics para SellerStats
  const stats: SellerStats = {
    totalSales: analytics?.sales_revenue || 0,
    totalOrders: analytics?.sales_count || 0,
    averageTicket: analytics?.avg_ticket || 0,
    activeProducts: products?.filter(p => p.status === 'ACTIVE').length || 0,
    pendingOrders: orders?.filter(o => o.status === 'PENDING_PAYMENT').length || 0,
    visits: analytics?.product_views || 0,
    conversion: analytics?.conversion_rate || 0,
    monthlyGrowth, // Calculado
    rating: analytics?.customer_rating || 0,
    responseTime: "2h" // Mock data (não tem equivalente em analytics)
  };
  
  return { 
    // Dados principais
    stats, 
    recentOrders: [], // Mock temporário - será implementado
    products: products || [], // Dados reais dos produtos
    
    // Estados de carregamento
    isLoading: analyticsLoading || productsLoading || ordersLoading,
    isLoadingStats: analyticsLoading,
    isLoadingOrders: false, // Mock temporário
    isLoadingProducts: productsLoading,
    
    // Erros
    error: analyticsError,
    statsError: analyticsError,
    ordersError: null, // Mock temporário
    productsError: null, // Mock temporário
    
    // Ações (mock temporário)
    upgradeToSeller: () => {}, // Mock temporário
    isUpgrading: false, // Mock temporário
    upgradeError: null, // Mock temporário
    
    // Métodos de refresh
    refetch: () => {
      // Mock temporário - será implementado
    }
  };
};
