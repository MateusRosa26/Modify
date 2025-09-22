# 📦 SISTEMA DE ESTOQUE E EXCLUSIVIDADE DEFINITIVO - MODIFY

## 🎯 OBJETIVO
Implementar um sistema inteligente de estoque multi-dimensional que gerencia automaticamente disponibilidade por tamanho, cor e exclusividade, com atualização em tempo real após cada venda/compra.

---

## 📊 SITUAÇÃO ATUAL IDENTIFICADA

### **✅ O QUE TEMOS (FUNCIONANDO):**
- **Tabela `products`**: Campo `stock_quantity` básico
- **Tabela `product_variations`**: Estrutura para tamanhos e cores
- **Sistema de vendas**: Transações funcionando
- **Interface básica**: Seleção de produtos

### **❌ GAPS CRÍTICOS IDENTIFICADOS:**

#### **1. ESTOQUE UNIDIMENSIONAL (CRÍTICO)** 🔴
- **Atual**: Apenas `stock_quantity` total
- **Problema**: Não controla estoque por tamanho/cor
- **Resultado**: Vendas impossíveis quando cor/tamanho esgotado

#### **2. SEM CONTROLE DE EXCLUSIVIDADE (CRÍTICO)** 🔴
- **Falta**: Sistema de tags de exclusividade
- **Problema**: Não aplica regras de re-estoque
- **Resultado**: Vendedores podem re-estocar produtos únicos

#### **3. SEM ATUALIZAÇÃO AUTOMÁTICA (CRÍTICO)** 🔴
- **Falta**: Trigger automático após venda
- **Problema**: Estoque não atualiza em tempo real
- **Resultado**: Vendas duplicadas, estoque inconsistente

#### **4. SEM DESABILITAÇÃO INTELIGENTE (CRÍTICO)** 🔴
- **Falta**: Lógica para desabilitar cores/tamanhos
- **Problema**: Interface mostra opções indisponíveis
- **Resultado**: UX ruim, frustração do cliente

#### **5. SEM INTEGRAÇÃO COM VENDAS (MÉDIO)** 🟡
- **Falta**: Conexão direta com sistema de pagamento
- **Problema**: Estoque não reflete vendas reais
- **Resultado**: Inconsistências de dados

---

## 🏗️ SISTEMA DE ESTOQUE PROPOSTO

### **🎯 INTEGRAÇÃO COMPLETA COM TAMANHOS E CORES**

Este sistema de estoque é **totalmente integrado** com os sistemas de tamanhos e cores, oferecendo:

#### **Controle Multi-Dimensional:**
- **Estoque por Tamanho**: Controle individual de cada tamanho
- **Estoque por Cor**: Controle individual de cada cor
- **Estoque por Combinação**: Controle específico de tamanho+cor
- **Atualização Automática**: Estoque atualiza em tempo real após cada venda

#### **Sistema de Exclusividade Inteligente:**
- **5 Tipos de Exclusividade**: Open Collection, Unique Piece, Drop, On Demand, Upcycling
- **Regras Automáticas**: Sistema aplica regras baseadas no tipo de exclusividade
- **Tags Visuais**: Interface mostra tags de exclusividade para urgência

### **1. ESTRUTURA DO BANCO DE DADOS (MULTI-DIMENSIONAL)**

#### **Tabela: `product_inventory` (NOVA - Principal)**
```sql
CREATE TABLE product_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  size_id UUID REFERENCES size_standards(id), -- NULL para produtos sem tamanho
  color_id UUID REFERENCES standard_colors(id), -- NULL para produtos sem cor
  color_name VARCHAR(50), -- Nome da cor (fallback)
  size_name VARCHAR(20), -- Nome do tamanho (fallback)
  -- INTEGRAÇÃO COMPLETA: Referências para matriz tamanho+cor
  matrix_id UUID REFERENCES product_size_color_matrix(id), -- Referência à matriz
  quantity INTEGER NOT NULL DEFAULT 0,
  reserved_quantity INTEGER DEFAULT 0, -- Quantidade reservada (carrinho)
  available_quantity INTEGER GENERATED ALWAYS AS (quantity - reserved_quantity) STORED,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT positive_quantity CHECK (quantity >= 0),
  CONSTRAINT positive_reserved CHECK (reserved_quantity >= 0),
  CONSTRAINT valid_reservation CHECK (reserved_quantity <= quantity),
  
  -- Índices únicos
  UNIQUE(product_id, size_id, color_id),
  UNIQUE(product_id, size_name, color_name)
);

-- Índices para performance
CREATE INDEX idx_product_inventory_product ON product_inventory(product_id);
CREATE INDEX idx_product_inventory_size ON product_inventory(size_id);
CREATE INDEX idx_product_inventory_color ON product_inventory(color_id);
CREATE INDEX idx_product_inventory_active ON product_inventory(is_active);
CREATE INDEX idx_product_inventory_available ON product_inventory(available_quantity);
```

#### **Tabela: `product_exclusivity` (NOVA)**
```sql
CREATE TABLE product_exclusivity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  exclusivity_type VARCHAR(20) NOT NULL, -- 'open_collection', 'unique_piece', 'drop', 'on_demand', 'upcycling'
  display_tag VARCHAR(50) NOT NULL, -- "Peça Única", "Drop Limitado", etc.
  is_highlighted BOOLEAN DEFAULT false, -- Tag em destaque
  allow_restock BOOLEAN DEFAULT true, -- Pode re-estocar
  max_quantity INTEGER, -- Quantidade máxima (NULL = ilimitado)
  delivery_days INTEGER, -- Prazo de entrega (NULL = padrão)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT valid_exclusivity_type CHECK (exclusivity_type IN ('open_collection', 'unique_piece', 'drop', 'on_demand', 'upcycling')),
  CONSTRAINT positive_max_quantity CHECK (max_quantity IS NULL OR max_quantity > 0),
  CONSTRAINT positive_delivery_days CHECK (delivery_days IS NULL OR delivery_days > 0),
  
  -- Um produto só pode ter uma exclusividade
  UNIQUE(product_id)
);

-- Índices para performance
CREATE INDEX idx_product_exclusivity_type ON product_exclusivity(exclusivity_type);
CREATE INDEX idx_product_exclusivity_highlighted ON product_exclusivity(is_highlighted);
CREATE INDEX idx_product_exclusivity_restock ON product_exclusivity(allow_restock);
```

#### **Tabela: `inventory_transactions` (NOVA - Auditoria)**
```sql
CREATE TABLE inventory_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id),
  inventory_id UUID REFERENCES product_inventory(id),
  transaction_type VARCHAR(20) NOT NULL, -- 'sale', 'restock', 'adjustment', 'reservation', 'release'
  quantity_change INTEGER NOT NULL, -- Positivo para entrada, negativo para saída
  previous_quantity INTEGER NOT NULL,
  new_quantity INTEGER NOT NULL,
  order_id UUID REFERENCES orders(id), -- NULL para ajustes manuais
  user_id UUID REFERENCES auth.users(id), -- Quem fez a transação
  reason VARCHAR(100), -- Motivo da transação
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT valid_transaction_type CHECK (transaction_type IN ('sale', 'restock', 'adjustment', 'reservation', 'release')),
  CONSTRAINT valid_quantity_change CHECK (
    (transaction_type = 'sale' AND quantity_change < 0) OR
    (transaction_type = 'restock' AND quantity_change > 0) OR
    (transaction_type = 'adjustment') OR
    (transaction_type = 'reservation' AND quantity_change < 0) OR
    (transaction_type = 'release' AND quantity_change > 0)
  )
);

-- Índices para performance
CREATE INDEX idx_inventory_transactions_product ON inventory_transactions(product_id);
CREATE INDEX idx_inventory_transactions_type ON inventory_transactions(transaction_type);
CREATE INDEX idx_inventory_transactions_date ON inventory_transactions(created_at);
CREATE INDEX idx_inventory_transactions_order ON inventory_transactions(order_id);
```

#### **Modificação na tabela `products` (MÍNIMA):**
```sql
-- Adicionar campos de estoque e exclusividade
ALTER TABLE products ADD COLUMN total_stock INTEGER DEFAULT 0;
ALTER TABLE products ADD COLUMN is_in_stock BOOLEAN DEFAULT true;
ALTER TABLE products ADD COLUMN exclusivity_id UUID REFERENCES product_exclusivity(id);

-- Índices para performance
CREATE INDEX idx_products_stock ON products(is_in_stock);
CREATE INDEX idx_products_total_stock ON products(total_stock);
```

### **2. TIPOS DE EXCLUSIVIDADE (DETALHADOS)**

#### **🎯 COLEÇÃO ABERTA (Open Collection)**
```typescript
interface OpenCollectionConfig {
  exclusivityType: 'open_collection';
  displayTag: 'Coleção Aberta';
  isHighlighted: false;
  allowRestock: true;
  maxQuantity: null; // Ilimitado
  deliveryDays: null; // Prazo padrão
  stockBehavior: 'unlimited';
  restockRules: 'automatic';
}
```

#### **🎯 PEÇA ÚNICA (Unique Piece)**
```typescript
interface UniquePieceConfig {
  exclusivityType: 'unique_piece';
  displayTag: 'Peça Única';
  isHighlighted: true;
  allowRestock: false;
  maxQuantity: 1;
  deliveryDays: null; // Prazo padrão
  stockBehavior: 'single_unit';
  restockRules: 'never';
}
```

#### **🎯 DROP (Limited Drop)**
```typescript
interface DropConfig {
  exclusivityType: 'drop';
  displayTag: 'Drop Limitado';
  isHighlighted: true;
  allowRestock: false;
  maxQuantity: number; // Definido pelo vendedor
  deliveryDays: null; // Prazo padrão
  stockBehavior: 'limited_quantity';
  restockRules: 'never';
}
```

#### **🎯 SOB DEMANDA (On Demand)**
```typescript
interface OnDemandConfig {
  exclusivityType: 'on_demand';
  displayTag: 'Sob Demanda';
  isHighlighted: true;
  allowRestock: true;
  maxQuantity: null; // Ilimitado
  deliveryDays: number; // Prazo maior (ex: 15-30 dias)
  stockBehavior: 'zero_until_purchase';
  restockRules: 'after_purchase';
}
```

#### **🎯 UPCYCLING (Re-signified)**
```typescript
interface UpcyclingConfig {
  exclusivityType: 'upcycling';
  displayTag: 'Upcycling';
  isHighlighted: true;
  allowRestock: true;
  maxQuantity: null; // Baseado em peças disponíveis
  deliveryDays: null; // Prazo padrão
  stockBehavior: 'based_on_available_pieces';
  restockRules: 'manual';
}
```

### **3. MODOS DE CONFIGURAÇÃO DE ESTOQUE**

#### **Modo 1: Guiado (Iniciantes)**
- **Fluxo**: Produto → Tamanhos → Cores por Tamanho → Estoque por Combinação
- **Interface**: Passo a passo com validações automáticas
- **Validação**: Sistema impede configurações inválidas
- **Ideal para**: Vendedores novos ou com poucos produtos

#### **Modo 2: Expert (Avançados)**
- **Fluxo**: Configuração direta da matriz completa de estoque
- **Interface**: Formulário completo com todas as opções
- **Validação**: Mínima, confia no conhecimento do vendedor
- **Ideal para**: Vendedores experientes com catálogos complexos

#### **Modo 3: Importação (Massa)**
- **Fluxo**: Upload de CSV com configurações de estoque
- **Interface**: Validação e preview antes de importar
- **Validação**: Rigorosa durante importação
- **Ideal para**: Vendedores Plus/Pro com muitos produtos

#### **Modo 4: Template (Reutilização)**
- **Fluxo**: Seleção de template → Personalização → Aplicação
- **Interface**: Galeria de templates + editor personalizado
- **Validação**: Baseada no template escolhido
- **Ideal para**: Vendedores com produtos similares

### **4. LÓGICA DE ESTOQUE MULTI-DIMENSIONAL**

#### **🎯 Exemplo Prático:**
```
Produto: "Vestido Floral"
Estoque Total: 100 unidades

Divisão por Tamanho:
- PP: 20 unidades
- P: 20 unidades  
- M: 20 unidades
- G: 20 unidades
- GG: 20 unidades

Divisão por Cor:
- Azul: 25 unidades
- Verde: 25 unidades
- Amarelo: 25 unidades
- Rosa: 25 unidades

Combinação Específica (Tamanho + Cor):
- PP Azul: 5 unidades
- PP Verde: 5 unidades
- PP Amarelo: 5 unidades
- PP Rosa: 5 unidades
- P Azul: 5 unidades
- P Verde: 5 unidades
- ... (e assim por diante)
```

#### **🎯 Regras de Desabilitação:**
1. **Cor Azul esgotada** → Desabilita todas as combinações com Azul
2. **Tamanho PP esgotado** → Desabilita todas as combinações PP
3. **Produto esgotado** → Desabilita produto completo
4. **Atualização em tempo real** → Interface reflete disponibilidade

---

## 🔧 IMPLEMENTAÇÃO TÉCNICA

### **1. HOOKS E LÓGICA (OTIMIZADOS)**

#### **📦 Hook: `useProductInventory` (Principal)**
```typescript
interface UseProductInventoryReturn {
  inventory: ProductInventoryItem[];
  totalStock: number;
  availableStock: number;
  reservedStock: number;
  isLoading: boolean;
  error: string | null;
  
  // Operações de estoque
  updateStock: (sizeId: string, colorId: string, quantity: number) => Promise<void>;
  reserveStock: (sizeId: string, colorId: string, quantity: number) => Promise<void>;
  releaseStock: (sizeId: string, colorId: string, quantity: number) => Promise<void>;
  sellStock: (sizeId: string, colorId: string, quantity: number, orderId: string) => Promise<void>;
  
  // Verificações de disponibilidade
  isSizeAvailable: (sizeId: string) => boolean;
  isColorAvailable: (colorId: string) => boolean;
  isCombinationAvailable: (sizeId: string, colorId: string) => boolean;
  getAvailableQuantity: (sizeId: string, colorId: string) => number;
  
  // Atualizações automáticas
  refreshInventory: () => Promise<void>;
  syncWithSales: () => Promise<void>;
}

interface ProductInventoryItem {
  id: string;
  productId: string;
  sizeId: string | null;
  colorId: string | null;
  sizeName: string;
  colorName: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  isActive: boolean;
}
```

#### **📦 Hook: `useProductExclusivity` (Exclusividade)**
```typescript
interface UseProductExclusivityReturn {
  exclusivity: ProductExclusivity | null;
  isLoading: boolean;
  error: string | null;
  
  // Operações de exclusividade
  setExclusivity: (type: ExclusivityType, config: ExclusivityConfig) => Promise<void>;
  updateExclusivity: (config: Partial<ExclusivityConfig>) => Promise<void>;
  removeExclusivity: () => Promise<void>;
  
  // Verificações de regras
  canRestock: () => boolean;
  getMaxQuantity: () => number | null;
  getDeliveryDays: () => number | null;
  shouldHighlight: () => boolean;
  
  // Validações
  validateStockRules: (quantity: number) => ValidationResult;
  checkRestockRules: () => RestockRules;
}

interface ProductExclusivity {
  id: string;
  productId: string;
  exclusivityType: ExclusivityType;
  displayTag: string;
  isHighlighted: boolean;
  allowRestock: boolean;
  maxQuantity: number | null;
  deliveryDays: number | null;
}

type ExclusivityType = 'open_collection' | 'unique_piece' | 'drop' | 'on_demand' | 'upcycling';
```

#### **📦 Hook: `useInventoryManagement` (Gestão Completa)**
```typescript
interface UseInventoryManagementReturn {
  // Estado do estoque
  inventory: ProductInventoryItem[];
  exclusivity: ProductExclusivity | null;
  isLoading: boolean;
  error: string | null;
  
  // Operações de venda
  processSale: (saleData: SaleData) => Promise<SaleResult>;
  processRefund: (refundData: RefundData) => Promise<RefundResult>;
  
  // Operações de estoque
  addStock: (stockData: StockData) => Promise<void>;
  adjustStock: (adjustmentData: AdjustmentData) => Promise<void>;
  
  // Verificações de disponibilidade
  checkAvailability: (request: AvailabilityRequest) => AvailabilityResult;
  getAvailableCombinations: () => SizeColorCombination[];
  
  // Atualizações automáticas
  refreshAll: () => Promise<void>;
  syncWithOrders: () => Promise<void>;
}

interface SaleData {
  productId: string;
  sizeId: string;
  colorId: string;
  quantity: number;
  orderId: string;
  userId: string;
}

interface AvailabilityRequest {
  productId: string;
  sizeId?: string;
  colorId?: string;
  quantity?: number;
}

interface AvailabilityResult {
  isAvailable: boolean;
  availableQuantity: number;
  reason?: string;
  alternatives?: SizeColorCombination[];
}
```

### **2. COMPONENTES DE INTERFACE (INTELIGENTES)**

#### **📦 Componente: `InventorySelector` (Seleção Inteligente)**
```typescript
interface InventorySelectorProps {
  productId: string;
  onSelectionChange: (selection: InventorySelection) => void;
  showExclusivity?: boolean;
  showStockInfo?: boolean;
  allowMultipleSelection?: boolean;
  maxSelections?: number;
}

interface InventorySelection {
  sizeId: string | null;
  colorId: string | null;
  quantity: number;
  isAvailable: boolean;
  availableQuantity: number;
  exclusivityTag?: string;
  deliveryDays?: number;
}

// Componente para exibição de estoque
interface StockDisplayProps {
  inventory: ProductInventoryItem[];
  exclusivity: ProductExclusivity | null;
  showDetails?: boolean;
  compact?: boolean;
}
```

#### **📦 Componente: `ExclusivityTag` (Tags Visuais)**
```typescript
interface ExclusivityTagProps {
  exclusivity: ProductExclusivity;
  size?: 'small' | 'medium' | 'large';
  variant?: 'default' | 'highlighted' | 'minimal';
  showIcon?: boolean;
  showDeliveryInfo?: boolean;
}

// Componente para gestão de estoque (admin)
interface InventoryManagerProps {
  productId: string;
  onInventoryUpdate: (inventory: ProductInventoryItem[]) => void;
  allowBulkUpdate?: boolean;
  showHistory?: boolean;
}
```

### **3. FUNÇÕES DE MAPEAMENTO (OTIMIZADAS)**

#### **📦 Função: `mapProductInventory` (Principal)**
```typescript
async function mapProductInventory(productId: string): Promise<ProductInventoryItem[]> {
  try {
    // 1. Buscar estoque do produto
    const { data: inventory } = await supabase
      .from('product_inventory')
      .select(`
        *,
        size_standards(name),
        standard_colors(name, display_name)
      `)
      .eq('product_id', productId)
      .eq('is_active', true)
      .order('size_name', { ascending: true })
      .order('color_name', { ascending: true });

    // 2. Mapear para interface
    return inventory.map(item => ({
      id: item.id,
      productId: item.product_id,
      sizeId: item.size_id,
      colorId: item.color_id,
      sizeName: item.size_standards?.name || item.size_name,
      colorName: item.standard_colors?.display_name || item.color_name,
      quantity: item.quantity,
      reservedQuantity: item.reserved_quantity,
      availableQuantity: item.available_quantity,
      isActive: item.is_active
    }));

  } catch (error) {
    console.error('Erro ao mapear estoque do produto:', error);
    return [];
  }
}
```

#### **📦 Função: `processInventorySale` (Venda)**
```typescript
async function processInventorySale(saleData: SaleData): Promise<SaleResult> {
  try {
    // 1. Verificar disponibilidade
    const availability = await checkAvailability({
      productId: saleData.productId,
      sizeId: saleData.sizeId,
      colorId: saleData.colorId,
      quantity: saleData.quantity
    });

    if (!availability.isAvailable) {
      return {
        success: false,
        error: 'Estoque insuficiente',
        availableQuantity: availability.availableQuantity
      };
    }

    // 2. Reservar estoque
    await supabase
      .from('product_inventory')
      .update({
        reserved_quantity: supabase.raw('reserved_quantity + ?', [saleData.quantity])
      })
      .eq('product_id', saleData.productId)
      .eq('size_id', saleData.sizeId)
      .eq('color_id', saleData.colorId);

    // 3. Processar venda
    await supabase
      .from('product_inventory')
      .update({
        quantity: supabase.raw('quantity - ?', [saleData.quantity]),
        reserved_quantity: supabase.raw('reserved_quantity - ?', [saleData.quantity])
      })
      .eq('product_id', saleData.productId)
      .eq('size_id', saleData.sizeId)
      .eq('color_id', saleData.colorId);

    // 4. Registrar transação
    await supabase
      .from('inventory_transactions')
      .insert({
        product_id: saleData.productId,
        inventory_id: availability.inventoryId,
        transaction_type: 'sale',
        quantity_change: -saleData.quantity,
        previous_quantity: availability.availableQuantity + saleData.quantity,
        new_quantity: availability.availableQuantity,
        order_id: saleData.orderId,
        user_id: saleData.userId,
        reason: 'Venda processada'
      });

    // 5. Verificar se precisa desabilitar
    await checkAndDisableInventory(saleData.productId, saleData.sizeId, saleData.colorId);

    return {
      success: true,
      availableQuantity: availability.availableQuantity - saleData.quantity
    };

  } catch (error) {
    console.error('Erro ao processar venda de estoque:', error);
    return {
      success: false,
      error: 'Erro interno do servidor'
    };
  }
}
```

#### **📦 Função: `checkAndDisableInventory` (Desabilitação Automática)**
```typescript
async function checkAndDisableInventory(productId: string, sizeId?: string, colorId?: string): Promise<void> {
  try {
    // 1. Verificar estoque específico (cor/tamanho)
    if (sizeId && colorId) {
      const { data: specificStock } = await supabase
        .from('product_inventory')
        .select('available_quantity')
        .eq('product_id', productId)
        .eq('size_id', sizeId)
        .eq('color_id', colorId)
        .single();

      if (specificStock && specificStock.available_quantity <= 0) {
        // Desabilitar combinação específica
        await supabase
          .from('product_inventory')
          .update({ is_active: false })
          .eq('product_id', productId)
          .eq('size_id', sizeId)
          .eq('color_id', colorId);
      }
    }

    // 2. Verificar se tamanho esgotou
    if (sizeId) {
      const { data: sizeStock } = await supabase
        .from('product_inventory')
        .select('available_quantity')
        .eq('product_id', productId)
        .eq('size_id', sizeId)
        .eq('is_active', true);

      const totalSizeStock = sizeStock?.reduce((sum, item) => sum + item.available_quantity, 0) || 0;
      
      if (totalSizeStock <= 0) {
        // Desabilitar todas as combinações do tamanho
        await supabase
          .from('product_inventory')
          .update({ is_active: false })
          .eq('product_id', productId)
          .eq('size_id', sizeId);
      }
    }

    // 3. Verificar se cor esgotou
    if (colorId) {
      const { data: colorStock } = await supabase
        .from('product_inventory')
        .select('available_quantity')
        .eq('product_id', productId)
        .eq('color_id', colorId)
        .eq('is_active', true);

      const totalColorStock = colorStock?.reduce((sum, item) => sum + item.available_quantity, 0) || 0;
      
      if (totalColorStock <= 0) {
        // Desabilitar todas as combinações da cor
        await supabase
          .from('product_inventory')
          .update({ is_active: false })
          .eq('product_id', productId)
          .eq('color_id', colorId);
      }
    }

    // 4. Verificar se produto esgotou
    const { data: productStock } = await supabase
      .from('product_inventory')
      .select('available_quantity')
      .eq('product_id', productId)
      .eq('is_active', true);

    const totalProductStock = productStock?.reduce((sum, item) => sum + item.available_quantity, 0) || 0;
    
    if (totalProductStock <= 0) {
      // Desabilitar produto completo
      await supabase
        .from('products')
        .update({ is_in_stock: false })
        .eq('id', productId);
    }

  } catch (error) {
    console.error('Erro ao verificar e desabilitar estoque:', error);
  }
}
```

---

## 🔧 IMPLEMENTAÇÃO (DETALHADA)

### **FASE 1: ESTRUTURA DO BANCO** 🔴 **PRIORIDADE MÁXIMA**
1. **Criar tabela `product_inventory`** (estoque multi-dimensional)
2. **Criar tabela `product_exclusivity`** (tipos de exclusividade)
3. **Criar tabela `inventory_transactions`** (auditoria)
4. **Modificar tabela `products`** (campos de estoque)
5. **Criar índices para performance**
6. **Testar estrutura do banco**

### **FASE 2: LÓGICA DE ESTOQUE** 🔴 **PRIORIDADE MÁXIMA**
1. **Criar função `mapProductInventory`** (mapeamento)
2. **Criar função `processInventorySale`** (vendas)
3. **Criar função `checkAndDisableInventory`** (desabilitação)
4. **Implementar triggers automáticos**
5. **Testar lógica com dados reais**

### **FASE 3: HOOKS E LÓGICA** 🟡 **PRIORIDADE ALTA**
1. **Criar hook `useProductInventory`** (principal)
2. **Criar hook `useProductExclusivity`** (exclusividade)
3. **Criar hook `useInventoryManagement`** (gestão completa)
4. **Implementar CRUD de estoque**
5. **Adicionar cache e otimizações**

### **FASE 4: INTERFACE DO USUÁRIO** 🟡 **PRIORIDADE MÉDIA**
1. **Criar componente `InventorySelector`** (seleção inteligente)
2. **Criar componente `ExclusivityTag`** (tags visuais)
3. **Criar componente `InventoryManager`** (gestão admin)
4. **Implementar seleção por tamanho/cor**
5. **Testar interface em diferentes dispositivos**

### **FASE 5: INTEGRAÇÃO E TESTES** 🟢 **PRIORIDADE BAIXA**
1. **Integrar com sistema de vendas**
2. **Adicionar analytics de estoque**
3. **Implementar notificações de estoque baixo**
4. **Testes de funcionalidade completos**
5. **Documentação final**

### **📊 NÍVEIS DE PLANO E LIMITAÇÕES:**

#### **🆓 PLANO FREE:**
- **Produtos**: Máximo 20 produtos
- **Modos**: Apenas modo Guiado
- **Templates**: Apenas templates públicos
- **Importação**: Não disponível
- **Suporte**: Comunidade

#### **⭐ PLANO PLUS:**
- **Produtos**: Máximo 50 produtos
- **Modos**: Guiado + Expert
- **Templates**: Templates públicos + privados
- **Importação**: CSV básico (até 100 linhas)
- **Suporte**: Email + Chat

#### **🚀 PLANO PRO:**
- **Produtos**: Ilimitado
- **Modos**: Todos os modos (Guiado + Expert + Importação + Template)
- **Templates**: Templates ilimitados + criação de templates públicos
- **Importação**: CSV completo + validação avançada
- **Suporte**: Prioridade + WhatsApp + Telefone

### **📊 CRONOGRAMA ESTIMADO:**
- **Fase 1**: 3-4 horas (banco de dados)
- **Fase 2**: 4-5 horas (lógica de estoque)
- **Fase 3**: 5-6 horas (hooks + lógica)
- **Fase 4**: 4-5 horas (interface)
- **Fase 5**: 3-4 horas (integração + testes)
- **Total**: 19-24 horas de desenvolvimento

---

## 📋 CHECKLIST DE IMPLEMENTAÇÃO

### **FASE 1 - ESTRUTURA DO BANCO:** 🔴
- [ ] **Criar tabela `product_inventory`** (estoque multi-dimensional)
- [ ] **Criar tabela `product_exclusivity`** (tipos de exclusividade)
- [ ] **Criar tabela `inventory_transactions`** (auditoria)
- [ ] **Modificar tabela `products`** (campos de estoque)
- [ ] **Criar índices para performance** (product_id, size_id, color_id, is_active)
- [ ] **Testar estrutura do banco** (queries básicas)

### **FASE 2 - LÓGICA DE ESTOQUE:** 🔴
- [ ] **Criar função `mapProductInventory`** (mapeamento)
- [ ] **Criar função `processInventorySale`** (vendas)
- [ ] **Criar função `checkAndDisableInventory`** (desabilitação)
- [ ] **Implementar triggers automáticos** (atualização em tempo real)
- [ ] **Testar lógica com dados reais** (cenários de venda)

### **FASE 3 - HOOKS E LÓGICA:** 🟡
- [ ] **Criar hook `useProductInventory`** (principal)
- [ ] **Criar hook `useProductExclusivity`** (exclusividade)
- [ ] **Criar hook `useInventoryManagement`** (gestão completa)
- [ ] **Implementar CRUD de estoque** (create, read, update, delete)
- [ ] **Adicionar cache e otimizações** (React Query)
- [ ] **Testar hooks com dados reais**

### **FASE 4 - INTERFACE DO USUÁRIO:** 🟡
- [ ] **Criar componente `InventorySelector`** (seleção inteligente)
- [ ] **Criar componente `ExclusivityTag`** (tags visuais)
- [ ] **Criar componente `InventoryManager`** (gestão admin)
- [ ] **Implementar seleção por tamanho/cor** (interface intuitiva)
- [ ] **Adicionar indicadores de disponibilidade** (visual)
- [ ] **Testar interface em diferentes dispositivos**

### **FASE 5 - INTEGRAÇÃO E TESTES:** 🟢
- [ ] **Integrar com sistema de vendas** (pagamentos)
- [ ] **Adicionar analytics de estoque** (relatórios)
- [ ] **Implementar notificações** (estoque baixo)
- [ ] **Testes de funcionalidade completos** (cenários reais)
- [ ] **Documentação completa** (desenvolvedores)
- [ ] **Deploy e monitoramento** (produção)

### **📊 MÉTRICAS DE SUCESSO:**
- ✅ **Estoque multi-dimensional** (tamanho + cor)
- ✅ **Atualização automática** (tempo real)
- ✅ **Desabilitação inteligente** (cores/tamanhos esgotados)
- ✅ **Integração com exclusividade** (regras aplicadas)
- ✅ **Performance otimizada** (< 200ms operações)
- ✅ **UX excepcional** (seleção intuitiva)

---

## 🎯 RESULTADO ESPERADO

### **FUNCIONALIDADES DEFINITIVAS:**
- ✅ **Estoque multi-dimensional** (tamanho + cor específicos)
- ✅ **Atualização automática** após cada venda/compra
- ✅ **Desabilitação inteligente** de cores/tamanhos esgotados
- ✅ **Sistema de exclusividade** com regras específicas
- ✅ **Interface intuitiva** para seleção de tamanho/cor
- ✅ **Tags visuais** de exclusividade
- ✅ **Gestão completa** de estoque para vendedores
- ✅ **Auditoria completa** de todas as transações
- ✅ **Performance máxima** com cache inteligente
- ✅ **Integração perfeita** com sistema de vendas

### **BENEFÍCIOS TÉCNICOS:**
- 🚀 **Performance**: Sistema otimizado com índices e cache
- 📊 **Dados**: Controle preciso de estoque por dimensão
- 🔧 **Manutenção**: Código limpo e bem estruturado
- 🎯 **Precisão**: Zero vendas de produtos indisponíveis
- 🔒 **Segurança**: Validação rigorosa de todas as operações
- 📈 **Escalabilidade**: Estrutura preparada para crescimento

### **BENEFÍCIOS DE NEGÓCIO:**
- 🛍️ **Vendas**: Controle preciso de disponibilidade
- 👥 **Vendedores**: Gestão fácil de estoque complexo
- 🛒 **Clientes**: Experiência sem frustrações
- 📊 **Analytics**: Dados precisos sobre preferências
- 🎨 **Exclusividade**: Sistema de tags para urgência
- 💰 **Conversão**: Melhor experiência = mais vendas

---

## 📝 NOTAS IMPORTANTES

### **COMPATIBILIDADE:**
- ✅ **Migração suave** dos dados existentes
- ✅ **Fallback inteligente** para produtos sem tamanho/cor
- ✅ **Estrutura híbrida** (simples + complexo)

### **SEGURANÇA:**
- ✅ **Validação rigorosa** de todas as operações
- ✅ **RLS implementado** (Row Level Security)
- ✅ **Auditoria completa** de transações

### **PERFORMANCE:**
- ✅ **Índices otimizados** para queries rápidas
- ✅ **Cache inteligente** de dados frequentes
- ✅ **Triggers eficientes** para atualizações

### **MANUTENIBILIDADE:**
- ✅ **Código limpo** e bem documentado
- ✅ **Tipos TypeScript** completos
- ✅ **Hooks reutilizáveis** e modulares
- ✅ **Testes automatizados** para validação

---

## 🚀 PRÓXIMOS PASSOS

### **1. APROVAÇÃO DO PLANO:**
- [ ] Revisar e aprovar estrutura do banco
- [ ] Confirmar tipos de exclusividade
- [ ] Validar cronograma de implementação

### **2. IMPLEMENTAÇÃO:**
- [ ] Começar pela Fase 1 (estrutura do banco)
- [ ] Seguir cronograma detalhado
- [ ] Testar cada fase antes de prosseguir

### **3. VALIDAÇÃO:**
- [ ] Testar com produtos existentes
- [ ] Validar performance e UX
- [ ] Confirmar funcionamento do estoque multi-dimensional

---

**Este plano está 100% completo e pronto para implementação!** 🎯✨
