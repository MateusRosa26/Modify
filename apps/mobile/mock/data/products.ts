import { Product } from '../types/seller';

export const productsBySeller: Record<string, Product[]> = {
  s1: Array.from({ length: 12 }).map((_, i) => ({
    id: `s1-p${i + 1}`,
    sellerId: 's1',
    name: `Peça ${i + 1}`,
    image: `https://picsum.photos/seed/s1p${i + 1}/400`,
    images: [
      `https://picsum.photos/seed/s1p${i + 1}/400`,
      `https://picsum.photos/seed/s1p${i + 1}-2/400`,
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    price: 99.9 + i * 10,
    colors: ['#e5e5e5', '#000000', '#c30d23'],
  })),
  s2: Array.from({ length: 8 }).map((_, i) => ({
    id: `s2-p${i + 1}`,
    sellerId: 's2',
    name: `Modelo ${i + 1}`,
    image: `https://picsum.photos/seed/s2p${i + 1}/400`,
    images: [
      `https://picsum.photos/seed/s2p${i + 1}/400`,
      `https://picsum.photos/seed/s2p${i + 1}-2/400`,
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    price: 149.9 + i * 5,
    colors: ['#e5e5e5', '#000000', '#c30d23'],
  })),
  s3: Array.from({ length: 10 }).map((_, i) => ({
    id: `s3-p${i + 1}`,
    sellerId: 's3',
    name: `Design ${i + 1}`,
    image: `https://picsum.photos/seed/s3p${i + 1}/400`,
    images: [
      `https://picsum.photos/seed/s3p${i + 1}/400`,
      `https://picsum.photos/seed/s3p${i + 1}-2/400`,
    ],
    sizes: ['P', 'M', 'G', 'GG'],
    price: 199.9 + i * 8,
    colors: ['#e5e5e5', '#000000', '#c30d23'],
  })),
}; 