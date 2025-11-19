import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "./use-auth-supabase";
import { getUserDisplayName } from "../utils/user-utils";

export interface SellerOrder {
  id: string;
  order_number: string | null;
  user_id: string;
  seller_id: string;
  customer_name?: string;
  status:
    | "PENDING_PAYMENT"
    | "PAYMENT_CONFIRMED"
    | "IN_PRODUCTION"
    | "READY_TO_SHIP"
    | "SHIPPED"
    | "DELIVERED"
    | "COMPLETED"
    | "CANCELLED"
    | "REFUNDED"
    | "DISPUTED";
  order_type: "READY_TO_WEAR" | "MADE_TO_ORDER" | "CUSTOM_DESIGN" | "UPCYCLING";
  subtotal: number;
  shipping_cost: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_method:
    | "CREDIT_CARD"
    | "DEBIT_CARD"
    | "PIX"
    | "BANK_TRANSFER"
    | "ESCROW";
  payment_status:
    | "PENDING"
    | "PAID"
    | "FAILED"
    | "REFUNDED"
    | "PARTIALLY_REFUNDED";
  order_date: string;
  estimated_delivery_date: string | null;
  actual_delivery_date: string | null;
  customer_notes: string | null;
  seller_notes: string | null;
  created_at: string;
  updated_at: string;
  // Relacionamentos
  items: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  selected_size: string | null;
  selected_color: string | null;
  selected_material: string | null;
  customization_details: any;
  item_status:
    | "PENDING"
    | "IN_PRODUCTION"
    | "COMPLETED"
    | "SHIPPED"
    | "DELIVERED"
    | "CANCELLED";
  customer_notes: string | null;
  seller_notes: string | null;
  created_at: string;
  updated_at: string;
  // Produto relacionado
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    sale_price: number | null;
  };
}

export function useSellerOrders() {
  const { user } = useAuthSupabase();
  const queryClient = useQueryClient();

  const {
    data: orders,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["seller-orders", user?.id],
    queryFn: async (): Promise<SellerOrder[]> => {
      if (!user?.id) {
        throw new Error("Usuário não autenticado");
      }

      // Buscar o seller_profile do usuário
      const { data: sellerProfile, error: sellerError } = await supabase
        .from("seller_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (sellerError) {
        console.error("Erro ao buscar designer profile:", sellerError);
        throw new Error("Erro ao buscar perfil do vendedor");
      }

      if (!sellerProfile) {
        throw new Error("Perfil de vendedor não encontrado");
      }

      // Buscar pedidos do vendedor com itens e produtos
      console.log("🔍 [DEBUG] Seller Profile ID:", sellerProfile.id);
      console.log("🔍 [DEBUG] Iniciando query de pedidos...");
      
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select(
          `
          id,
          order_number,
          user_id,
          seller_id,
          status,
          order_type,
          subtotal,
          shipping_cost,
          tax_amount,
          discount_amount,
          total_amount,
          payment_method,
          payment_status,
          order_date,
          estimated_delivery_date,
          actual_delivery_date,
          customer_notes,
          seller_notes,
          created_at,
          updated_at,
          items:order_items(
            id,
            order_id,
            product_id,
            quantity,
            unit_price,
            total_price,
            selected_size,
            selected_color,
            selected_material,
            customization_details,
            item_status,
            customer_notes,
            seller_notes,
            created_at,
            updated_at,
            product:products(
              id,
              name,
              slug,
              price,
              sale_price
            )
          )
        `
        )
        .eq("seller_id", sellerProfile.id)
        .order("created_at", { ascending: false });

      console.log("🔍 [DEBUG] Query executada. Erro:", ordersError);
      console.log("🔍 [DEBUG] Total de pedidos retornados pela query:", ordersData?.length || 0);
      console.log("🔍 [DEBUG] Primeiros 5 IDs de pedidos:", ordersData?.slice(0, 5).map((o: any) => o.id));
      
      // Debug: verificar user_id nos primeiros pedidos
      if (ordersData && ordersData.length > 0) {
        console.log("🔍 [DEBUG] Primeiro pedido:", {
          order_id: ordersData[0].id,
          user_id: ordersData[0].user_id
        });
      }
      
      if (ordersError) {
        console.error("❌ [DEBUG] Erro detalhado ao buscar pedidos:", JSON.stringify(ordersError, null, 2));
        throw new Error("Erro ao buscar pedidos");
      }
      
      // SEMPRE buscar dados dos clientes a partir do user_id (pois não vêm diretamente no pedido)
      const userIds = [...new Set((ordersData || []).map((o: any) => o.user_id).filter(Boolean))];
      const customerDataMap: Record<string, { first_name?: string; last_name?: string; email?: string }> = {};
      
      if (userIds.length > 0) {
        // Buscar dados dos clientes a partir do user_id
        const { data: usersData, error: usersError } = await supabase
          .from("users")
          .select("id, first_name, last_name, email")
          .in("id", userIds);
        
        if (usersError) {
          console.error("Erro ao buscar dados dos usuários:", usersError);
        } else if (usersData && usersData.length > 0) {
          usersData.forEach((user: any) => {
            customerDataMap[user.id] = {
              first_name: user.first_name || null,
              last_name: user.last_name || null,
              email: user.email || null
            };
          });
        }
      }
      
      // Verificar se há pedidos sem items
      const ordersSemItems = ordersData?.filter((o: any) => !o.items || o.items.length === 0) || [];
      console.log("🔍 [DEBUG] Pedidos sem items:", ordersSemItems.length);
      
      // Verificar se há items sem produtos
      const itemsSemProduto = ordersData?.flatMap((o: any) => 
        (o.items || []).filter((item: any) => !item.product)
      ) || [];
      console.log("🔍 [DEBUG] Items sem produto:", itemsSemProduto.length);

      // Mapear e transformar os dados do Supabase para o formato esperado
      console.log("🔍 [DEBUG] Iniciando mapeamento de", ordersData?.length || 0, "pedidos");
      
      const mappedOrders: SellerOrder[] = (ordersData || []).map((order: any, index: number) => {
        // Buscar dados do cliente a partir do user_id
        const customerData = customerDataMap[order.user_id];
        
        // Extrair nome do cliente usando a função utilitária
        const customerName = getUserDisplayName(
          customerData?.first_name,
          customerData?.last_name,
          customerData?.email
        );
        
        return {
          id: order.id,
        order_number: order.order_number || null,
        user_id: order.user_id,
        seller_id: order.seller_id,
        customer_name: customerName,
        status: order.status,
        order_type: order.order_type || "READY_TO_WEAR", // Default se null
        subtotal: typeof order.subtotal === 'string' ? parseFloat(order.subtotal) : (order.subtotal || 0),
        shipping_cost: typeof order.shipping_cost === 'string' ? parseFloat(order.shipping_cost) : (order.shipping_cost || 0),
        tax_amount: typeof order.tax_amount === 'string' ? parseFloat(order.tax_amount) : (order.tax_amount || 0),
        discount_amount: typeof order.discount_amount === 'string' ? parseFloat(order.discount_amount) : (order.discount_amount || 0),
        total_amount: typeof order.total_amount === 'string' ? parseFloat(order.total_amount) : (order.total_amount || 0),
        payment_method: order.payment_method || "PIX",
        payment_status: order.payment_status || "PENDING",
        order_date: order.order_date || order.created_at, // Fallback para created_at se order_date for null
        estimated_delivery_date: order.estimated_delivery_date || null,
        actual_delivery_date: order.actual_delivery_date || null,
        customer_notes: order.customer_notes || null,
        seller_notes: order.seller_notes || null,
        created_at: order.created_at,
        updated_at: order.updated_at,
        items: (order.items || []).map((item: any) => ({
          id: item.id,
          order_id: item.order_id,
          product_id: item.product_id,
          quantity: item.quantity || 1,
          unit_price: typeof item.unit_price === 'string' ? parseFloat(item.unit_price) : (item.unit_price || 0),
          total_price: typeof item.total_price === 'string' ? parseFloat(item.total_price) : (item.total_price || 0),
          selected_size: item.selected_size || null,
          selected_color: item.selected_color || null,
          selected_material: item.selected_material || null,
          customization_details: item.customization_details || null,
          item_status: item.item_status || "PENDING",
          customer_notes: item.customer_notes || null,
          seller_notes: item.seller_notes || null,
          created_at: item.created_at,
          updated_at: item.updated_at,
          product: item.product ? {
            id: item.product.id,
            name: item.product.name || "Produto não encontrado",
            slug: item.product.slug || "",
            price: typeof item.product.price === 'string' ? parseFloat(item.product.price) : (item.product.price || 0),
            sale_price: item.product.sale_price 
              ? (typeof item.product.sale_price === 'string' ? parseFloat(item.product.sale_price) : item.product.sale_price)
              : null
          } : {
            id: "",
            name: "Produto não encontrado",
            slug: "",
            price: 0,
            sale_price: null
          }
        }))
      }});

      console.log("📦 [DEBUG] Total de pedidos ANTES do mapeamento:", ordersData?.length || 0);
      console.log("📦 [DEBUG] Total de pedidos DEPOIS do mapeamento:", mappedOrders.length);
      console.log("📦 Pedidos mapeados:", mappedOrders.length);
      
      if (mappedOrders.length !== (ordersData?.length || 0)) {
        console.warn("⚠️ [DEBUG] ATENÇÃO: Perda de pedidos no mapeamento!", {
          antes: ordersData?.length || 0,
          depois: mappedOrders.length,
          diferenca: (ordersData?.length || 0) - mappedOrders.length
        });
      }
      
      return mappedOrders;
    },
    enabled: !!user?.id,
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async ({
      orderId,
      status,
    }: {
      orderId: string;
      status: SellerOrder["status"];
    }) => {
      const { data: updatedOrder, error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", orderId)
        .select()
        .single();

      if (error) {
        console.error("Erro ao atualizar status do pedido:", error);
        throw new Error("Erro ao atualizar status do pedido");
      }

      return updatedOrder;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-orders"] });
    },
  });

  const updateOrderItemStatusMutation = useMutation({
    mutationFn: async ({
      itemId,
      status,
    }: {
      itemId: string;
      status: OrderItem["item_status"];
    }) => {
      const { data: updatedItem, error } = await supabase
        .from("order_items")
        .update({ item_status: status })
        .eq("id", itemId)
        .select()
        .single();

      if (error) {
        console.error("Erro ao atualizar status do item:", error);
        throw new Error("Erro ao atualizar status do item");
      }

      return updatedItem;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["seller-orders"] });
    },
  });

  return {
    orders,
    isLoading,
    error,
    refetch,
    updateOrderStatus: updateOrderStatusMutation.mutate,
    updateOrderItemStatus: updateOrderItemStatusMutation.mutate,
    isUpdatingOrder: updateOrderStatusMutation.isPending,
    isUpdatingItem: updateOrderItemStatusMutation.isPending,
  };
}
