import { PortfolioItem } from '../types/seller';

export const portfolioBySeller: Record<string, PortfolioItem[]> = {
  s1: Array.from({ length: 15 }).map((_, i) => ({
    id: `s1-port${i + 1}`,
    sellerId: 's1',
    image: `https://picsum.photos/seed/s1port${i + 1}/400`,
  })),
  s2: Array.from({ length: 12 }).map((_, i) => ({
    id: `s2-port${i + 1}`,
    sellerId: 's2',
    image: `https://picsum.photos/seed/s2port${i + 1}/400`,
  })),
  s3: Array.from({ length: 9 }).map((_, i) => ({
    id: `s3-port${i + 1}`,
    sellerId: 's3',
    image: `https://picsum.photos/seed/s3port${i + 1}/400`,
  })),
}; 