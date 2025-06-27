import { sellers } from '../mocks/sellers';
import { productsBySeller } from '../mocks/products';
import { portfolioBySeller } from '../mocks/portfolio';
import { reviewsBySeller } from '../mocks/reviews';
import type { Seller, Product, PortfolioItem, Review } from '../types/seller';

// Simula latência de rede
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const sellerService = {
  async getSeller(id: string): Promise<Seller | undefined> {
    await delay(300);
    return sellers.find(s => s.id === id);
  },

  async getProducts(id: string, page = 1, pageSize = 20): Promise<Product[]> {
    await delay(300);
    const all = productsBySeller[id] ?? [];
    const start = (page - 1) * pageSize;
    return all.slice(start, start + pageSize);
  },

  async getPortfolio(id: string, page = 1, pageSize = 20): Promise<PortfolioItem[]> {
    await delay(300);
    const all = portfolioBySeller[id] ?? [];
    const start = (page - 1) * pageSize;
    return all.slice(start, start + pageSize);
  },

  async getReviews(id: string, page = 1, pageSize = 20): Promise<Review[]> {
    await delay(300);
    const all = reviewsBySeller[id] ?? [];
    const start = (page - 1) * pageSize;
    return all.slice(start, start + pageSize);
  },
}; 