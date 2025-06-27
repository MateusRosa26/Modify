import { useQuery } from '@tanstack/react-query';
import { sellers } from '../mocks/sellers';
import type { Seller } from '../types/seller';

export const useSellers = () =>
  useQuery<Seller[]>({
    queryKey: ['sellers'],
    queryFn: async () => sellers,
  }); 