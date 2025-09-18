# 📋 PLANO DE IMPLEMENTAÇÃO - HOMEPAGE MODIFY

**Data de Criação:** 2025-01-27  
**Versão:** 2.0  
**Status:** Em Planejamento  
**Contexto:** Startup - Soluções Simples e Práticas  

---

## 🎯 OBJETIVOS

### Mudanças Solicitadas:
1. **Integração com banco de dados real do Supabase**
2. **Modificação do layout e categorias da homepage**
3. **Categorias:** Em Alta (existente), Novidades (nova), Recomendados (existente)
4. **Transformar:** "Melhores Lojas" → "Explorar Lojas", "Melhores Produtos" → "Explorar Produtos"
5. **Banner inicial** → **Carrossel com imagens institucionais**
6. **Remover menu hambúrguer** e **adicionar sino de notificações**
7. **Carrinho e wishlist persistentes** em todas as páginas do usuário
8. **Remover filtros circulares** abaixo da SearchBar

### Regras de Negócio para Categorias:

#### **🔥 EM ALTA**
- **Cálculo:** Rating (peso maior) > Vendas (peso médio) > Views (peso menor)
- **Fórmula:** `(rating × 0.5) + (sales_count × 0.3) + (views_count × 0.2)`
- **Ranking:** Produtos com maior score aparecem primeiro
- **Fonte:** Campo `trending_score` calculado dinamicamente

#### **💡 RECOMENDADOS**
- **Algoritmo Simples:** Produtos de categorias já compradas + produtos com alta avaliação
- **Fallback:** Produtos com melhor rating e vendas (sem personalização complexa)
- **Prioridade:** Simplicidade e performance (sem machine learning)

#### **✨ NOVIDADES**
- **Critério Principal:** Produtos de vendedores PLUS e PRO adicionados nas últimas 24h
- **Ranking:** Quanto mais novo o produto, mais alto o ranking
- **Fallback:** Produtos mais recentes se não houver produtos das últimas 24h
- **Mínimo:** 10 produtos (popular com produtos de vendedores PLUS/PRO se necessário)
- **Sem limite:** Na página "Ver mais" sem limite de produtos

#### **🏪 EXPLORAR LOJAS**
- **Prioridade:** Lojas assinantes do plano PRO aparecem primeiro
- **Exemplo:** 20 lojas totais, 5 PRO → primeiras 5 posições são lojas PRO
- **Filtros:** Lojas PRO mantêm prioridade mesmo com filtros aplicados
- **Homepage:** Apenas botão de navegação (não exibe lojas diretamente)

---

## 🔍 ANÁLISE DA ESTRUTURA ATUAL

### 1. CONFIGURAÇÃO SUPABASE
**✅ JÁ CONFIGURADO:**
- **URL:** `https://ubbihsxoyvkprmtaqile.supabase.co`
- **Chave anônima:** Configurada no `app.json`
- **Cliente:** `lib/supabase.ts` com AsyncStorage

### 2. BANCO DE DADOS SUPABASE (ÚNICO)
**⚠️ IMPORTANTE:** O banco legado será descontinuado. Usar **UNICAMENTE o Supabase**.

**Tabelas principais identificadas via MCP:**
```sql
-- Tabelas principais no Supabase
users                    -- Usuários do sistema
seller_profiles         -- Perfis de vendedores/designers  
products                -- Produtos com campos essenciais
categories              -- Categorias de produtos
product_images          -- Imagens dos produtos
orders                  -- Pedidos
order_items            -- Itens dos pedidos
addresses              -- Endereços dos usuários
wishlist               -- Lista de desejos
cart                   -- Carrinho de compras
product_views          -- Visualizações de produtos (analytics)
subscription_plans     -- Planos de assinatura
user_subscriptions     -- Assinaturas dos usuários
```

### 3. CAMPOS RELEVANTES DOS PRODUTOS
```sql
-- Campos essenciais para as funcionalidades (confirmados via análise)
id              -- Identificador único ✅
name            -- Nome do produto ✅
price           -- Preço ✅
sale_price      -- Preço de promoção ✅
status          -- Status (ACTIVE, DRAFT, etc.) ✅
is_featured     -- Produto em destaque ✅
published_at    -- Data de publicação (para novidades) ✅
sales_count     -- Contador de vendas (para trending) ✅
favorites_count -- Contador de favoritos (para trending) ✅
views_count     -- Contador de visualizações (para trending) ✅
category_id     -- ID da categoria ✅
designer_id     -- ID do designer/vendedor ✅
rating          -- Avaliação do produto (para trending) ❓ (verificar via MCP)
```

### 4. CAMPOS RELEVANTES DOS VENDEDORES
```sql
-- Campos essenciais para as funcionalidades (confirmados via análise)
id              -- Identificador único ✅
user_id         -- ID do usuário ✅
is_active       -- Status ativo da loja ✅
average_rating  -- Avaliação média da loja ✅
subscription_plan -- Plano de assinatura (FREE, PLUS, PRO) ❓ (verificar via MCP)
```

### 4. HOOKS E SERVIÇOS JÁ IMPLEMENTADOS
**✅ AUTENTICAÇÃO:**
- `useAuthSupabase()` - Autenticação completa
- `useProfile()` - Perfil do usuário
- `useAuthNavigation()` - Navegação com autenticação

**✅ DADOS:**
- `useOrders()` - Pedidos do usuário
- `useAddresses()` - Endereços
- `usePublicSeller()` - Dados públicos de vendedores
- `useSellerStoreOptimized()` - Loja otimizada
- `useSellerDashboard()` - Dashboard do vendedor

**✅ CARRINHO E WISHLIST:**
- `CartContext` - Contexto do carrinho (AsyncStorage)
- `WishlistContext` - Contexto da wishlist (AsyncStorage)
- Persistência local já implementada

### 5. SISTEMA DE CORES CENTRALIZADO
**🎨 PALETA COMPLETA (tailwind.config.js):**
```javascript
// Brand / Primary accent (Peach Orange)
brand: {
  400: "#FFA368", // main accent
  500: "#FF9552",
  600: "#F87B2B",
}

// Text semantics
text: {
  primary: "#171717",    // neutral-900
  secondary: "#404040",  // neutral-700
  muted: "#737373",      // neutral-500
  inverted: "#FFFFFF",
}

// Background surfaces
background: {
  DEFAULT: "#F5F4EF",    // off-white base
  surface: "#FFFFFF",
}

// Icon colors
icon: {
  primary: "#7A8450",    // matches secondary DEFAULT
  secondary: "#A3B18A",  // lighter variant
}

// Indicators / badges
indicator: {
  counter: "#E63946",    // quantity counters / notifications
}
```

### 6. ESTRUTURA ATUAL DA HOMEPAGE
**📱 COMPONENTES:**
- Header com menu hambúrguer (esquerda), logo "Modify" (centro), notificações + wishlist + carrinho (direita)
- SearchBar com filtros circulares (categorias: Feminino, Masculino, Sob Medida, Customização, Upcycling)
- Banner promocional estático (não clicável)
- Seções: "Em Alta", "Recomendados", "Melhores Designers", "Melhores Lojas"
- Tab bar fixa na parte inferior

**📦 DADOS MOCK:**
- 30 produtos distribuídos em 3 vendedores
- Sistema de scoring para "Em Alta" já implementado
- 12 vendedores com diferentes categorias

---

## 📋 PLANO DE IMPLEMENTAÇÃO

### **FASE 0: VALIDAÇÃO E PREPARAÇÃO** ⏱️ *1 dia*

#### 0.1 AUDITORIA DO BANCO SUPABASE
**Ferramenta:** Usar **MCP Supabase** para verificar estrutura
- **Conectar via MCP:** Usar ferramentas Supabase para verificar estrutura
- **Verificar tabelas existentes:** Validar se todas as tabelas necessárias existem
- **Verificar campos obrigatórios:** Confirmar se campos têm tipos corretos
- **Verificar RLS:** Confirmar se Row Level Security está configurado
- **Criar campos faltantes:** Adicionar campos necessários via SQL Editor do Supabase
- **Dados de seed:** Popular banco com dados básicos via Supabase Dashboard

**Validação via MCP:**
- Usar `mcp_supabase_list_tables` para verificar tabelas
- Usar `mcp_supabase_execute_sql` para verificar campos
- Usar `mcp_supabase_apply_migration` para criar campos faltantes

#### 0.2 CRIAR CAMPOS FALTANTES (SE NECESSÁRIO)
**Ferramenta:** Usar **SQL Editor do Supabase Dashboard**
- **Executar via MCP:** Usar `mcp_supabase_apply_migration` para criar campos
- **Verificar via MCP:** Usar `mcp_supabase_execute_sql` para validar

**Campos a verificar/criar:**
```sql
-- 1. Verificar se rating existe em products
-- 2. Verificar se subscription_plan existe em designer_profiles  
-- 3. Verificar se product_views existe
-- 4. Criar campos faltantes via migration
-- 5. Criar índices para performance
```

**Processo:**
1. **Conectar via MCP** para verificar estrutura atual
2. **Identificar campos faltantes** via queries
3. **Criar migrations** via `mcp_supabase_apply_migration`
4. **Validar criação** via `mcp_supabase_execute_sql`

### **FASE 1: PREPARAÇÃO E ESTRUTURA BASE** ⏱️ *2-3 dias*

#### 1.1 CRIAR HOOKS PARA PRODUTOS SUPABASE
**Arquivos a criar:**
```
apps/mobile/hooks/
├── use-products-supabase.ts      -- Buscar produtos do banco real
├── use-trending-products.ts      -- Produtos em alta
├── use-new-products.ts           -- Produtos novidades
├── use-recommended-products.ts   -- Produtos recomendados
└── use-notifications.ts          -- Sistema de notificações
```

**Queries Supabase necessárias:**

```sql
-- 🔥 EM ALTA: Rating (50%) + Vendas (30%) + Views (20%)
SELECT p.*, 
       ((COALESCE(pr.avg_rating, 0) * 0.5) + (COALESCE(p.sales_count, 0) * 0.3) + (COALESCE(p.views_count, 0) * 0.2)) as trending_score
FROM products p
LEFT JOIN (
  SELECT product_id, AVG(rating) as avg_rating
  FROM product_reviews 
  GROUP BY product_id
) pr ON p.id = pr.product_id
WHERE p.status = 'ACTIVE' 
  AND (pr.avg_rating IS NOT NULL OR p.sales_count IS NOT NULL OR p.views_count IS NOT NULL)
ORDER BY trending_score DESC
LIMIT 6;

-- ✨ NOVIDADES: Produtos PLUS/PRO das últimas 24h + fallback
WITH recent_products AS (
  SELECT p.*, sp.subscription_plan
  FROM products p
  JOIN seller_profiles sp ON p.seller_id = sp.id
  WHERE p.status = 'ACTIVE' 
    AND p.published_at >= NOW() - INTERVAL '24 hours'
    AND sp.subscription_plan IN ('PLUS', 'PRO')
  ORDER BY p.published_at DESC
),
fallback_products AS (
  SELECT p.*, sp.subscription_plan
  FROM products p
  JOIN seller_profiles sp ON p.seller_id = sp.id
  WHERE p.status = 'ACTIVE' 
    AND sp.subscription_plan IN ('PLUS', 'PRO')
  ORDER BY p.published_at DESC
  LIMIT 10
)
SELECT * FROM recent_products
UNION ALL
SELECT * FROM fallback_products
WHERE (SELECT COUNT(*) FROM recent_products) < 10
ORDER BY published_at DESC
LIMIT 10;

-- 💡 RECOMENDADOS: Algoritmo simples baseado em categorias compradas
WITH user_categories AS (
  -- Categorias que o usuário já comprou
  SELECT DISTINCT p.category_id
  FROM products p
  JOIN order_items oi ON p.id = oi.product_id
  JOIN orders o ON oi.order_id = o.id
  WHERE o.customer_id = $user_id
),
recommended_products AS (
  -- Produtos das categorias já compradas com boa avaliação
  SELECT p.*, (COALESCE(pr.avg_rating, 0) * 0.7 + COALESCE(p.sales_count, 0) * 0.3) as recommendation_score
  FROM products p
  LEFT JOIN (
    SELECT product_id, AVG(rating) as avg_rating
    FROM product_reviews 
    GROUP BY product_id
  ) pr ON p.id = pr.product_id
  WHERE p.status = 'ACTIVE'
    AND p.category_id IN (SELECT category_id FROM user_categories)
    AND COALESCE(pr.avg_rating, 0) >= 4.0
  ORDER BY recommendation_score DESC
  LIMIT 4
),
fallback_products AS (
  -- Fallback: produtos com melhor rating e vendas
  SELECT p.*, (COALESCE(pr.avg_rating, 0) * 0.6 + COALESCE(p.sales_count, 0) * 0.4) as fallback_score
  FROM products p
  LEFT JOIN (
    SELECT product_id, AVG(rating) as avg_rating
    FROM product_reviews 
    GROUP BY product_id
  ) pr ON p.id = pr.product_id
  WHERE p.status = 'ACTIVE'
    AND COALESCE(pr.avg_rating, 0) >= 4.5
  ORDER BY fallback_score DESC
  LIMIT 4
)
SELECT * FROM recommended_products
UNION ALL
SELECT * FROM fallback_products
WHERE (SELECT COUNT(*) FROM recommended_products) < 4
ORDER BY COALESCE(pr.avg_rating, 0) DESC, p.sales_count DESC
LIMIT 4;

-- 🏪 EXPLORAR LOJAS: Lojas PRO com prioridade
SELECT sp.*, u.first_name, u.last_name, sp.subscription_plan
FROM seller_profiles sp
JOIN users u ON sp.user_id = u.id
WHERE sp.is_active = true
ORDER BY 
  CASE WHEN sp.subscription_plan = 'PRO' THEN 0 ELSE 1 END,
  sp.average_rating DESC,
  sp.total_orders DESC
LIMIT 20;
```

#### 1.2 ATUALIZAR TIPOS DE DADOS
**Arquivo a criar:**
```
apps/mobile/types/supabase-products.ts
```

**Interface necessária:**
```typescript
export interface SupabaseProduct {
  id: string;
  name: string;
  price: number;
  sale_price?: number;
  status: 'ACTIVE' | 'DRAFT' | 'SOLD_OUT' | 'DISCONTINUED' | 'ARCHIVED';
  is_featured: boolean;
  published_at: string;
  sales_count: number;
  favorites_count: number;
  views_count: number;
  category_id: string;
  designer_id: string;
  // ... outros campos necessários
}
```

#### 1.3 CONFIGURAR MAPEAMENTO DE DADOS
- Mapear dados do Supabase para interface mock existente
- Manter compatibilidade com componentes existentes
- Implementar fallback para dados mock em caso de erro

#### 1.4 ESTRATÉGIA DE MIGRAÇÃO SIMPLES
**Arquivo a criar:** `scripts/migrate-mock-data.js`
- **Migração gradual:** Manter dados mock como fallback durante desenvolvimento
- **Validação básica:** Verificar se dados do Supabase são válidos
- **Rollback simples:** Voltar para dados mock se houver erro
- **Dados de seed:** Popular banco com dados básicos para testes

**Estratégia:**
1. **Desenvolvimento:** Usar dados mock + dados reais do Supabase
2. **Teste:** Validar com dados reais, fallback para mock se erro
3. **Produção:** Usar apenas dados reais, fallback para mock se erro
4. **Monitoramento:** Logs simples para identificar problemas

---

### **FASE 2: MODIFICAÇÕES DE LAYOUT** ⏱️ *1-2 dias*

#### 2.1 REMOVER FILTROS CIRCULARES
**Arquivo a modificar:** `apps/mobile/components/SearchBar.tsx`
- Remover seção de categorias circulares
- Manter apenas input de busca por texto
- Ajustar layout e espaçamentos
- Manter funcionalidade de navegação para filtros avançados

#### 2.2 ATUALIZAR HEADER
**Arquivo a modificar:** `apps/mobile/app/home.tsx`
- Remover menu hambúrguer (esquerda)
- Adicionar sino de notificações no lugar do menu hambúrguer
- Centralizar logo "Modify"
- Manter wishlist e carrinho no topo direito

**Componente a criar:** `apps/mobile/components/NotificationBell.tsx`

#### 2.3 TRANSFORMAR SEÇÕES "MELHORES" EM "EXPLORAR"
**Arquivo a modificar:** `apps/mobile/app/home.tsx`
- "Melhores Designers" → "Explorar Designers"
- "Melhores Lojas" → "Explorar Lojas"
- Manter funcionalidade de navegação
- Ajustar textos e estilos

---

### **FASE 3: INTEGRAÇÃO COM SUPABASE** ⏱️ *2-3 dias*

#### 3.1 IMPLEMENTAR BUSCA DE PRODUTOS REAIS
**Arquivo a modificar:** `apps/mobile/hooks/use-search.ts`
- Substituir dados mock por dados reais do Supabase
- Implementar fallback para dados mock em caso de erro
- Adicionar loading states e error handling
- Manter compatibilidade com interface existente

#### 3.2 CRIAR CATEGORIA "NOVIDADES"
**Arquivo a modificar:** `apps/mobile/app/home.tsx`
- Implementar lógica baseada em `published_at` (últimas 24h)
- Priorizar produtos de vendedores PLUS e PRO
- Fallback para produtos mais recentes se < 10 produtos das últimas 24h
- Mínimo de 10 produtos na homepage
- Configurar navegação para página de novidades (sem limite)
- Usar cores centralizadas do tailwind.config.js

#### 3.3 IMPLEMENTAR ALGORITMO DE RECOMENDAÇÃO SIMPLES
**Arquivo a criar:** `apps/mobile/hooks/use-recommendation-engine.ts`
- **Algoritmo básico:** Produtos de categorias já compradas pelo usuário
- **Critério simples:** 
  - Buscar categorias de produtos já comprados
  - Recomendar produtos dessas categorias com rating >= 4.0
  - Ordenar por rating e vendas
- **Fallback simples:** Produtos com melhor rating (>= 4.5) e vendas
- **Cache:** 30 minutos (dados mudam pouco)
- **Sem ML:** Apenas lógica simples baseada em categorias

#### 3.4 IMPLEMENTAR SISTEMA DE PLANOS PARA LOJAS
**Arquivo a criar:** `apps/mobile/hooks/use-seller-plans.ts`
- **Identificar planos:** FREE, PLUS, PRO
- **Priorização PRO:** Lojas PRO aparecem primeiro em "Explorar Lojas"
- **Filtros inteligentes:** Manter prioridade PRO mesmo com filtros aplicados
- **Cache:** Armazenar dados de planos por 30 minutos

#### 3.5 IMPLEMENTAR VALIDAÇÃO E TRATAMENTO DE ERROS
**Arquivo a criar:** `apps/mobile/utils/validation.ts`
- **Validação de dados:** Verificar campos obrigatórios antes das queries
- **Tratamento de NULL:** Implementar fallbacks para valores nulos
- **Error boundaries:** Capturar e tratar erros de componentes
- **Retry logic:** Implementar retry com backoff exponencial
- **Fallback para dados mock:** Usar dados mock em caso de falha

#### 3.6 IMPLEMENTAR SEGURANÇA BÁSICA
**Arquivo a criar:** `apps/mobile/utils/security.ts`
- **Validação de inputs:** Sanitizar dados do usuário
- **RLS (Row Level Security):** Configurar no Supabase
- **Controle de acesso:** Verificar permissões por tipo de usuário
- **Logs de auditoria:** Registrar acessos a dados sensíveis

#### 3.7 OTIMIZAR PERFORMANCE (SIMPLES)
- **Cache básico:** React Query com tempos simples (15min trending, 30min outros)
- **Paginação simples:** Limite de 20 produtos por query
- **Queries otimizadas:** Usar apenas campos necessários
- **Lazy loading básico:** Apenas para imagens de produtos
- **Debouncing:** 300ms para buscas de texto
- **Retry simples:** 2 tentativas com delay de 1s

---

### **FASE 4: CARROSSEL INSTITUCIONAL** ⏱️ *1-2 dias*

#### 4.1 CRIAR COMPONENTE CARROSSEL
**Arquivo a criar:** `apps/mobile/components/InstitutionalCarousel.tsx`
- Usar react-native-snap-carousel ou similar
- Configurar imagens institucionais da empresa
- Implementar indicadores de página
- Adicionar auto-play opcional
- Usar cores centralizadas

#### 4.2 SUBSTITUIR BANNER ESTÁTICO
**Arquivo a modificar:** `apps/mobile/app/home.tsx`
- Remover banner promocional atual
- Integrar carrossel na homepage
- Ajustar layout e responsividade
- Manter altura e espaçamentos

---

### **FASE 5: TESTES E VALIDAÇÃO (BÁSICOS)** ⏱️ *1 dia*

#### 5.1 TESTES ESSENCIAIS
**Arquivo a criar:** `apps/mobile/__tests__/`
- **Testes básicos:** Apenas para hooks críticos (trending, novidades)
- **Testes de validação:** Verificar se dados não são nulos
- **Testes de fallback:** Validar se volta para dados mock em caso de erro
- **Cobertura:** 60% (foco em funcionalidades críticas)

#### 5.2 VALIDAÇÃO MANUAL
- **Teste de navegação:** Verificar se todas as seções carregam
- **Teste de performance:** Tempo de carregamento < 3 segundos
- **Teste de responsividade:** Funciona em diferentes tamanhos de tela
- **Teste de erro:** App não quebra com dados inválidos

### **FASE 6: ASSETS PERSISTENTES** ⏱️ *2-3 dias*

#### 6.1 CRIAR COMPONENTE PERSISTENTE
**Arquivo a criar:** `apps/mobile/components/PersistentAssets.tsx`
- Posicionar no topo direito de todas as páginas
- Implementar lógica de visibilidade (apenas para usuários, não vendedores)
- Usar `CartContext` e `WishlistContext` existentes
- Adicionar animações e feedback visual

#### 6.2 IMPLEMENTAR LÓGICA DE VISIBILIDADE
- Detectar tipo de usuário (cliente vs vendedor)
- Mostrar assets apenas para clientes
- Ocultar em páginas de vendedor
- Manter funcionalidade atual

#### 6.3 INTEGRAR COM LAYOUT GLOBAL
**Arquivo a modificar:** `apps/mobile/app/_layout.tsx`
- Adicionar componente persistente
- Configurar posicionamento absoluto
- Garantir que não interfira com outros elementos

---

## 🗂️ ESTRUTURA DE ARQUIVOS

### NOVOS ARQUIVOS A CRIAR:
```
apps/mobile/hooks/
├── use-products-supabase.ts
├── use-trending-products.ts
├── use-new-products.ts
├── use-recommended-products.ts
├── use-recommendation-engine.ts
├── use-seller-plans.ts
└── use-notifications.ts

apps/mobile/components/
├── InstitutionalCarousel.tsx
├── PersistentAssets.tsx
└── NotificationBell.tsx

apps/mobile/utils/
├── validation.ts
└── security.ts

apps/mobile/types/
├── supabase-products.ts
└── recommendation-types.ts

apps/mobile/__tests__/
├── hooks/
│   ├── use-trending-products.test.ts
│   ├── use-new-products.test.ts
│   └── use-recommended-products.test.ts
├── integration/
│   ├── supabase-queries.test.ts
│   └── cache-performance.test.ts
└── e2e/
    ├── homepage-flow.test.ts
    └── categories-display.test.ts
```

### ARQUIVOS A MODIFICAR:
```
apps/mobile/app/home.tsx
apps/mobile/app/_layout.tsx
apps/mobile/components/SearchBar.tsx
apps/mobile/hooks/use-search.ts
apps/mobile/constants/search-data.ts
```

---

## 🔧 IMPLEMENTAÇÃO TÉCNICA

### 1. ESTRATÉGIA DE MIGRAÇÃO
- **BANCO ÚNICO:** Usar **UNICAMENTE o Supabase** (banco legado será descontinuado)
- **Manter dados mock** como fallback apenas para desenvolvimento
- **Implementar gradualmente** cada seção
- **Testar com dados reais** do Supabase
- **Remover dados mock** após validação completa

### 2. COMPATIBILIDADE
- **Manter interfaces existentes** para não quebrar componentes
- **Usar mapeamento de dados** do Supabase para mock
- **Implementar fallbacks** para casos de erro
- **Manter performance** com cache e otimizações

### 3. CONSIDERAÇÕES TÉCNICAS ESPECÍFICAS

#### **🔥 EM ALTA - Cálculo de Trending Score:**
- **Fórmula:** `(avg_rating × 0.5) + (sales_count × 0.3) + (views_count × 0.2)`
- **Priorização:** Rating (50%) > Vendas (30%) > Views (20%)
- **Cache:** 15 minutos (dados mudam frequentemente)
- **Fallback:** Se rating = 0, usar `(sales_count × 0.6) + (views_count × 0.4)`
- **Validação:** Usar COALESCE para tratar NULLs
- **Performance:** Indexar campos `sales_count`, `views_count` e `product_reviews.rating`

#### **💡 RECOMENDADOS - Algoritmo Personalizado:**
- **Dados necessários:** Histórico de compras, visualizações, lojas visitadas
- **Cache:** 1 hora (personalização por usuário)
- **Fallback:** Produtos com alta relevância (views + vendas)
- **Performance:** Criar tabela `product_views` se não existir

#### **✨ NOVIDADES - Priorização PLUS/PRO:**
- **Critério principal:** Últimas 24h + planos PLUS/PRO
- **Fallback:** Produtos mais recentes de PLUS/PRO
- **Mínimo:** 10 produtos garantidos
- **Performance:** Indexar `published_at` e `seller_profiles.subscription_plan`

#### **🏪 EXPLORAR LOJAS - Priorização PRO:**
- **Critério:** Lojas PRO sempre no topo
- **Filtros:** Manter prioridade PRO mesmo com filtros
- **Cache:** 30 minutos (planos mudam raramente)
- **Performance:** Indexar `seller_profiles.subscription_plan` e `seller_profiles.is_active`

### 4. CAMPOS NECESSÁRIOS NO SUPABASE

#### **Tabela `products`:**
- ✅ `id` - Identificador único
- ✅ `name` - Nome do produto
- ✅ `price` - Preço
- ✅ `sale_price` - Preço de promoção
- ✅ `status` - Status (ACTIVE, DRAFT, etc.)
- ✅ `published_at` - Data de publicação (para novidades)
- ❌ `rating` - **CALCULADO** via `product_reviews.rating` (média)
- ✅ `sales_count` - Contador de vendas (para trending)
- ✅ `favorites_count` - Contador de favoritos
- ✅ `views_count` - Contador de visualizações (para trending)
- ✅ `category_id` - ID da categoria
- ✅ `seller_id` - ID do vendedor (designer_id)
- ✅ `is_featured` - Produto em destaque

#### **Tabela `seller_profiles`:**
- ✅ `user_id` - ID do usuário vendedor
- ✅ `subscription_plan` - Plano de assinatura (FREE, PLUS, PRO) - **EXISTE SIM!**
- ✅ `is_active` - Status ativo da loja
- ✅ `average_rating` - Avaliação média da loja
- ✅ `total_orders` - Total de pedidos

#### **Tabelas para Recomendados:**
- ✅ `orders` - Pedidos do usuário
- ✅ `order_items` - Itens dos pedidos
- ✅ `product_views` - Visualizações de produtos (criar se não existir)

#### **Campos Calculados:**
- 🔄 `trending_score` - Calculado dinamicamente: `(rating × 0.5) + (sales_count × 0.3) + (views_count × 0.2)`
- 🔄 `relevance_score` - Para fallback de recomendados: `(views_count + sales_count)`

---

## ⏰ CRONOGRAMA

### **Semana 1:**
- **Dia 1:** Fase 0 - Validação e preparação do banco
- **Dias 2-3:** Fase 1 - Hooks e estrutura base
- **Dias 4-5:** Fase 2 - Modificações de layout

### **Semana 2:**
- **Dias 1-3:** Fase 3 - Integração Supabase
- **Dias 4-5:** Fase 4 - Carrossel institucional

### **Semana 3:**
- **Dia 1:** Fase 5 - Testes básicos e validação
- **Dias 2-5:** Fase 6 - Assets persistentes

### **Semana 4:**
- **Dias 1-2:** Ajustes finais e correções
- **Dias 3-5:** Deploy e monitoramento básico

---

## 🎯 PRIORIDADES DE IMPLEMENTAÇÃO

### **ALTA PRIORIDADE:**
1. Integração com Supabase (produtos reais)
2. Criação da categoria "Novidades"
3. Remoção dos filtros circulares

### **MÉDIA PRIORIDADE:**
4. Modificações de layout (header, seções)
5. Carrossel institucional

### **BAIXA PRIORIDADE:**
6. Assets persistentes (pode ser implementado posteriormente)

---

## 📊 MONITORAMENTO SIMPLES

### **MÉTRICAS BÁSICAS:**
- ⚡ **Tempo de carregamento:** < 3 segundos para homepage
- ⚡ **Error rate:** < 5% para queries do Supabase
- ⚡ **Uptime:** App não quebra com dados inválidos

### **MÉTRICAS DE NEGÓCIO:**
- 📈 **Produtos carregados:** Verificar se todas as seções mostram produtos
- 📈 **Navegação:** Usuários conseguem navegar entre seções
- 📈 **Fallback:** App funciona mesmo com dados mock

### **ALERTAS SIMPLES:**
- 🚨 **Falha de conexão** com Supabase (volta para dados mock)
- 🚨 **Tempo de resposta** > 5 segundos (mostra loading)
- 🚨 **Dados vazios** (mostra mensagem amigável)

---

## 📊 MÉTRICAS DE SUCESSO

### **Funcionalidades:**
- ✅ Produtos reais carregando do Supabase
- ✅ Categoria "Novidades" funcionando
- ✅ Filtros circulares removidos
- ✅ Header atualizado com sino de notificações
- ✅ Seções "Explorar" implementadas
- ✅ Carrossel institucional funcionando

### **Performance:**
- ⚡ Tempo de carregamento < 3s
- ⚡ App não quebra com dados inválidos
- ⚡ Fallbacks para dados mock funcionando

### **UX/UI:**
- 🎨 Cores centralizadas aplicadas
- 🎨 Layout responsivo
- 🎨 Feedback visual adequado

---

## 🔄 ATUALIZAÇÕES DO DOCUMENTO

**Versão 1.0 (2025-01-27):** Criação inicial do plano  
**Versão 2.0 (2025-01-27):** Otimização para startup - algoritmos simples, cronograma realista, monitoramento básico  
**Próximas atualizações:** Documentar progresso e ajustes conforme implementação

---

## 📝 NOTAS IMPORTANTES

1. **Manter compatibilidade** com estrutura existente
2. **Usar cores centralizadas** do tailwind.config.js
3. **Implementar fallbacks** para dados mock
4. **Testar cada fase** antes de prosseguir
5. **Documentar mudanças** conforme implementação
6. **Manter performance** como prioridade

## 🚀 CONSIDERAÇÕES PARA STARTUP

### **Simplicidade Primeiro:**
- **Sem ML complexo:** Algoritmos simples baseados em regras
- **Cache básico:** Tempos fixos, sem otimizações complexas
- **Testes essenciais:** Foco em funcionalidades críticas
- **Monitoramento simples:** Apenas métricas básicas

### **Escalabilidade Futura:**
- **Estrutura preparada:** Para adicionar ML mais tarde
- **Hooks modulares:** Fácil de estender
- **Fallbacks robustos:** App funciona mesmo com problemas
- **Dados mock:** Para desenvolvimento e testes

### **Recursos Limitados:**
- **Cronograma realista:** 4 semanas com foco no essencial
- **Prioridades claras:** Funcionalidades mais importantes primeiro
- **Rollback simples:** Voltar para versão anterior se necessário
- **Deploy gradual:** Testar em produção com poucos usuários

---

**Status:** ✅ Plano Completo e Otimizado para Startup  
**Próximo Passo:** Iniciar Fase 0 - Validação e Preparação do Banco
