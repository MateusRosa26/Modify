export interface Seller {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  category?: 'personalizacao' | 'exclusivas' | 'designer' | 'loja';
  tags?: string[];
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