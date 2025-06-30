import { useQuery } from '@tanstack/react-query';
import { sellerService } from '../services/seller-service';
import { Seller } from '../types/seller';

export const useSeller = (id: string) =>
  useQuery<Seller | undefined>({
    queryKey: ['seller', id],
    queryFn: () => sellerService.getSeller(id),
    enabled: !!id,
  }); 