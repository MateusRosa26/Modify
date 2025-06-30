import { useInfiniteQuery } from '@tanstack/react-query';
import { sellerService } from '../services/seller-service';
import type { PortfolioItem } from '../types/seller';

const PAGE_SIZE = 20;

export const useSellerPortfolio = (id: string) =>
  useInfiniteQuery<PortfolioItem[]>({
    queryKey: ['sellerPortfolio', id],
    queryFn: ({ pageParam = 1 }) => sellerService.getPortfolio(id, pageParam, PAGE_SIZE),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === PAGE_SIZE ? allPages.length + 1 : undefined,
    enabled: !!id,
  }); 