# CHECKPOINT GLOBAL - ANTES DA MIGRAÇÃO SELLER MOCK → REAL

## 📅 Data: $(date)
## 🎯 Objetivo: Migrar página da loja do vendedor de dados mock para dados reais

## 📁 ARQUIVOS QUE SERÃO MODIFICADOS:

### 1. Hooks que serão criados:
- `apps/mobile/hooks/use-public-seller.ts` (NOVO)
- `apps/mobile/hooks/use-public-seller-products.ts` (NOVO)
- `apps/mobile/hooks/use-public-seller-portfolio.ts` (NOVO)
- `apps/mobile/hooks/use-public-seller-reviews.ts` (NOVO)

### 2. Páginas que serão migradas:
- `apps/mobile/app/seller/[sellerId].tsx`
- `apps/mobile/app/seller/[sellerId]/products.tsx`
- `apps/mobile/app/seller/[sellerId]/portfolio.tsx`
- `apps/mobile/app/seller/[sellerId]/reviews.tsx`

### 3. Hooks mock que serão substituídos:
- `apps/mobile/mock/hooks/useSeller.ts` → `use-public-seller.ts`
- `apps/mobile/mock/hooks/useSellerProducts.ts` → `use-public-seller-products.ts`
- `apps/mobile/mock/hooks/useSellerPortfolio.ts` → `use-public-seller-portfolio.ts`
- `apps/mobile/mock/hooks/useSellerReviews.ts` → `use-public-seller-reviews.ts`

## 🔍 ESTRUTURA ATUAL DOS DADOS MOCK:

### Seller (mock):
```typescript
interface Seller {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  bio?: string;
  type: 'designer' | 'loja';
  category: 'sustentavel' | 'exclusivo' | 'casual' | 'premium' | 'vintage' | 'streetwear' | 'formal' | 'esportivo';
  tags?: string[];
  sales?: number;
  reviewCount?: number;
}
```

### Product (mock):
```typescript
interface Product {
  id: string;
  sellerId: string;
  name: string;
  image: string;
  images?: string[];
  sizes?: string[];
  colors?: string[];
  price: number;
  rating?: number;
  sales?: number;
  reviewCount?: number;
  category?: 'feminino' | 'masculino' | 'sob-medida' | 'customizacao' | 'upcycling';
  productType?: 'vestidos' | 'calcas' | 'camisetas' | 'blusas' | 'casacos' | 'saias' | 'bolsas' | 'sapatos' | 'acessorios' | 'intimos' | 'jaquetas';
  tags?: string[];
}
```

## 🗄️ ESTRUTURA DO BANCO DE DADOS (REAL):

### seller_profiles:
- id (UUID)
- user_id (UUID)
- store_name (VARCHAR)
- bio (TEXT)
- avatar_url (TEXT)
- rating (DECIMAL)
- total_sales (INTEGER)
- response_time_minutes (INTEGER)

### products:
- id (UUID)
- seller_id (UUID)
- name (VARCHAR)
- description (TEXT)
- price (DECIMAL)
- status (VARCHAR)
- category_id (UUID)
- images (TEXT[])
- views (INTEGER)
- favorites (INTEGER)

## ⚠️ TABELAS AINDA NÃO EXISTENTES:
- portfolio (precisa ser criada)
- reviews (precisa ser criada)

## 🎯 PLANO DE MIGRAÇÃO:
1. Criar hooks reais para sellers públicos
2. Criar tabelas portfolio e reviews no Supabase
3. Migrar página principal da loja
4. Migrar páginas secundárias
5. Validar e testar

## ✅ CHECKPOINT CRIADO - PRONTO PARA IMPLEMENTAÇÃO

