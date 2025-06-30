import { useInfiniteQuery } from '@tanstack/react-query';
import { sellerService } from '../services/seller-service';
import type { Review } from '../types/seller';

const PAGE_SIZE = 20;

export const useSellerReviews = (id: string) =>
  useInfiniteQuery<Review[]>({
    queryKey: ['sellerReviews', id],
    queryFn: ({ pageParam = 1 }) => sellerService.getReviews(id, pageParam, PAGE_SIZE),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.length + 1 : undefined,
    enabled: !!id,
  }); 