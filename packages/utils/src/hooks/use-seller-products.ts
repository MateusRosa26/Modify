import { useInfiniteQuery } from '@tanstack/react-query';
import { sellerService } from '../services/seller-service';
import type { Product } from '../types/seller';

const PAGE_SIZE = 20;

export const useSellerProducts = (id: string) =>
  useInfiniteQuery<Product[]>({
    queryKey: ['sellerProducts', id],
    queryFn: ({ pageParam = 1 }) => sellerService.getProducts(id, pageParam, PAGE_SIZE),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.length + 1 : undefined,
    enabled: !!id,
  }); 