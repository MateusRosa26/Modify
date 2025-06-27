import { sellers } from '../data/sellers';
import { productsBySeller } from '../data/products';
import { portfolioBySeller } from '../data/portfolio';
import { reviewsBySeller } from '../data/reviews';
import type { Seller, Product, PortfolioItem, Review } from '../types/seller';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const sellerService = {
  async getSeller(id: string): Promise<Seller | undefined> {
    await delay(200);
    return sellers.find(s => s.id === id);
  },
  async getProducts(id: string, page = 1, size = 20): Promise<Product[]> {
    await delay(200);
    const all = productsBySeller[id] ?? [];
    const start = (page - 1) * size;
    return all.slice(start, start + size);
  },
  async getPortfolio(id: string, page = 1, size = 20): Promise<PortfolioItem[]> {
    await delay(200);
    const all = portfolioBySeller[id] ?? [];
    const start = (page - 1) * size;
    return all.slice(start, start + size);
  },
  async getReviews(id: string, page = 1, size = 20): Promise<Review[]> {
    await delay(200);
    const all = reviewsBySeller[id] ?? [];
    const start = (page - 1) * size;
    return all.slice(start, start + size);
  },
}; 