# 📋 PLANO DE IMPLEMENTAÇÃO - HOMEPAGE MODIFY

**Data de Criação:** 2025-01-27  
**Versão:** 5.0  
**Status:** ✅ Pronto para Implementação  
**Contexto:** Startup - Soluções Simples e Práticas  
**Última Atualização:** 2025-01-27 - Foco Específico na Homepage  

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

## 🔍 ANÁLISE CRÍTICA ESPECÍFICA DA HOMEPAGE

### ❌ LACUNAS ESPECÍFICAS IDENTIFICADAS:

#### 1. LACUNAS DE SEGURANÇA DA HOMEPAGE:
- **Falta de validação de dados mock:** `useSearch` usa dados mock sem validação
- **Ausência de tratamento de erro na busca:** `setTimeout` sem try/catch
- **Sem validação de tipos nos dados mock:** Dados podem ser inválidos
- **Falta de sanitização de inputs de busca:** Texto de busca não sanitizado

#### 2. LACUNAS DE PERFORMANCE DA HOMEPAGE:
- **Falta de debouncing na busca:** Busca executa a cada mudança de filtro
- **Ausência de lazy loading nas imagens:** Todas as imagens carregam imediatamente
- **Falta de memoização de cálculos:** `trendingProducts` recalcula a cada render
- **Sem otimização de re-renders:** Componentes re-renderizam desnecessariamente

#### 3. LACUNAS DE FUNCIONALIDADE DA HOMEPAGE:
- **Ausência de estados de loading específicos:** Apenas `isSearching` genérico
- **Falta de pull-to-refresh:** Usuário não pode atualizar dados facilmente
- **Ausência de error boundaries específicos:** Erro em uma seção quebra toda a homepage
- **Sem validação de props nos componentes:** Componentes sem validação de entrada

#### 4. LACUNAS DE ORGANIZAÇÃO DA HOMEPAGE:
- **Falta de componentes específicos:** Homepage muito grande (358 linhas)
- **Ausência de tipos específicos:** Uso de tipos genéricos
- **Sem estrutura de pastas organizada:** Tudo em um arquivo
- **Falta de documentação específica:** Sem documentação dos componentes da homepage

### ✅ OTIMIZAÇÕES NECESSÁRIAS PARA HOMEPAGE:

#### 1. OTIMIZAÇÕES DE SEGURANÇA DA HOMEPAGE:
- **Implementar validação de dados mock:** Validar dados antes de usar
- **Adicionar tratamento de erro na busca:** Try/catch em todas as operações
- **Implementar sanitização de inputs:** Sanitizar texto de busca
- **Adicionar validação de tipos:** Validar tipos dos dados mock

#### 2. OTIMIZAÇÕES DE PERFORMANCE DA HOMEPAGE:
- **Implementar debouncing na busca:** 300ms de delay
- **Adicionar lazy loading para imagens:** Carregar apenas quando visível
- **Otimizar memoização:** Usar useMemo e useCallback adequadamente
- **Implementar otimização de re-renders:** Evitar re-renders desnecessários

#### 3. OTIMIZAÇÕES DE FUNCIONALIDADE DA HOMEPAGE:
- **Implementar estados de loading específicos:** Loading por seção
- **Adicionar pull-to-refresh:** Atualizar dados facilmente
- **Implementar error boundaries por seção:** Isolar erros
- **Adicionar validação de props:** Validar entrada dos componentes

#### 4. OTIMIZAÇÕES DE ORGANIZAÇÃO DA HOMEPAGE:
- **Quebrar em componentes menores:** Homepage em seções
- **Criar tipos específicos:** Tipos para homepage
- **Implementar estrutura de pastas:** Organizar componentes
- **Adicionar documentação específica:** Documentar componentes da homepage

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
seller_id       -- ID do vendedor (designer_id) ✅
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

**✅ HOOKS EXISTENTES (VERIFICADOS):**
- `useSubscriptionPlans()` - Planos de assinatura ✅
- `useSellerProducts()` - Produtos de vendedores ✅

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

## 📋 PLANO DE IMPLEMENTAÇÃO OTIMIZADO

### **FASE 0: VALIDAÇÃO E PREPARAÇÃO DA HOMEPAGE** ⏱️ *1 dia*

#### 0.1 AUDITORIA ESPECÍFICA DA HOMEPAGE
**Ferramenta:** Análise do código atual da homepage
- **Analisar `apps/mobile/app/home.tsx`:** Verificar estrutura atual (358 linhas)
- **Analisar `apps/mobile/hooks/use-search.ts`:** Verificar lógica de busca
- **Verificar dados mock:** Validar `productsBySeller` e `sellers`
- **Identificar lacunas específicas:** Segurança, performance, funcionalidade
- **Documentar problemas encontrados:** Criar lista de correções necessárias

**Validação específica:**
- Verificar validação de dados mock
- Verificar tratamento de erro na busca
- Verificar debouncing na busca
- Verificar lazy loading de imagens

#### 0.2 CORREÇÕES CRÍTICAS DA HOMEPAGE
**Ferramenta:** **Código da homepage**
- **Implementar validação de dados mock:** Validar dados antes de usar
- **Adicionar tratamento de erro na busca:** Try/catch em todas as operações
- **Implementar sanitização de inputs:** Sanitizar texto de busca
- **Adicionar validação de tipos:** Validar tipos dos dados mock

**Processo:**
1. **Criar função de validação** para dados mock
2. **Adicionar try/catch** na função de busca
3. **Implementar sanitização** de inputs de busca
4. **Criar validação de tipos** para dados mock

#### 0.3 OTIMIZAÇÕES DE PERFORMANCE DA HOMEPAGE
**Ferramenta:** **Hooks e componentes da homepage**
- **Implementar debouncing na busca:** 300ms de delay
- **Adicionar lazy loading para imagens:** Carregar apenas quando visível
- **Otimizar memoização:** Usar useMemo e useCallback adequadamente
- **Implementar otimização de re-renders:** Evitar re-renders desnecessários

#### 0.4 ESTRUTURA DE COMPONENTES DA HOMEPAGE
**Ferramenta:** **Refatoração da homepage**
- **Quebrar em componentes menores:** Homepage em seções
- **Criar tipos específicos:** Tipos para homepage
- **Implementar estrutura de pastas:** Organizar componentes
- **Adicionar documentação específica:** Documentar componentes da homepage

### **FASE 1: ESTRUTURA BASE DA HOMEPAGE** ⏱️ *2-3 dias*

#### 1.1 CRIAÇÃO DE HOOKS ESPECÍFICOS DA HOMEPAGE
**Arquivos a criar:**
```
apps/mobile/hooks/
├── use-homepage-search.ts        -- Busca otimizada para homepage
├── use-trending-products.ts      -- Produtos em alta com validação
├── use-new-products.ts           -- Produtos novidades com cache
├── use-recommended-products.ts   -- Produtos recomendados
├── use-homepage-loading.ts       -- Estados de loading específicos
└── use-homepage-error.ts         -- Tratamento de erro específico
```

**HOOKS JÁ EXISTENTES (NÃO PRECISAM CRIAR):**
- ✅ `useSearch()` - Busca atual (será otimizada)
- ✅ `useCart()` - Carrinho de compras
- ✅ `useWishlist()` - Lista de desejos

#### 1.2 IMPLEMENTAÇÃO DE COMPONENTES ESPECÍFICOS DA HOMEPAGE
**Arquivos a criar:**
```
apps/mobile/components/Homepage/
├── TrendingSection.tsx           -- Seção "Em Alta"
├── RecommendedSection.tsx        -- Seção "Recomendados"
├── NewSection.tsx                -- Seção "Novidades"
├── ExploreSection.tsx            -- Seção "Explorar"
├── HomepageHeader.tsx            -- Header da homepage
├── LazyImage.tsx                 -- Imagem com lazy loading
└── SectionErrorBoundary.tsx      -- Error boundary por seção
```

#### 1.3 IMPLEMENTAÇÃO DE TIPOS ESPECÍFICOS DA HOMEPAGE
**Arquivo a criar:** `apps/mobile/types/homepage.ts`
```typescript
export interface HomepageProduct extends Product {
  trendingScore?: number;
  isNew?: boolean;
  isRecommended?: boolean;
}

export interface HomepageState {
  trending: HomepageProduct[];
  recommended: HomepageProduct[];
  new: HomepageProduct[];
  loading: {
    trending: boolean;
    recommended: boolean;
    new: boolean;
  };
  error: {
    trending: string | null;
    recommended: string | null;
    new: string | null;
  };
}
```

#### 1.4 IMPLEMENTAÇÃO DE UTILITÁRIOS DA HOMEPAGE
**Arquivos a criar:**
```
apps/mobile/utils/homepage/
├── validation.ts                 -- Validação de dados mock
├── sanitization.ts               -- Sanitização de inputs
├── debounce.ts                   -- Debouncing para busca
└── memoization.ts                -- Otimizações de memoização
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
  seller_id: string;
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

### **FASE 2: LAYOUT E COMPONENTES DA HOMEPAGE** ⏱️ *2-3 dias*

#### 2.1 REFATORAÇÃO DA HOMEPAGE PRINCIPAL
**Arquivo a modificar:** `apps/mobile/app/home.tsx`
- **Quebrar em componentes menores:** Dividir em seções específicas
- **Implementar lazy loading:** Para imagens de produtos
- **Adicionar pull-to-refresh:** Atualizar dados facilmente
- **Implementar error boundaries:** Por seção da homepage
- **Otimizar re-renders:** Evitar re-renders desnecessários

#### 2.2 IMPLEMENTAÇÃO DE COMPONENTES ESPECÍFICOS
**Arquivos a criar:**
```
apps/mobile/components/Homepage/
├── TrendingSection.tsx           -- Seção "Em Alta" com lazy loading
├── RecommendedSection.tsx        -- Seção "Recomendados" com cache
├── NewSection.tsx                -- Seção "Novidades" com validação
├── ExploreSection.tsx            -- Seção "Explorar" com paginação
├── HomepageHeader.tsx            -- Header com sino de notificações
├── LazyImage.tsx                 -- Imagem com lazy loading
└── SectionErrorBoundary.tsx      -- Error boundary por seção
```

#### 2.3 IMPLEMENTAÇÃO DE CARROSSEL INSTITUCIONAL
**Arquivo a criar:** `apps/mobile/components/InstitutionalCarousel.tsx`
- Usar react-native-snap-carousel ou similar
- Implementar lazy loading para imagens
- Configurar imagens institucionais da empresa
- Implementar indicadores de página
- Adicionar auto-play opcional
- Usar cores centralizadas
- Implementar error boundaries específicos

#### 2.4 IMPLEMENTAÇÃO DE SISTEMA DE NOTIFICAÇÕES
**Arquivo a criar:** `apps/mobile/components/NotificationBell.tsx`
- Implementar contador de notificações
- Adicionar animações e feedback visual
- Implementar pull-to-refresh
- Adicionar validação de permissões
- Implementar cache local para notificações

#### 2.5 IMPLEMENTAÇÃO DE ASSETS PERSISTENTES
**Arquivo a criar:** `apps/mobile/components/PersistentAssets.tsx`
- Posicionar no topo direito de todas as páginas
- Implementar lógica de visibilidade (apenas para usuários, não vendedores)
- Usar `CartContext` e `WishlistContext` existentes
- Adicionar animações e feedback visual
- Implementar error boundaries específicos

#### 2.6 MODIFICAÇÕES DE LAYOUT ESPECÍFICAS
**Arquivo a modificar:** `apps/mobile/components/SearchBar.tsx`
- Remover seção de categorias circulares
- Manter apenas input de busca por texto
- Implementar debouncing (300ms) para buscas
- Adicionar validação de inputs
- Manter funcionalidade de navegação para filtros avançados
- Implementar loading states específicos

---

### **FASE 3: INTEGRAÇÃO SUPABASE DA HOMEPAGE** ⏱️ *2-3 dias*

#### 3.1 INTEGRAÇÃO COM DADOS REAIS DA HOMEPAGE
**Arquivo a modificar:** `apps/mobile/hooks/use-homepage-search.ts`
- Substituir dados mock por dados reais do Supabase
- Implementar fallback para dados mock em caso de erro
- Adicionar loading states específicos por seção
- Manter compatibilidade com interface existente
- Implementar debouncing (300ms) para buscas
- Adicionar validação de inputs
- Implementar sanitização de dados

#### 3.2 IMPLEMENTAÇÃO DE HOOKS ESPECÍFICOS DA HOMEPAGE
**Arquivos a criar:**
```
apps/mobile/hooks/
├── use-trending-products.ts      -- Produtos em alta com validação
├── use-new-products.ts           -- Produtos novidades com cache
├── use-recommended-products.ts   -- Produtos recomendados
├── use-homepage-loading.ts       -- Estados de loading específicos
└── use-homepage-error.ts         -- Tratamento de erro específico
```

#### 3.3 IMPLEMENTAÇÃO DE SISTEMA DE CACHE DA HOMEPAGE
**Arquivo a criar:** `apps/mobile/hooks/use-homepage-cache.ts`
- **Cache local:** AsyncStorage para produtos da homepage
- **Sincronização:** Sincronizar com Supabase quando online
- **Fallback:** Usar cache local quando offline
- **Expiração:** Cache expira em 15min para trending, 30min para outros
- **Limpeza:** Limpar cache antigo automaticamente

#### 3.4 IMPLEMENTAÇÃO DE VALIDAÇÃO E SANITIZAÇÃO
**Arquivos a criar:**
```
apps/mobile/utils/homepage/
├── validation.ts                 -- Validação de dados mock
├── sanitization.ts               -- Sanitização de inputs
├── debounce.ts                   -- Debouncing para busca
└── memoization.ts                -- Otimizações de memoização
```

#### 3.5 IMPLEMENTAÇÃO DE FALLBACKS ROBUSTOS DA HOMEPAGE
**Arquivo a criar:** `apps/mobile/utils/homepage-fallback.ts`
- **Fallback para dados mock:** Usar dados mock em caso de falha
- **Fallback para cache:** Usar cache local quando offline
- **Fallback para erro:** Mostrar mensagens amigáveis por seção
- **Retry logic:** Implementar retry com backoff exponencial
- **Logs:** Registrar falhas para análise

#### 3.6 OTIMIZAÇÃO DE PERFORMANCE DA HOMEPAGE
- **Cache inteligente:** React Query com tempos otimizados
- **Lazy loading:** Para imagens e listas
- **Debouncing:** 300ms para buscas de texto
- **Retry inteligente:** 2 tentativas com backoff exponencial
- **Memoização:** Otimizar cálculos de trending score
- **Re-renders:** Evitar re-renders desnecessários

---

### **FASE 4: TESTES E VALIDAÇÃO DA HOMEPAGE** ⏱️ *1-2 dias*

#### 4.1 TESTES ESPECÍFICOS DA HOMEPAGE
**Arquivo a criar:** `apps/mobile/__tests__/homepage/`
- **Testes unitários:** Para hooks específicos da homepage
- **Testes de componentes:** Para seções da homepage
- **Testes de validação:** Verificar se dados mock são válidos
- **Testes de fallback:** Validar se volta para dados mock em caso de erro
- **Testes de performance:** Validar debouncing e lazy loading
- **Cobertura:** 70% (foco em funcionalidades críticas da homepage)

#### 4.2 TESTES DE PERFORMANCE DA HOMEPAGE
- **Teste de carregamento:** Tempo de carregamento < 2 segundos
- **Teste de lazy loading:** Imagens carregam apenas quando visíveis
- **Teste de debouncing:** Busca não executa a cada tecla
- **Teste de cache:** Cache funciona offline
- **Teste de re-renders:** Componentes não re-renderizam desnecessariamente

#### 4.3 VALIDAÇÃO MANUAL DA HOMEPAGE
- **Teste de seções:** Verificar se todas as seções carregam
- **Teste de busca:** Busca funciona com debouncing
- **Teste de erro:** Seções não quebram com dados inválidos
- **Teste de offline:** Homepage funciona sem conexão
- **Teste de responsividade:** Funciona em diferentes tamanhos de tela

#### 4.4 IMPLEMENTAÇÃO DE MONITORAMENTO DA HOMEPAGE
**Arquivo a criar:** `apps/mobile/utils/homepage-monitoring.ts`
- **Métricas de performance:** Tempo de carregamento da homepage
- **Métricas de erro:** Error rate por seção
- **Métricas de negócio:** Produtos visualizados por seção
- **Alertas:** Configurar alertas para problemas críticos
- **Logs:** Implementar logging estruturado da homepage

---

## 🗂️ ESTRUTURA DE ARQUIVOS ESPECÍFICA DA HOMEPAGE

### NOVOS ARQUIVOS A CRIAR:
```
apps/mobile/hooks/
├── use-homepage-search.ts        -- Busca otimizada para homepage
├── use-trending-products.ts      -- Produtos em alta com validação
├── use-new-products.ts           -- Produtos novidades com cache
├── use-recommended-products.ts   -- Produtos recomendados
├── use-homepage-loading.ts       -- Estados de loading específicos
├── use-homepage-error.ts         -- Tratamento de erro específico
└── use-homepage-cache.ts         -- Sistema de cache da homepage

apps/mobile/components/Homepage/
├── TrendingSection.tsx           -- Seção "Em Alta" com lazy loading
├── RecommendedSection.tsx        -- Seção "Recomendados" com cache
├── NewSection.tsx                -- Seção "Novidades" com validação
├── ExploreSection.tsx            -- Seção "Explorar" com paginação
├── HomepageHeader.tsx            -- Header com sino de notificações
├── LazyImage.tsx                 -- Imagem com lazy loading
└── SectionErrorBoundary.tsx      -- Error boundary por seção

apps/mobile/components/
├── InstitutionalCarousel.tsx     -- Carrossel com lazy loading
├── PersistentAssets.tsx          -- Assets persistentes
├── NotificationBell.tsx          -- Sistema de notificações
└── LoadingStates.tsx             -- Estados de loading específicos

apps/mobile/utils/homepage/
├── validation.ts                 -- Validação de dados mock
├── sanitization.ts               -- Sanitização de inputs
├── debounce.ts                   -- Debouncing para busca
├── memoization.ts                -- Otimizações de memoização
├── homepage-fallback.ts          -- Sistema de fallbacks da homepage
└── homepage-monitoring.ts        -- Monitoramento da homepage

apps/mobile/types/
├── homepage.ts                   -- Tipos específicos da homepage
└── supabase-products.ts          -- Tipos para produtos Supabase

apps/mobile/__tests__/homepage/
├── hooks/
│   ├── use-homepage-search.test.ts
│   ├── use-trending-products.test.ts
│   ├── use-new-products.test.ts
│   └── use-recommended-products.test.ts
├── components/
│   ├── TrendingSection.test.tsx
│   ├── RecommendedSection.test.tsx
│   ├── NewSection.test.tsx
│   └── ExploreSection.test.tsx
└── integration/
    ├── homepage-performance.test.ts
    └── homepage-fallback.test.ts
```

### ARQUIVOS A MODIFICAR:
```
apps/mobile/app/home.tsx          -- Refatorar em componentes menores
apps/mobile/components/SearchBar.tsx -- Remover filtros circulares
apps/mobile/hooks/use-search.ts   -- Otimizar com debouncing
```

### HOOKS JÁ EXISTENTES (NÃO MODIFICAR):
```
apps/mobile/hooks/
├── useSearch()                   -- ✅ JÁ EXISTE (será otimizada)
├── useCart()                     -- ✅ JÁ EXISTE
├── useWishlist()                 -- ✅ JÁ EXISTE
├── useAuthNavigation()           -- ✅ JÁ EXISTE
└── useSubscriptionPlans()        -- ✅ JÁ EXISTE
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

## ⏰ CRONOGRAMA ATUALIZADO DA HOMEPAGE

### **Semana 1:**
- **Dia 1:** Fase 0 - Validação e preparação da homepage
- **Dias 2-3:** Fase 1 - Estrutura base da homepage
- **Dias 4-5:** Fase 2 - Layout e componentes da homepage

### **Semana 2:**
- **Dias 1-2:** Fase 2 - Continuação dos componentes da homepage
- **Dias 3-5:** Fase 3 - Integração Supabase da homepage

### **Semana 3:**
- **Dias 1-2:** Fase 3 - Continuação da integração da homepage
- **Dias 3-4:** Fase 4 - Testes e validação da homepage
- **Dia 5:** Ajustes finais e otimizações

### **Semana 4:**
- **Dias 1-2:** Deploy e monitoramento da homepage
- **Dias 3-5:** Implementação de funcionalidades adicionais (se necessário)

---

## 🎯 PRIORIDADES DE IMPLEMENTAÇÃO DA HOMEPAGE

### **ALTA PRIORIDADE:**
1. **Validação de dados mock** (crítico para estabilidade)
2. **Tratamento de erro na busca** (crítico para UX)
3. **Debouncing na busca** (alta prioridade para performance)
4. **Lazy loading para imagens** (alta prioridade para performance)

### **MÉDIA PRIORIDADE:**
5. **Estados de loading específicos** (melhora UX)
6. **Error boundaries por seção** (melhora estabilidade)
7. **Refatoração em componentes menores** (melhora manutenção)
8. **Integração com Supabase** (dados reais)

### **BAIXA PRIORIDADE:**
9. **Pull-to-refresh** (funcionalidade adicional)
10. **Assets persistentes** (pode ser implementado posteriormente)
11. **Sistema de notificações** (funcionalidade adicional)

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

## 📊 MÉTRICAS DE SUCESSO DA HOMEPAGE

### **Funcionalidades da Homepage:**
- ✅ Validação de dados mock funcionando
- ✅ Tratamento de erro na busca implementado
- ✅ Debouncing na busca funcionando (300ms)
- ✅ Lazy loading para imagens implementado
- ✅ Estados de loading específicos por seção
- ✅ Error boundaries por seção capturando erros
- ✅ Refatoração em componentes menores concluída
- ✅ Integração com Supabase funcionando
- ✅ Categoria "Novidades" implementada
- ✅ Filtros circulares removidos
- ✅ Header atualizado com sino de notificações
- ✅ Seções "Explorar" implementadas
- ✅ Carrossel institucional funcionando

### **Performance da Homepage:**
- ⚡ Tempo de carregamento < 2s
- ⚡ Lazy loading funcionando para imagens
- ⚡ Debouncing funcionando na busca
- ⚡ Memoização otimizada
- ⚡ Re-renders otimizados
- ⚡ Cache da homepage funcionando
- ⚡ Fallbacks para dados mock funcionando

### **Segurança da Homepage:**
- 🔒 Validação de dados mock ativa
- 🔒 Sanitização de inputs funcionando
- 🔒 Tratamento de erro robusto
- 🔒 Validação de tipos implementada
- 🔒 Logs de erro funcionando

### **UX/UI da Homepage:**
- 🎨 Cores centralizadas aplicadas
- 🎨 Layout responsivo
- 🎨 Feedback visual adequado
- 🎨 Loading states específicos por seção
- 🎨 Error handling amigável por seção
- 🎨 Pull-to-refresh funcionando
- 🎨 Componentes menores e reutilizáveis

---

## 🔄 ATUALIZAÇÕES DO DOCUMENTO

**Versão 1.0 (2025-01-27):** Criação inicial do plano  
**Versão 2.0 (2025-01-27):** Otimização para startup - algoritmos simples, cronograma realista, monitoramento básico  
**Versão 3.0 (2025-01-27):** Verificação de hooks existentes - apenas 2 hooks novos necessários  
**Versão 4.0 (2025-01-27):** Análise crítica completa - melhorias de segurança, performance e funcionalidade  
**Versão 5.0 (2025-01-27):** Foco específico na homepage - lacunas identificadas e correções direcionadas  
**Próximas atualizações:** Documentar progresso e ajustes conforme implementação

---

## 📝 NOTAS IMPORTANTES

1. **Manter compatibilidade** com estrutura existente
2. **Usar cores centralizadas** do tailwind.config.js
3. **Implementar fallbacks** para dados mock
4. **Testar cada fase** antes de prosseguir
5. **Documentar mudanças** conforme implementação
6. **Manter performance** como prioridade
7. **Implementar segurança** desde o início
8. **Configurar monitoramento** para produção

## 🚀 CONSIDERAÇÕES PARA STARTUP

### **Simplicidade Primeiro:**
- **Algoritmos simples:** Baseados em regras, sem ML complexo
- **Cache inteligente:** Tempos otimizados para performance
- **Testes abrangentes:** Foco em funcionalidades críticas
- **Monitoramento completo:** Métricas de performance e segurança

### **Escalabilidade Futura:**
- **Estrutura preparada:** Para adicionar ML mais tarde
- **Hooks modulares:** Fácil de estender
- **Fallbacks robustos:** App funciona mesmo com problemas
- **Dados mock:** Para desenvolvimento e testes
- **Sistema de cache:** Para performance offline

### **Recursos Limitados:**
- **Cronograma realista:** 4 semanas com foco no essencial
- **Prioridades claras:** Funcionalidades mais importantes primeiro
- **Rollback simples:** Voltar para versão anterior se necessário
- **Deploy gradual:** Testar em produção com poucos usuários
- **Monitoramento ativo:** Para identificar problemas rapidamente

---

**Status:** ✅ Plano Completo e Atualizado - Versão 5.0  
**Próximo Passo:** Iniciar Fase 0 - Auditoria específica da homepage e correções críticas