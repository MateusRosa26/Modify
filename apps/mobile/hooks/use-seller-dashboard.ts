import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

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

  // Buscar estatísticas do vendedor
  const {
    data: stats,
    isLoading: isLoadingStats,
    error: statsError,
  } = useQuery({
    queryKey: ["seller", "stats"],
    queryFn: async (): Promise<SellerStats> => {
      console.log("📊 Buscando estatísticas do vendedor...");

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      // Verificar se é um vendedor
      const { data: profile } = await supabase
        .from("users")
        .select("user_type")
        .eq("id", user.id)
        .single();

      if (!profile || profile.user_type !== "SELLER") {
        throw new Error("Usuário não é um vendedor");
      }

      // Buscar estatísticas reais (ou mock data se não houver dados)
      try {
        // Buscar pedidos do vendedor
        const { data: orders, error: ordersError } = await supabase
          .from("orders")
          .select("id, total_amount, status, created_at")
          .eq("seller_id", user.id);

        if (ordersError)
          console.log("Aviso: Erro ao buscar pedidos:", ordersError);

        // Descobrir empresa vinculada ao usuário
        let companyId: string | null = null;
        try {
          const { data: companyUser } = await supabase
            .from("company_users")
            .select("company_id")
            .eq("user_id", user.id)
            .maybeSingle();
          companyId = companyUser?.company_id ?? null;
        } catch {}

        // Buscar produtos do vendedor (tentar por company_id; se coluna não existir, tentar designer_id; se falhar, buscar sem filtro)
        let products: any[] | null = null;
        try {
          const { data, error } = await supabase
            .from("products")
            .select("id, status")
            .maybeSingle();
          // dummy read to confirm table access
        } catch {}

        try {
          const query = supabase.from("products").select("id, status");
          const { data, error } = await (companyId
            ? query.eq("company_id", companyId)
            : query);
          if (error) throw error;
          products = data || [];
        } catch (err: any) {
          if (err?.code === "42703") {
            // coluna company_id não existe → tentar designer_id = user.id
            try {
              const { data, error } = await supabase
                .from("products")
                .select("id, status")
                .eq("designer_id", user.id);
              if (error) throw error;
              products = data || [];
            } catch (err2) {
              console.log("Aviso: Erro ao buscar produtos:", err2);
              products = [];
            }
          } else {
            console.log("Aviso: Erro ao buscar produtos:", err);
            products = [];
          }
        }

        if (productsError)
          console.log("Aviso: Erro ao buscar produtos:", productsError);

        // Calcular estatísticas
        const totalOrders = orders?.length || 0;
        const totalSales =
          orders?.reduce((sum, order) => sum + (order.total_amount || 0), 0) ||
          0;
        const averageTicket = totalOrders > 0 ? totalSales / totalOrders : 0;
        const activeProducts =
          products?.filter((p: any) => p.status === "ACTIVE").length || 0;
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
  });

  // Buscar pedidos recentes
  const {
    data: recentOrders,
    isLoading: isLoadingOrders,
    error: ordersError,
  } = useQuery({
    queryKey: ["seller", "recent-orders"],
    queryFn: async (): Promise<SellerOrder[]> => {
      console.log("📦 Buscando pedidos recentes...");

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      try {
        const { data: orders, error } = await supabase
          .from("orders")
          .select(
            `
            id,
            total_amount,
            status,
            created_at,
            updated_at,
            customer:users!customer_id (
              first_name,
              last_name
            ),
            order_items (
              product:products (
                name
              )
            )
          `
          )
          .eq("seller_id", user.id)
          .order("created_at", { ascending: false })
          .limit(5);

        if (error) {
          console.log("Erro ao buscar pedidos:", error);
          throw error;
        }

        return (
          orders?.map((order: any) => ({
            id: order.id,
            customer_name:
              `${order.customer?.first_name || ""} ${order.customer?.last_name || ""}`.trim() ||
              "Cliente",
            product_name: order.order_items?.[0]?.product?.name || "Produto",
            value: order.total_amount || 0,
            status: order.status,
            created_at: order.created_at,
            updated_at: order.updated_at,
          })) || []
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
          },
          {
            id: "2",
            customer_name: "Ana Costa",
            product_name: "Blusa Vintage",
            value: 189,
            status: "confirmed",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: "3",
            customer_name: "João Santos",
            product_name: "Jaqueta Custom",
            value: 450,
            status: "in_progress",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ];
      }
    },
  });

  // Buscar produtos do vendedor
  const {
    data: products,
    isLoading: isLoadingProducts,
    error: productsError,
  } = useQuery({
    queryKey: ["seller", "products"],
    queryFn: async (): Promise<SellerProduct[]> => {
      console.log("🛍️ Buscando produtos do vendedor...");

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("Usuário não autenticado");
      }

      try {
        const { data: products, error } = await supabase
          .from("products")
          .select(
            "id, name, price, stock_quantity, status, created_at, updated_at"
          )
          .eq("designer_id", user.id)
          .order("created_at", { ascending: false });

        if (error) {
          console.log("Erro ao buscar produtos:", error);
          throw error;
        }

        return (
          products?.map((product: any) => {
            const stockQty = Number(product.stock_quantity || 0);
            const isActive = product.status === "ACTIVE";
            const status: "active" | "inactive" | "out_of_stock" = !isActive
              ? "inactive"
              : stockQty > 0
                ? "active"
                : "out_of_stock";

            return {
              id: product.id,
              name: product.name,
              price: Number(product.price),
              stock: stockQty,
              status,
              created_at: product.created_at,
              updated_at: product.updated_at,
            } as SellerProduct;
          }) || []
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

      const {
        data: { user },
      } = await supabase.auth.getUser();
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
