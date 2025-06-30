import { Review } from '../types/seller';

export const reviewsBySeller: Record<string, Review[]> = {
  s1: Array.from({ length: 5 }).map((_, i) => ({
    id: `s1-r${i + 1}`,
    sellerId: 's1',
    productId: `s1-p${i + 1}`,
    author: `Cliente ${i + 1}`,
    rating: 4 + (i % 2) * 0.5,
    comment: 'Peça lindíssima, caimento perfeito!',
    image: `https://picsum.photos/seed/s1rev${i + 1}/400`,
  })),
  s2: Array.from({ length: 3 }).map((_, i) => ({
    id: `s2-r${i + 1}`,
    sellerId: 's2',
    productId: `s2-p${i + 1}`,
    author: `Comprador ${i + 1}`,
    rating: 4.5,
    comment: 'Excelente qualidade! Recomendo.',
    image: `https://picsum.photos/seed/s2rev${i + 1}/400`,
  })),
  s3: Array.from({ length: 4 }).map((_, i) => ({
    id: `s3-r${i + 1}`,
    sellerId: 's3',
    productId: `s3-p${i + 1}`,
    author: `Usuário ${i + 1}`,
    rating: 5,
    comment: 'Superou expectativas!',
    image: `https://picsum.photos/seed/s3rev${i + 1}/400`,
  })),
}; 