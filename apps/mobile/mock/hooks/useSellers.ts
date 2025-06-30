import { useQuery } from '@tanstack/react-query';
import { sellers } from '../data/sellers';
import { Seller } from '../types/seller';

export const useSellers = () =>
  useQuery<Seller[]>({
    queryKey: ['sellers'],
    queryFn: async () => sellers,
  }); 