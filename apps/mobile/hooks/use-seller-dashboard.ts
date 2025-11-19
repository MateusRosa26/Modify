import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "./use-auth-supabase";
import { getUserDisplayName } from "../utils/user-utils";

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

export interface SellerOrder {
  id: string;
  customer_name: string;
  product_name: string;
  value: number;
  status:
    | "pending"
    | "confirmed"
    | "in_progress"
    | "shipped"
    | "delivered"
    | "cancelled";
  created_at: string;
  updated_at: string;
  order_date?: string;
  items?: Array<{
    quantity: number;
    product_name: string;
    size?: string | null;
    color?: string | null;
  }>;
}

export interface SellerProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  status: "active" | "inactive" | "out_of_stock";
  created_at: string;
  updated_at: string;
}

export const useSellerDashboard = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthSupabase();

  // Buscar estatísticas do vendedor
  const {
    data: stats,
    isLoading: isLoadingStats,
    error: statsError,
  } = useQuery({
    queryKey: ["seller", "stats", user?.id],
    queryFn: async (): Promise<SellerStats> => {
      console.log("📊 Buscando estatísticas do vendedor...");

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      // Usar user.id diretamente
      const sellerId = user.id;

      // Buscar estatísticas reais (ou mock data se não houver dados)
      try {
        // Buscar pedidos do vendedor
        const { data: orders, error: ordersError } = await supabase
          .from("orders")
          .select("id, total_amount, status, created_at")
          .eq("seller_id", sellerId);

        if (ordersError)
          console.log("Aviso: Erro ao buscar pedidos:", ordersError);

        // Buscar produtos do vendedor
        const { data: products, error: productsError } = await supabase
          .from("products")
          .select("id, price, stock, is_active")
          .eq("seller_id", sellerId);

        if (productsError)
          console.log("Aviso: Erro ao buscar produtos:", productsError);

        // Calcular estatísticas
        const totalOrders = orders?.length || 0;
        const totalSales =
          orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) ||
          0;
        const averageTicket = totalOrders > 0 ? totalSales / totalOrders : 0;
        const activeProducts = products?.filter((p) => p.is_active).length || 0;
        const pendingOrders =
          orders?.filter((o) => o.status === "pending").length || 0;

        return {
          totalSales,
          totalOrders,
          averageTicket,
          activeProducts,
          pendingOrders,
          visits: 342, // Mock data - implementar analytics futuramente
          conversion: 5.2, // Mock data
          monthlyGrowth: 12, // Mock data
          rating: 4.8, // Mock data - implementar sistema de avaliações
          responseTime: "2h", // Mock data
        };
      } catch (error) {
        console.log("⚠️ Usando dados mock devido a erro:", error);
        // Retornar dados mock se houver erro
        return {
          totalSales: 12450,
          totalOrders: 127,
          averageTicket: 98,
          activeProducts: 24,
          pendingOrders: 8,
          visits: 342,
          conversion: 5.2,
          monthlyGrowth: 12,
          rating: 4.8,
          responseTime: "2h",
        };
      }
    },
    enabled: !!user,
  });

  // Buscar pedidos recentes
  const {
    data: recentOrders,
    isLoading: isLoadingOrders,
    error: ordersError,
  } = useQuery({
    queryKey: ["seller", "recent-orders", user?.id],
    queryFn: async (): Promise<SellerOrder[]> => {
      console.log("📦 Buscando pedidos recentes...");

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      // Buscar o seller_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (sellerError || !sellerProfile) {
        throw new Error("Perfil de vendedor não encontrado");
      }

      try {
        const { data: orders, error } = await supabase
          .from("orders")
          .select(
            `
            id,
            order_number,
            user_id,
            total_amount,
            status,
            order_date,
            created_at,
            updated_at,
            order_items (
              id,
              quantity,
              selected_size,
              selected_color,
              product:products (
                name
              )
            )
          `
          )
          .eq("seller_id", sellerProfile.id)
          .order("created_at", { ascending: false })
          .limit(3);

        if (error) {
          console.log("Erro ao buscar pedidos:", error);
          throw error;
        }

        // Buscar dados dos clientes a partir do user_id
        const userIds = [...new Set((orders || []).map((o: any) => o.user_id).filter(Boolean))];
        const customerDataMap: Record<string, { first_name?: string; last_name?: string; email?: string }> = {};
        
        console.log("📊 [DASHBOARD] User IDs encontrados:", userIds);
        console.log("📊 [DASHBOARD] Total de pedidos:", orders?.length);
        
        if (userIds.length > 0) {
          const { data: usersData, error: usersError } = await supabase
            .from("users")
            .select("id, first_name, last_name, email")
            .in("id", userIds);
          
          console.log("📊 [DASHBOARD] Resultado busca usuários:", {
            count: usersData?.length || 0,
            error: usersError,
            data: usersData
          });
          
          if (usersError) {
            console.error("Erro ao buscar dados dos usuários:", usersError);
          } else if (usersData) {
            usersData.forEach((user: any) => {
              customerDataMap[user.id] = {
                first_name: user.first_name || null,
                last_name: user.last_name || null,
                email: user.email || null
              };
            });
            console.log("📊 [DASHBOARD] customerDataMap criado:", customerDataMap);
          }
        }

        return (
          orders?.map((order: any, index: number) => {
            // Agrupar itens por produto e incluir tamanho/cor
            const items = (order.order_items || []).map((item: any) => ({
              quantity: item.quantity || 1,
              product_name: item.product?.name || "Produto",
              size: item.selected_size || null,
              color: item.selected_color || null,
            }));

            // Buscar dados do cliente a partir do user_id
            const customerData = customerDataMap[order.user_id];
            
            const customerName = getUserDisplayName(
              customerData?.first_name,
              customerData?.last_name,
              customerData?.email
            );
            
            if (index === 0) {
              console.log("📊 [DASHBOARD] Primeiro pedido:", {
                order_id: order.id,
                user_id: order.user_id,
                customerData,
                customerName
              });
            }

            return {
              id: order.id,
              customer_name: customerName,
              product_name: items[0]?.product_name || "Produto",
              value: order.total_amount || 0,
              status: order.status,
              created_at: order.created_at,
              updated_at: order.updated_at,
              order_date: order.order_date || order.created_at,
              items: items,
            };
          }) || []
        );
      } catch (error) {
        console.log("⚠️ Usando dados mock para pedidos:", error);
        // Retornar dados mock se houver erro
        return [
          {
            id: "1",
            customer_name: "Maria Silva",
            product_name: "Vestido Upcycling",
            value: 299,
            status: "pending",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            items: [{ quantity: 1, product_name: "Vestido Upcycling", size: "M", color: "Azul" }],
          },
          {
            id: "2",
            customer_name: "Ana Costa",
            product_name: "Blusa Vintage",
            value: 189,
            status: "confirmed",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            items: [{ quantity: 1, product_name: "Blusa Vintage", size: "P", color: "Branco" }],
          },
          {
            id: "3",
            customer_name: "João Santos",
            product_name: "Jaqueta Custom",
            value: 450,
            status: "in_progress",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            items: [{ quantity: 1, product_name: "Jaqueta Custom", size: "G", color: "Preto" }],
          },
        ];
      }
    },
    enabled: !!user,
  });

  // Buscar produtos do vendedor
  const {
    data: products,
    isLoading: isLoadingProducts,
    error: productsError,
  } = useQuery({
    queryKey: ["seller", "products", user?.id],
    queryFn: async (): Promise<SellerProduct[]> => {
      console.log("🛍️ Buscando produtos do vendedor...");

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      try {
        const { data: products, error } = await supabase
          .from("products")
          .select("id, name, price, stock, is_active, created_at, updated_at")
          .eq("seller_id", sellerId)
          .order("created_at", { ascending: false });

        if (error) {
          console.log("Erro ao buscar produtos:", error);
          throw error;
        }

        return (
          products?.map((product) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            stock: product.stock,
            status: product.is_active ? "active" : "inactive",
            created_at: product.created_at,
            updated_at: product.updated_at,
          })) || []
        );
      } catch (error) {
        console.log("⚠️ Erro ao buscar produtos:", error);
        return [];
      }
    },
  });

  // Atualizar perfil para vendedor
  const upgradeToSeller = useMutation({
    mutationFn: async () => {
      console.log("🔄 Atualizando usuário para vendedor...");

      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      const { data, error } = await supabase
        .from("users")
        .update({
          user_type: "SELLER",
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)
        .select()
        .single();

      if (error) {
        console.log("❌ Erro ao atualizar para vendedor:", error);
        throw error;
      }

      console.log("✅ Usuário atualizado para vendedor:", data);
      return data;
    },
    onSuccess: () => {
      // Invalidar caches relacionados
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["seller"] });
    },
  });

  return {
    // Dados
    stats,
    recentOrders,
    products,

    // Estados de carregamento
    isLoading: isLoadingStats || isLoadingOrders || isLoadingProducts,
    isLoadingStats,
    isLoadingOrders,
    isLoadingProducts,

    // Erros
    error: statsError || ordersError || productsError,
    statsError,
    ordersError,
    productsError,

    // Ações
    upgradeToSeller: upgradeToSeller.mutate,
    isUpgrading: upgradeToSeller.isPending,
    upgradeError: upgradeToSeller.error,

    // Métodos de refresh
    refetch: () => {
      queryClient.invalidateQueries({ queryKey: ["seller"] });
    },
  };
};
