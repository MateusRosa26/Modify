import { useQuery } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export type UIOrderItem = {
  id: string;
  productName: string;
  productImage?: string | null;
  sellerName?: string;
  quantity: number;
};

export type UIOrder = {
  id: string;
  status:
    | "pending"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled"
    | "returned";
  orderDate: string;
  totalAmount: number;
  items: UIOrderItem[];
  trackingNumber?: string | null;
};

function mapOrderStatus(status: string): UIOrder["status"] {
  switch (status) {
    case "PENDING_PAYMENT":
      return "pending";
    case "IN_PRODUCTION":
    case "READY_TO_SHIP":
      return "processing";
    case "SHIPPED":
      return "shipped";
    case "DELIVERED":
    case "COMPLETED":
      return "delivered";
    case "CANCELLED":
      return "cancelled";
    case "REFUNDED":
      return "returned";
    default:
      return "processing";
  }
}

export function useUserOrders() {
  return useQuery<UIOrder[]>({
    queryKey: ["user", "orders"],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return [];

      // Buscar pedidos do usuário com itens e produto + imagem principal
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          id,
          status,
          total_amount,
          order_date,
          order_items(
            id,
            quantity,
            product:products(
              id,
              name,
              product_images(image, is_primary)
            )
          )
        `
        )
        .eq("customer_id", user.id)
        .order("order_date", { ascending: false });

      if (error) throw error;

      const orders: UIOrder[] = (data || []).map((o: any) => {
        const items: UIOrderItem[] = (o.order_items || []).map((it: any) => {
          const primaryImg = it.product?.product_images?.find(
            (img: any) => img.is_primary
          )?.image;
          const fallbackImg = it.product?.product_images?.[0]?.image ?? null;
          return {
            id: it.id,
            productName: it.product?.name || "Produto",
            productImage: primaryImg || fallbackImg,
            sellerName: undefined,
            quantity: Number(it.quantity || 1),
          } as UIOrderItem;
        });
        return {
          id: o.id,
          status: mapOrderStatus(o.status),
          orderDate: o.order_date || o.created_at,
          totalAmount: Number(o.total_amount || 0),
          items,
          trackingNumber: null,
        } as UIOrder;
      });

      return orders;
    },
  });
}
