import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthSupabase } from './use-auth-supabase';
import { Order, OrderItem } from '../mock/types/user';

// Mapeamento de status do Supabase para UI
const STATUS_MAPPING = {
  PENDING_PAYMENT: 'pending',
  PAYMENT_CONFIRMED: 'confirmed', 
  IN_PRODUCTION: 'processing',
  READY_TO_SHIP: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  COMPLETED: 'delivered',
  CANCELLED: 'cancelled',
  REFUNDED: 'cancelled',
  DISPUTED: 'cancelled'
} as const;

// Função para mapear dados do Supabase para interface mock
const mapSupabaseOrderToMock = (supabaseOrder: any): Order => {
  return {
    id: supabaseOrder.id,
    userId: supabaseOrder.customer_id,
    status: STATUS_MAPPING[supabaseOrder.status as keyof typeof STATUS_MAPPING] || 'pending',
    orderDate: supabaseOrder.order_date,
    totalAmount: supabaseOrder.total_amount,
    shippingCost: supabaseOrder.shipping_cost || 0,
    items: supabaseOrder.items?.map((item: any) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product?.name || 'Produto não encontrado',
      productImage: item.product?.images?.[0]?.image || 'https://via.placeholder.com/150x150?text=Produto',
      sellerId: supabaseOrder.seller_id,
      sellerName: supabaseOrder.seller?.brand_name || 'Loja não encontrada',
      quantity: item.quantity,
      price: item.unit_price,
      size: item.selected_size || 'M',
      color: item.selected_color || 'Preto',
      customization: item.customization_details || ''
    })) || [],
    shippingAddress: {
      id: supabaseOrder.shipping_address?.id || '',
      userId: supabaseOrder.shipping_address?.user_id || '',
      label: supabaseOrder.shipping_address?.label || 'Endereço de entrega',
      recipientName: supabaseOrder.shipping_address?.recipient_name || 'Nome não informado',
      street: supabaseOrder.shipping_address?.street_address || '',
      city: supabaseOrder.shipping_address?.city || '',
      state: supabaseOrder.shipping_address?.state || '',
      zipCode: supabaseOrder.shipping_address?.postal_code || '',
      country: supabaseOrder.shipping_address?.country || 'Brasil',
      phone: supabaseOrder.shipping_address?.phone || 'Telefone não informado',
      isDefault: supabaseOrder.shipping_address?.is_default || false,
      instructions: supabaseOrder.shipping_address?.instructions || 'Instruções não informadas'
    },
    paymentMethod: {
      id: 'default',
      userId: supabaseOrder.customer_id,
      type: supabaseOrder.payment_method || 'credit_card',
      isDefault: true
    },
    trackingNumber: supabaseOrder.tracking_number || undefined,
    notes: supabaseOrder.customer_notes || undefined
  };
};

// Hook para buscar todos os pedidos do usuário
export const useOrders = () => {
  const { user } = useAuthSupabase();
  
  return useQuery({
    queryKey: ['orders', user?.id],
    queryFn: async () => {
      if (!user?.id) {
        return []; // Retorna array vazio para usuários não autenticados
      }

      console.log('🔍 Buscando pedidos do usuário:', user.id);

      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          customer_id,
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
              sale_price,
              images:product_images(
                id,
                image,
                alt_text,
                is_primary
              )
            )
          ),
          shipping_address:addresses!shipping_address_id(
            id,
            user_id,
            address_type,
            label,
            street_address,
            address_line_2,
            city,
            state,
            postal_code,
            country,
            is_default,
            is_active,
            recipient_name
          ),
          seller:seller_profiles!seller_id(
            id,
            user_id,
            brand_name,
            profile_image,
            bio
          )
        `)
        .eq('customer_id', user.id)
        .order('order_date', { ascending: false });

      if (error) {
        console.error('❌ Erro ao buscar pedidos:', error);
        throw error;
      }

      console.log('✅ Pedidos encontrados:', data?.length || 0);

      // Mapear dados do Supabase para interface mock
      const mappedOrders = data?.map(mapSupabaseOrderToMock) || [];
      
      return mappedOrders;
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutos
    retry: false // Não tentar novamente se usuário não estiver autenticado
  });
};

// Hook para buscar um pedido específico
export const useOrder = (orderId: string) => {
  const { user } = useAuthSupabase();
  
  return useQuery<Order | null>({
    queryKey: ['order', orderId, user?.id],
    queryFn: async (): Promise<Order | null> => {
      if (!user?.id || !orderId) {
        return null; // Retorna null para usuários não autenticados
      }

      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          customer_id,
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
              sale_price,
              images:product_images(
                id,
                image,
                alt_text,
                is_primary
              )
            )
          ),
          shipping_address:addresses!shipping_address_id(
            id,
            user_id,
            address_type,
            label,
            street_address,
            address_line_2,
            city,
            state,
            postal_code,
            country,
            is_default,
            is_active,
            recipient_name
          ),
          seller:seller_profiles!seller_id(
            id,
            user_id,
            brand_name,
            profile_image,
            bio
          )
        `)
        .eq('id', orderId)
        .eq('customer_id', user.id)
        .single();

      if (error) {
        console.error('❌ Erro ao buscar pedido:', error);
        throw error;
      }

      if (!data) {
        console.log('⚠️ Pedido não encontrado:', orderId);
        return null;
      }

      const mappedOrder = mapSupabaseOrderToMock(data);
      return mappedOrder;
    },
    enabled: !!user?.id && !!orderId,
    staleTime: 5 * 60 * 1000,
    retry: false // Não tentar novamente se usuário não estiver autenticado
  });
};

// Hook para cancelar pedido
export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthSupabase();

  return useMutation({
    mutationFn: async (orderId: string) => {
      if (!user?.id) {
        throw new Error('Usuário não autenticado');
      }

      const { error } = await supabase
        .from('orders')
        .update({ 
          status: 'CANCELLED',
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId)
        .eq('customer_id', user.id);

      if (error) {
        console.error('❌ Erro ao cancelar pedido:', error);
        throw error;
      }

      return orderId;
    },
    onSuccess: (orderId) => {
      console.log('✅ Pedido cancelado:', orderId);
      
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
    },
    onError: (error) => {
      console.error('❌ Erro ao cancelar pedido:', error);
    }
  });
};

// Hook para atualizar status do pedido (para vendedores)
export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthSupabase();

  return useMutation({
    mutationFn: async ({ 
      orderId, 
      status 
    }: { 
      orderId: string; 
      status: string; 
    }) => {
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      const { error } = await supabase
        .from('orders')
        .update({ 
          status,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      if (error) {
        console.error('❌ Erro ao atualizar status do pedido:', error);
        throw error;
      }

      return { orderId, status };
    },
    onSuccess: ({ orderId }) => {
      console.log('✅ Status do pedido atualizado:', orderId);
      
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
    },
    onError: (error) => {
      console.error('❌ Erro ao atualizar status do pedido:', error);
    }
  });
};
