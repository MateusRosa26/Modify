import { useInfiniteQuery } from '@tanstack/react-query';
import { sellerService } from '../services/seller-service';
import { PortfolioItem } from '../types/seller';

const PAGE = 20;
export const useSellerPortfolio = (id: string) =>
  useInfiniteQuery<PortfolioItem[]>({
    queryKey: ['sellerPortfolio', id],
    queryFn: ({ pageParam = 1 }) => sellerService.getPortfolio(id, pageParam as number, PAGE),
    getNextPageParam: (last, all) => (last.length === PAGE ? all.length + 1 : undefined),
    initialPageParam: 1,
    enabled: !!id,
  }); 