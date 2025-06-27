export interface Seller {
  id: string;
  name: string;
  avatar: string;
  rating: number; // 0–5
}

export interface Product {
  id: string;
  sellerId: string;
  name: string;
  image: string;
  price: number; // em BRL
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
  rating: number; // 0–5
  comment: string;
  image: string; // foto do produto
} 