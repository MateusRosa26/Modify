import { useInfiniteQuery } from '@tanstack/react-query';
import { sellerService } from '../services/seller-service';
import { Review } from '../types/seller';

const PAGE = 20;
export const useSellerReviews = (id: string) =>
  useInfiniteQuery<Review[]>({
    queryKey: ['sellerReviews', id],
    queryFn: ({ pageParam = 1 }) => sellerService.getReviews(id, pageParam as number, PAGE),
    getNextPageParam: (last, all) => (last.length === PAGE ? all.length + 1 : undefined),
    initialPageParam: 1,
    enabled: !!id,
  }); 