import { Product } from '../types/seller';

export const productsBySeller: Record<string, Product[]> = {
  s1: Array.from({ length: 12 }).map((_, i) => {
    const categories = ['feminino', 'masculino', 'customizacao', 'upcycling'] as const;
    const productTypes = ['vestidos', 'calcas', 'camisetas', 'blusas', 'casacos', 'jaquetas'] as const;
    const tags = ['sustentável', 'upcycling', 'peça única', 'eco-friendly', 'customizado'];
    
    return {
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
      category: categories[i % categories.length],
      productType: productTypes[i % productTypes.length],
      tags: [tags[i % tags.length], tags[(i + 1) % tags.length]],
    };
  }),
  s2: Array.from({ length: 8 }).map((_, i) => {
    const categories = ['feminino', 'sob-medida', 'customizacao'] as const;
    const productTypes = ['vestidos', 'blusas', 'saias', 'bolsas'] as const;
    const tags = ['designer', 'exclusivo', 'elegante', 'sofisticado'];
    
    return {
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
      category: categories[i % categories.length],
      productType: productTypes[i % productTypes.length],
      tags: [tags[i % tags.length], tags[(i + 1) % tags.length]],
    };
  }),
  s3: Array.from({ length: 10 }).map((_, i) => {
    const categories = ['masculino', 'feminino', 'upcycling', 'customizacao'] as const;
    const productTypes = ['calcas', 'camisetas', 'casacos', 'jaquetas', 'acessorios'] as const;
    const tags = ['premium', 'luxo', 'peça única', 'artesanal', 'exclusivo'];
    
    return {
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
      category: categories[i % categories.length],
      productType: productTypes[i % productTypes.length],
      tags: [tags[i % tags.length], tags[(i + 1) % tags.length]],
    };
  }),
}; 