import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthSupabase } from './use-auth-supabase';

export interface Order {
  id: string;
  order_number?: string;
  status: string;
  total_amount: number;
  created_at: string;
  customer_id: string;
}

// Hook simplificado para buscar pedidos para o sistema de suporte
export function useOrders() {
  const { user } = useAuthSupabase();

  return useQuery({
    queryKey: ['orders-support', user?.id],
    queryFn: async () => {
      if (!user) {
        console.log('❌ useOrders - Usuário não autenticado');
        return [];
      }

      console.log('🔍 useOrders - Usuário autenticado:', user.id, user.email);
      console.log('🔍 Buscando pedidos para suporte:', user.id);

      const { data, error } = await supabase
        .from('orders')
        .select(`
          id,
          order_number,
          status,
          total_amount,
          created_at,
          customer_id
        `)
        .eq('customer_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Erro ao buscar pedidos:', error);
        throw error;
      }

      console.log('✅ Pedidos encontrados para suporte:', data?.length || 0);
      return data as Order[];
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}
