# PLANO DE REFATORAÇÃO - HOOKS DE PRODUTOS
## 🎯 METODOLOGIA PRÁTICA: CONGELAR → ALIAS → REFATORAR → SUBSTITUIR

### *PROBLEMA IDENTIFICADO:*
- *6 hooks diferentes* fazendo queries similares na tabela products
- *48 arquivos* consumindo esses hooks
- *Lógica duplicada* de filtros, paginação, cache
- *Campos inconsistentes* entre hooks
- *Bagunça total* com duplicação de lógica FUDIDA

### *HOOKS EXISTENTES (PROBLEMÁTICOS):*
1. **use-all-products.ts** - Busca todos os produtos com filtros
2. **use-trending-products.ts** - Busca produtos em alta
3. **use-new-products.ts** - Busca produtos novos
4. **use-recommended-products.ts** - Busca produtos recomendados
5. **use-seller-products.ts** - Busca produtos do vendedor
6. **use-public-seller-products.ts** - Busca produtos públicos do vendedor

### *ARQUIVOS QUE CONSUMEM ESSES HOOKS (MAPEAMENTO COMPLETO):*

#### *PÁGINAS PRINCIPAIS:*
1. **app/home.tsx** - Usa: useTrendingProducts, useNewProducts, useRecommendedProducts ✅ CSV
2. **app/trending/index.tsx** - Usa: useTrendingProducts ✅ CSV
3. **app/explore/products.tsx** - Usa: Query direta Supabase para produtos
4. **app/search-results.tsx** - Usa: useSearch (que consome produtos)
5. **app/cart.tsx** - Usa: useSearch para produtos relacionados
6. **app/wishlist.tsx** - Usa: useWishlist (produtos na wishlist)
7. **app/checkout.tsx** - Usa: Produtos do carrinho
8. **app/stores/index.tsx** - Usa: usePublicSellerProducts ✅ CSV
9. **app/seller/[sellerId].tsx** - Usa: usePublicSellerProducts
10. **app/seller/[sellerId]/products.tsx** - Usa: usePublicSellerProducts ✅ CSV
11. **app/seller/[sellerId]/reviews.tsx** - Usa: Produtos para reviews

#### *DASHBOARD DO VENDEDOR:*
12. **app/seller-dashboard/products/index.tsx** - Usa: useSellerProducts ✅ CSV
13. **app/seller-dashboard/products/add/index.tsx** - Usa: useSellerProducts ✅ CSV
14. **app/seller-dashboard/products/[id]/index.tsx** - Usa: useSellerProducts ✅ CSV
15. **app/seller-dashboard/products/[id]/edit.tsx** - Usa: useSellerProducts ✅ CSV
16. **app/seller-dashboard/orders/index.tsx** - Usa: Produtos dos pedidos
17. **app/seller-dashboard/orders/[id].tsx** - Usa: Produtos dos pedidos
18. **app/seller-dashboard/reviews/index.tsx** - Usa: Produtos para reviews

#### *ÁREA DO USUÁRIO:*
19. **app/user/orders/index.tsx** - Usa: Produtos dos pedidos
20. **app/user/orders/[id].tsx** - Usa: Produtos dos pedidos
21. **app/user/orders/[id]/tracking.tsx** - Usa: Produtos dos pedidos
22. **app/user/orders/[id]/status.tsx** - Usa: Produtos dos pedidos
23. **app/user/orders/[id]/support.tsx** - Usa: Produtos dos pedidos
24. **app/user/wishlist/index.tsx** - Usa: useWishlist (produtos na wishlist)

#### *COMPONENTES:*
25. **components/ProductCard.tsx** - Usa: useWishlist, useProductExclusivity
26. **components/ProductModal.tsx** - Usa: useProductQuality, useWishlist
27. **components/CartItemCard.tsx** - Usa: Dados de produtos
28. **components/WishlistCard.tsx** - Usa: Dados de produtos
29. **components/OrderCard.tsx** - Usa: Dados de produtos
30. **components/ExclusivityBadge.tsx** - Usa: Dados de produtos

#### *HOOKS ADICIONAIS:*
31. **hooks/use-seller-analytics-adapter.ts** - Usa: useSellerProducts ✅ CSV
32. **hooks/use-public-seller-adapter.ts** - Usa: usePublicSellerProducts ✅ CSV
33. **hooks/use-search.ts** - Usa: Dados de produtos (mock)
34. **hooks/use-cart.ts** - Usa: Dados de produtos
35. **hooks/use-wishlist.ts** - Usa: Dados de produtos
36. **hooks/use-orders-supabase.ts** - Usa: Dados de produtos
37. **hooks/use-product-exclusivity.ts** - Usa: Dados de produtos
38. **hooks/use-product-categories.ts** - Usa: Dados de produtos
39. **hooks/product/use-product-quality.ts** - Usa: Dados de produtos
40. **hooks/product/use-product-creation.ts** - Usa: useProductCreation ✅ CSV
41. **hooks/inventory/use-product-inventory.ts** - Usa: Dados de produtos
42. **hooks/inventory/use-product-modal.ts** - Usa: Dados de produtos
43. **hooks/size-tables/useProductSizeCharts.ts** - Usa: Dados de produtos
44. **hooks/product-colors/useProductColors.ts** - Usa: Dados de produtos
45. **hooks/use-seller-product-images.ts** - Usa: Dados de produtos
46. **hooks/use-order-reviews.ts** - Usa: Dados de produtos
47. **hooks/use-seller-reviews-carousel.ts** - Usa: Dados de produtos
48. **hooks/use-seller-dashboard-reviews.ts** - Usa: Dados de produtos

#### *ARQUIVOS DUPLICADOS (PACKAGES):*
49. **packages/utils/src/hooks/use-seller-products.ts** - Hook duplicado no packages
50. **packages/utils/dist/index.js** - Arquivo compilado (não precisa refatorar)

#### *ARQUIVOS MOCK:*
51. **mock/hooks/useTrendingProducts.ts** - Hook mock (não precisa refatorar)

## 🎯 METODOLOGIA PRÁTICA DE REFATORAÇÃO

### *PASSO 1: CONGELAR PONTO DE ENTRADA*
- ✅ Criar alias único: @modify/hooks/products (barrel)
- ✅ Garantir que todos os 48 arquivos passem a importar apenas dele
- ✅ *ZERO mudanças* nos componentes durante esta fase

### *PASSO 2: INTRODUZIR useProductsBase(options)*
- ✅ Implementar em hooks/products/base.ts
- ✅ Definir ProductsOptions (filtros, paginação, ordenação, include)
- ✅ Shape padrão unificado (campos essenciais + include)

### *PASSO 3: REFATORAR WRAPPERS FINOS*
- ✅ useAllProducts → useProductsBase({})
- ✅ useNewProducts → useProductsBase({ filter: { isNew: true }, orderBy: 'created_at desc' })
- ✅ useTrendingProducts → useProductsBase({ filter: { trending: true } })
- ✅ useRecommendedProducts → useProductsBase({ filter: { recommended: true } })
- ✅ useSellerProducts(sellerId) → useProductsBase({ filter: { sellerId } })
- ✅ usePublicSellerProducts(sellerId) → useProductsBase({ filter: { sellerId, isPublic: true } })
- ✅ useProductCreation → separar em mutations (useCreateProduct, useUpdateProduct)

### *PASSO 4: RODADA DE SUBSTITUIÇÕES GUIADA*
- ✅ Usar CSV por arquivo para navegar em cada um dos 48 arquivos
- ✅ Trocar import antigo pelo novo barrel
- ✅ Onde houver select('*'), padronizar para shape unificado
- ✅ *MANTER INTERFACES IDÊNTICAS* - zero quebra

### *PASSO 5: TESTE DE FUMAÇA*
- ✅ Checar páginas de listagem e detalhe de produto
- ✅ Validar paginação, filtros e ordenações centrais
- ✅ Verificar performance e cache

## 🔄 PLANO DE IMPLEMENTAÇÃO PRÁTICO

### *PASSO 1: CONGELAR PONTO DE ENTRADA (1-2 horas)*
1. ✅ Criar hooks/products/index.ts (barrel)
2. ✅ Criar alias @modify/hooks/products no tsconfig.json
3. ✅ *NÃO MEXER* em nenhum componente ainda
4. ✅ Apenas criar o barrel que exporta os hooks existentes

### *PASSO 2: INTRODUZIR useProductsBase (2-3 horas)*
1. ✅ Criar hooks/products/base.ts com useProductsBase(options)
2. ✅ Definir ProductsOptions interface completa
3. ✅ Implementar query unificada para tabela products
4. ✅ Implementar sistema de cache inteligente
5. ✅ Implementar paginação e ordenação
6. ✅ Implementar sistema de extras (reviews, inventory, etc.)

### *PASSO 3: REFATORAR WRAPPERS FINOS (1-2 horas)*
1. ✅ Refatorar use-trending-products.ts → useProductsBase({ filter: { trending: true } })
2. ✅ Refatorar use-new-products.ts → useProductsBase({ filter: { isNew: true } })
3. ✅ Refatorar use-recommended-products.ts → useProductsBase({ filter: { recommended: true } })
4. ✅ Refatorar use-seller-products.ts → useProductsBase({ filter: { sellerId } })
5. ✅ Refatorar use-public-seller-products.ts → useProductsBase({ filter: { sellerId, isPublic: true } })
6. ✅ Refatorar use-all-products.ts → useProductsBase({})

### *PASSO 4: RODADA DE SUBSTITUIÇÕES GUIADA (3-4 horas)*
1. ✅ *PÁGINAS PRINCIPAIS (11 arquivos):*
   - app/home.tsx, app/trending/index.tsx, app/explore/products.tsx
   - app/search-results.tsx, app/cart.tsx, app/wishlist.tsx
   - app/checkout.tsx, app/stores/index.tsx
   - app/seller/[sellerId].tsx, app/seller/[sellerId]/products.tsx
   - app/seller/[sellerId]/reviews.tsx

2. ✅ *DASHBOARD DO VENDEDOR (7 arquivos):*
   - app/seller-dashboard/products/index.tsx, app/seller-dashboard/products/add/index.tsx
   - app/seller-dashboard/products/[id]/index.tsx, app/seller-dashboard/products/[id]/edit.tsx
   - app/seller-dashboard/orders/index.tsx, app/seller-dashboard/orders/[id].tsx
   - app/seller-dashboard/reviews/index.tsx

3. ✅ *ÁREA DO USUÁRIO (6 arquivos):*
   - app/user/orders/index.tsx, app/user/orders/[id].tsx
   - app/user/orders/[id]/tracking.tsx, app/user/orders/[id]/status.tsx
   - app/user/orders/[id]/support.tsx, app/user/wishlist/index.tsx

4. ✅ *COMPONENTES (6 arquivos):*
   - components/ProductCard.tsx, components/ProductModal.tsx
   - components/CartItemCard.tsx, components/WishlistCard.tsx
   - components/OrderCard.tsx, components/ExclusivityBadge.tsx

5. ✅ *HOOKS ADICIONAIS (18 arquivos):*
   - hooks/use-seller-analytics-adapter.ts, hooks/use-public-seller-adapter.ts
   - hooks/use-search.ts, hooks/use-cart.ts, hooks/use-wishlist.ts
   - hooks/use-orders-supabase.ts, hooks/use-product-exclusivity.ts
   - hooks/use-product-categories.ts, hooks/product/use-product-quality.ts
   - hooks/product/use-product-creation.ts, hooks/inventory/use-product-inventory.ts
   - hooks/inventory/use-product-modal.ts, hooks/size-tables/useProductSizeCharts.ts
   - hooks/product-colors/useProductColors.ts, hooks/use-seller-product-images.ts
   - hooks/use-order-reviews.ts, hooks/use-seller-reviews-carousel.ts
   - hooks/use-seller-dashboard-reviews.ts

### *PASSO 5: TESTE DE FUMAÇA (1 hora)*
1. ✅ Testar páginas de listagem (home, trending, explore)
2. ✅ Testar páginas de detalhe de produto
3. ✅ Validar paginação, filtros e ordenações
4. ✅ Verificar performance e cache
5. ✅ *ZERO REGRESSÕES* - tudo deve funcionar igual

## 📊 BENEFÍCIOS ESPERADOS

### *CONSISTÊNCIA:*
- ✅ Campos unificados em todos os hooks
- ✅ Mesma estrutura de dados em toda aplicação
- ✅ Comportamento previsível

### *PERFORMANCE:*
- ✅ Cache inteligente compartilhado
- ✅ Queries otimizadas
- ✅ Menos requisições desnecessárias

### *MANUTENIBILIDADE:*
- ✅ Lógica centralizada
- ✅ Fácil adicionar novos filtros
- ✅ Fácil adicionar novos campos
- ✅ Debug simplificado

### *ESCALABILIDADE:*
- ✅ Fácil adicionar novos tipos de produtos
- ✅ Fácil adicionar novos filtros
- ✅ Fácil adicionar novos extras

## 🚨 RISCOS E MITIGAÇÕES

### *RISCO: Quebrar componentes existentes*
*MITIGAÇÃO:* Manter interfaces idênticas, apenas mudar implementação interna

### *RISCO: Performance degradada*
*MITIGAÇÃO:* Implementar cache inteligente e queries otimizadas

### *RISCO: Bugs de cache*
*MITIGAÇÃO:* Sistema de cache com invalidação automática

## 📝 CHECKLIST DE IMPLEMENTAÇÃO PRÁTICO

### *PASSO 1: CONGELAR PONTO DE ENTRADA (1-2 horas)*
- [ ] *PASSO 1:* Criar hooks/products/index.ts (barrel)
- [ ] *PASSO 1:* Criar alias @modify/hooks/products no tsconfig.json
- [ ] *PASSO 1:* Exportar hooks existentes no barrel
- [ ] *PASSO 1:* *NÃO MEXER* em nenhum componente ainda

### *PASSO 2: INTRODUZIR useProductsBase (2-3 horas)*
- [ ] *PASSO 2:* Criar hooks/products/base.ts com useProductsBase(options)
- [ ] *PASSO 2:* Definir ProductsOptions interface completa
- [ ] *PASSO 2:* Implementar query unificada para tabela products
- [ ] *PASSO 2:* Implementar sistema de cache inteligente
- [ ] *PASSO 2:* Implementar paginação e ordenação
- [ ] *PASSO 2:* Implementar sistema de extras (reviews, inventory, etc.)

### *PASSO 3: REFATORAR WRAPPERS FINOS (1-2 horas)*
- [ ] *PASSO 3:* Refatorar use-trending-products.ts → useProductsBase({ filter: { trending: true } })
- [ ] *PASSO 3:* Refatorar use-new-products.ts → useProductsBase({ filter: { isNew: true } })
- [ ] *PASSO 3:* Refatorar use-recommended-products.ts → useProductsBase({ filter: { recommended: true } })
- [ ] *PASSO 3:* Refatorar use-seller-products.ts → useProductsBase({ filter: { sellerId } })
- [ ] *PASSO 3:* Refatorar use-public-seller-products.ts → useProductsBase({ filter: { sellerId, isPublic: true } })
- [ ] *PASSO 3:* Refatorar use-all-products.ts → useProductsBase({})

### *PASSO 4: RODADA DE SUBSTITUIÇÕES GUIADA (3-4 horas)*
#### *PÁGINAS PRINCIPAIS (11 arquivos):*
- [ ] *PASSO 4:* Atualizar app/home.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/trending/index.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/explore/products.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/search-results.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/cart.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/wishlist.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/checkout.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/stores/index.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller/[sellerId].tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller/[sellerId]/products.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller/[sellerId]/reviews.tsx - Trocar import pelo barrel

#### *DASHBOARD DO VENDEDOR (7 arquivos):*
- [ ] *PASSO 4:* Atualizar app/seller-dashboard/products/index.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller-dashboard/products/add/index.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller-dashboard/products/[id]/index.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller-dashboard/products/[id]/edit.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller-dashboard/orders/index.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller-dashboard/orders/[id].tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/seller-dashboard/reviews/index.tsx - Trocar import pelo barrel

#### *ÁREA DO USUÁRIO (6 arquivos):*
- [ ] *PASSO 4:* Atualizar app/user/orders/index.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/user/orders/[id].tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/user/orders/[id]/tracking.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/user/orders/[id]/status.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/user/orders/[id]/support.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar app/user/wishlist/index.tsx - Trocar import pelo barrel

#### *COMPONENTES (6 arquivos):*
- [ ] *PASSO 4:* Atualizar components/ProductCard.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar components/ProductModal.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar components/CartItemCard.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar components/WishlistCard.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar components/OrderCard.tsx - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar components/ExclusivityBadge.tsx - Trocar import pelo barrel

#### *HOOKS ADICIONAIS (18 arquivos):*
- [ ] *PASSO 4:* Atualizar hooks/use-seller-analytics-adapter.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-public-seller-adapter.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-search.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-cart.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-wishlist.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-orders-supabase.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-product-exclusivity.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-product-categories.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/product/use-product-quality.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/product/use-product-creation.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/inventory/use-product-inventory.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/inventory/use-product-modal.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/size-tables/useProductSizeCharts.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/product-colors/useProductColors.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-seller-product-images.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-order-reviews.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-seller-reviews-carousel.ts - Trocar import pelo barrel
- [ ] *PASSO 4:* Atualizar hooks/use-seller-dashboard-reviews.ts - Trocar import pelo barrel

### *PASSO 5: TESTE DE FUMAÇA (1 hora)*
- [ ] *PASSO 5:* Testar páginas de listagem (home, trending, explore)
- [ ] *PASSO 5:* Testar páginas de detalhe de produto
- [ ] *PASSO 5:* Validar paginação, filtros e ordenações
- [ ] *PASSO 5:* Verificar performance e cache
- [ ] *PASSO 5:* *ZERO REGRESSÕES* - tudo deve funcionar igual

## 📊 RESUMO FINAL COMPLETO

*TOTAL DE ARQUIVOS: 51*
*TOTAL DE ARQUIVOS CONFIRMADOS NO CSV: 11* ✅
*TOTAL DE ARQUIVOS IDENTIFICADOS NA BUSCA: 40*
*TOTAL DE TAREFAS: 62*
*ESTIMATIVA DE TEMPO: 7-10 horas de desenvolvimento*
*METODOLOGIA: CONGELAR → ALIAS → REFATORAR → SUBSTITUIR*

### *ARQUIVOS PRIORITÁRIOS (CONFIRMADOS NO CSV):*
1. app/home.tsx - 3 hooks ✅ CSV
2. app/trending/index.tsx - 1 hook ✅ CSV
3. app/stores/index.tsx - 1 hook ✅ CSV
4. app/seller/[sellerId]/products.tsx - 1 hook ✅ CSV
5. app/seller-dashboard/products/index.tsx - 1 hook ✅ CSV
6. app/seller-dashboard/products/add/index.tsx - 1 hook ✅ CSV
7. app/seller-dashboard/products/[id]/index.tsx - 1 hook ✅ CSV
8. app/seller-dashboard/products/[id]/edit.tsx - 1 hook ✅ CSV
9. hooks/use-seller-analytics-adapter.ts - 1 hook ✅ CSV
10. hooks/use-public-seller-adapter.ts - 1 hook ✅ CSV
11. hooks/product/use-product-creation.ts - 1 hook ✅ CSV

### *ARQUIVOS ADICIONAIS (IDENTIFICADOS NA BUSCA):*
- 40 arquivos adicionais que podem usar hooks de produtos
- Incluindo páginas, componentes e hooks relacionados
- Todos serão verificados durante a implementação

## 🎯 RESULTADO FINAL

*ANTES:* 6 hooks diferentes com lógicas duplicadas
*DEPOIS:* 1 hook base + 6 thin wrappers + componentes inalterados

*BENEFÍCIO:* Código limpo, performático e manutenível, sem quebrar nada existente.