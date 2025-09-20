export interface Seller {
  id: string;
  name: string;
  avatar: string;
  coverImage?: string; // Foto de capa da loja
  rating: number;
  bio?: string; // Descrição da loja
  type: 'seller' | 'loja'; // Obrigatório - diferenciação principal
  category: 'sustentavel' | 'exclusivo' | 'casual' | 'premium' | 'vintage' | 'streetwear' | 'formal' | 'esportivo'; // Nova categoria baseada no estilo
  tags?: Array<{
    id: string;
    value: string;
    label: string;
    color: string;
    background_color: string;
  }>; // Tags com detalhes visuais
  sales?: number; // Número de vendas para scoring
  reviewCount?: number; // Quantidade de avaliações para scoring
  leadTimeDays?: number; // Tempo de postagem em dias
  subscription_plan?: 'FREE' | 'PLUS' | 'PRO'; // Plano de assinatura do vendedor
  active_subscription?: {
    status: 'active' | 'cancelled' | 'expired' | 'pending';
    plan: {
      slug: string;
      name: string;
    };
  }; // Assinatura ativa do vendedor
}

export interface Product {
  id: string;
  sellerId: string;
  name: string;
  image: string;
  images?: string[];
  sizes?: string[];
  colors?: string[];
  price: number;
  rating?: number; // Rating do produto (0-5)
  sales?: number; // Número de vendas do produto
  reviewCount?: number; // Número de avaliações do produto
  category?: 'feminino' | 'masculino' | 'sob-medida' | 'customizacao' | 'upcycling';
  productType?: 'vestidos' | 'calcas' | 'camisetas' | 'blusas' | 'casacos' | 'saias' | 'bolsas' | 'sapatos' | 'acessorios' | 'intimos' | 'jaquetas';
  tags?: string[];
}

export interface PortfolioItem {
  id: string;
  sellerId: string;
  image: string;
  description?: string;
}

export interface Review {
  id: string;
  sellerId: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  image: string;
} 