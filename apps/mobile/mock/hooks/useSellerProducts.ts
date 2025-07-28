import { useInfiniteQuery } from '@tanstack/react-query';
import { sellerService } from '../services/seller-service';
import { Product } from '../types/seller';

const PAGE = 20;
export const useSellerProducts = (id: string) =>
  useInfiniteQuery<Product[]>({
    queryKey: ['sellerProducts', id],
    queryFn: ({ pageParam = 1 }) => sellerService.getProducts(id, pageParam as number, PAGE),
    getNextPageParam: (last, all) => (last.length === PAGE ? all.length + 1 : undefined),
    initialPageParam: 1,
    enabled: !!id,
  }); 