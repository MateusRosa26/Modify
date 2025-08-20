import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "./use-auth-supabase";

export interface SellerOrder {
  id: string;
  order_number: string;
  customer_id: string;
  designer_id?: string;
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
  designer_notes: string | null;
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
  designer_notes: string | null;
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

      // Descobrir company_id vinculado ao usuário (vendedor)
      let companyId: string | null = null;
      try {
        const { data: companyUser } = await supabase
          .from("company_users")
          .select("company_id")
          .eq("user_id", user.id)
          .maybeSingle();
        companyId = companyUser?.company_id ?? null;
      } catch {}

      // Buscar pedidos do vendedor com itens e produtos
      let ordersData: any[] | null = null;
      let ordersError: any = null;
      try {
        // inner join para garantir que só venham pedidos com itens da empresa
        const baseSelect = `
          id,
          order_number,
          customer_id,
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
          created_at,
          updated_at,
          items:order_items!inner(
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
            created_at,
            updated_at,
            product:products(
              id,
              name,
              slug,
              price,
              sale_price,
              company_id
            )
          )`;

        const query = supabase
          .from("orders")
          .select(baseSelect)
          .order("created_at", { ascending: false });
        if (companyId) {
          // filtro profundo por company_id
          // @ts-ignore supabase permite path com ponto
          const { data } = await query.eq(
            "items.product.company_id",
            companyId
          );
          ordersData = data || [];
        } else {
          const { data } = await query;
          ordersData = data || [];
        }
      } catch (err: any) {
        // Fallback: buscar sem join e filtrar no cliente por company_id se disponível
        try {
          const { data } = await supabase
            .from("orders")
            .select(
              `
              id, order_number, customer_id, status, order_type, subtotal, shipping_cost, tax_amount, discount_amount, total_amount, payment_method, payment_status, order_date, estimated_delivery_date, actual_delivery_date, customer_notes, created_at, updated_at,
              items:order_items(
                id, order_id, product_id, quantity, unit_price, total_price, selected_size, selected_color, selected_material, customization_details, item_status, customer_notes, created_at, updated_at,
                product:products(id, name, slug, price, sale_price, company_id)
              )
            `
            )
            .order("created_at", { ascending: false });
          const all = (data || []) as any[];
          ordersData = companyId
            ? all.filter((o) =>
                (o.items || []).some(
                  (it: any) => it.product?.company_id === companyId
                )
              )
            : all;
        } catch (err2) {
          ordersError = err2;
        }
      }

      if (ordersError) {
        console.error("Erro ao buscar pedidos:", ordersError);
        throw new Error("Erro ao buscar pedidos");
      }

      return (ordersData as any) || [];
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
