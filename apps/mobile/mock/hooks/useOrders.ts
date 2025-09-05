import { useQuery } from '@tanstack/react-query';
import { Order } from '../types/user';
import { orders } from '../data/orders';

export const useOrders = () =>
  useQuery<Order[]>({
    queryKey: ['orders'],
    queryFn: async () => orders,
  });

export const useOrder = (orderId: string) =>
  useQuery<Order | undefined>({
    queryKey: ['orders', orderId],
    queryFn: async () => {
      const order = orders.find(order => order.id === orderId);
      return order || undefined;
    },
    enabled: !!orderId,
  }); 