# 📋 PLANO DE CORREÇÃO DO SISTEMA DE SELLER_TAGS

## 🎯 **OBJETIVO**
Corrigir o sistema de tags para separar corretamente:
- **Tags de LOJAS** (seller_tags) - Para categorização e filtros de lojas
- **Tags de PRODUTOS** (product_tags) - Para características específicas de produtos

---

## 🔍 **ANÁLISE ATUAL**

### ❌ **PROBLEMA IDENTIFICADO**
- Tabela `seller_tags` contém **40+ tags de produtos** (upcycling, artesanal, etc.)
- Tags estão sendo usadas incorretamente para produtos via `product_tag_relations`
- Sistema de tags de lojas não está funcionando corretamente
- Faltam as **20 categorias de lojas** solicitadas

### ✅ **ESTRUTURA ATUAL FUNCIONANDO**
- `seller_profile_tags` (0 registros) - Tabela correta para tags de lojas
- `useSellerTags` - Hook já implementado para gerenciar tags de lojas
- Interface de configuração já preparada

---

## 🏷️ **TAGS DEFINIDAS**

### **TAGS DE LOJAS (seller_tags) - 20 CATEGORIAS**
```typescript
const SELLER_TAGS = [
  { value: 'casual', label: 'Casual', category: 'estilo' },
  { value: 'streetwear', label: 'Streetwear', category: 'estilo' },
  { value: 'alfaiataria', label: 'Alfaiataria', category: 'estilo' },
  { value: 'praia', label: 'Praia', category: 'estilo' },
  { value: 'minimalista', label: 'Minimalista', category: 'estilo' },
  { value: 'surf-skate', label: 'Surf/Skate', category: 'estilo' },
  { value: 'esportivo', label: 'Esportivo', category: 'estilo' },
  { value: 'festa', label: 'Festa', category: 'estilo' },
  { value: 'vintage', label: 'Vintage', category: 'estilo' },
  { value: 'fantasia', label: 'Fantasia', category: 'estilo' },
  { value: 'acessorios', label: 'Acessórios', category: 'estilo' },
  { value: 'homewear', label: 'Homewear', category: 'estilo' },
  { value: 'intima', label: 'Íntima', category: 'estilo' },
  { value: 'sustentavel', label: 'Sustentável', category: 'estilo' },
  { value: 'calcados', label: 'Calçados', category: 'estilo' },
  { value: 'luxo', label: 'Luxo', category: 'estilo' },
  { value: 'infantil', label: 'Infantil', category: 'estilo' },
  { value: 'criativo', label: 'Criativo', category: 'estilo' },
  { value: 'moda-pet', label: 'Moda Pet', category: 'estilo' }
];
```

### **TAGS DE PRODUTOS - ESTRUTURA HIERÁRQUICA COMPLETA**

#### **CATEGORIAS PRINCIPAIS (14 categorias)**
```typescript
const PRODUCT_CATEGORIES = [
  { value: 'camisetas-tops', label: 'Camisetas e Tops', gender: 'ambos' },
  { value: 'blusas-camisas', label: 'Blusas e Camisas', gender: 'ambos' },
  { value: 'casacos-jaquetas', label: 'Casacos e Jaquetas', gender: 'ambos' },
  { value: 'calcas', label: 'Calças', gender: 'ambos' },
  { value: 'shorts-bermudas', label: 'Shorts e Bermudas', gender: 'ambos' },
  { value: 'calcados', label: 'Calçados', gender: 'ambos' },
  { value: 'vestidos', label: 'Vestidos', gender: 'feminino' },
  { value: 'saias', label: 'Saias', gender: 'feminino' },
  { value: 'macacoes', label: 'Macacões', gender: 'ambos' },
  { value: 'praia', label: 'Praia', gender: 'ambos' },
  { value: 'bolsas-acessorios', label: 'Bolsas e Acessórios', gender: 'ambos' },
  { value: 'intima-homewear', label: 'Íntima e Homewear', gender: 'ambos' },
  { value: 'infantil', label: 'Infantil', gender: 'ambos' },
  { value: 'moda-pet', label: 'Moda Pet', gender: 'ambos' }
];
```

#### **SUBCATEGORIAS COM GÊNERO**

##### **Camisetas e Tops**
```typescript
{
  category: 'camisetas-e-tops',
  subcategories: [
    { value: 'camiseta', label: 'Camiseta', gender: 'ambos' },
    { value: 'manga-longa', label: 'Manga Longa', gender: 'ambos' },
    { value: 'regata', label: 'Regata', gender: 'ambos' },
    { value: 'polo', label: 'Polo', gender: 'ambos' },
    { value: 'top', label: 'Top', gender: 'feminino' },
    { value: 'cropped', label: 'Cropped', gender: 'feminino' },
    { value: 'body', label: 'Body', gender: 'feminino' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Blusas e Camisas**
```typescript
{
  category: 'blusas-e-camisas',
  subcategories: [
    { value: 'camisa-social', label: 'Camisa Social', gender: 'ambos' },
    { value: 'camisa-casual', label: 'Camisa Casual', gender: 'ambos' },
    { value: 'camisa-time', label: 'Camisa de Time', gender: 'ambos' },
    { value: 'blusa', label: 'Blusa', gender: 'feminino' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Casacos e Jaquetas**
```typescript
{
  category: 'casacos-e-jaquetas',
  subcategories: [
    { value: 'moletom', label: 'Moletom', gender: 'ambos' },
    { value: 'jaqueta', label: 'Jaqueta', gender: 'ambos' },
    { value: 'jaqueta-bomber', label: 'Jaqueta Bomber', gender: 'ambos' },
    { value: 'jaqueta-puffer', label: 'Jaqueta Puffer', gender: 'ambos' },
    { value: 'paleto-blazer', label: 'Paleto e Blazer', gender: 'ambos' },
    { value: 'colete', label: 'Colete', gender: 'ambos' },
    { value: 'sueter', label: 'Suéter', gender: 'ambos' },
    { value: 'casacos-tecnicos', label: 'Casacos Técnicos', gender: 'ambos' },
    { value: 'fleece', label: 'Fleece', gender: 'ambos' },
    { value: 'segunda-pele', label: 'Segunda Pele', gender: 'ambos' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Calças**
```typescript
{
  category: 'calcas',
  subcategories: [
    { value: 'jeans', label: 'Jeans', gender: 'ambos' },
    { value: 'sarja', label: 'Sarja', gender: 'ambos' },
    { value: 'social', label: 'Social', gender: 'ambos' },
    { value: 'jogger', label: 'Jogger', gender: 'ambos' },
    { value: 'moletom', label: 'Moletom', gender: 'ambos' },
    { value: 'cargo', label: 'Cargo', gender: 'ambos' },
    { value: 'legging', label: 'Legging', gender: 'feminino' },
    { value: 'pantalona', label: 'Pantalona', gender: 'feminino' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Shorts e Bermudas**
```typescript
{
  category: 'shorts-e-bermudas',
  subcategories: [
    { value: 'jeans', label: 'Jeans', gender: 'ambos' },
    { value: 'sarja', label: 'Sarja', gender: 'ambos' },
    { value: 'moletom', label: 'Moletom', gender: 'ambos' },
    { value: 'esportivo', label: 'Esportivo', gender: 'ambos' },
    { value: 'praia', label: 'Praia', gender: 'ambos' },
    { value: 'cargo', label: 'Cargo', gender: 'ambos' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Calçados**
```typescript
{
  category: 'calcados',
  subcategories: [
    { value: 'tenis', label: 'Tênis', gender: 'ambos' },
    { value: 'sapato-social', label: 'Sapato Social', gender: 'masculino' },
    { value: 'sapatenis', label: 'Sapatênis', gender: 'masculino' },
    { value: 'mocassim', label: 'Mocassim', gender: 'ambos' },
    { value: 'scarpin', label: 'Scarpin', gender: 'feminino' },
    { value: 'sandalia-salto', label: 'Sandália Salto', gender: 'feminino' },
    { value: 'sandalia-rasteira', label: 'Sandália Rasteira', gender: 'feminino' },
    { value: 'bota', label: 'Bota', gender: 'ambos' },
    { value: 'chinelo', label: 'Chinelo', gender: 'ambos' },
    { value: 'papete', label: 'Papete', gender: 'ambos' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Saias**
```typescript
{
  category: 'saias',
  subcategories: [
    { value: 'saia-curta', label: 'Saia Curta', gender: 'feminino' },
    { value: 'saia-midi', label: 'Saia Midi', gender: 'feminino' },
    { value: 'saia-longa', label: 'Saia Longa', gender: 'feminino' },
    { value: 'saia-lapis', label: 'Saia Lápis', gender: 'feminino' },
    { value: 'saia-plissada', label: 'Saia Plissada', gender: 'feminino' },
    { value: 'saia-jeans', label: 'Saia Jeans', gender: 'feminino' },
    { value: 'outro', label: 'Outro', gender: 'feminino' }
  ]
}
```

##### **Vestidos**
```typescript
{
  category: 'vestidos',
  subcategories: [
    { value: 'vestido-curto', label: 'Vestido Curto', gender: 'feminino' },
    { value: 'vestido-midi', label: 'Vestido Midi', gender: 'feminino' },
    { value: 'vestido-longo', label: 'Vestido Longo', gender: 'feminino' },
    { value: 'vestido-transpassado', label: 'Vestido Transpassado', gender: 'feminino' },
    { value: 'vestido-festa', label: 'Vestido Festa', gender: 'feminino' },
    { value: 'outro', label: 'Outro', gender: 'feminino' }
  ]
}
```

##### **Macacões**
```typescript
{
  category: 'macacoes',
  subcategories: [
    { value: 'macacao', label: 'Macacão', gender: 'feminino' },
    { value: 'macaquinho', label: 'Macaquinho', gender: 'feminino' },
    { value: 'jardineira', label: 'Jardineira', gender: 'ambos' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Praia**
```typescript
{
  category: 'praia',
  subcategories: [
    { value: 'biquini-conjunto', label: 'Biquíni (conjunto)', gender: 'feminino' },
    { value: 'maio', label: 'Maiô', gender: 'feminino' },
    { value: 'sunga', label: 'Sunga', gender: 'masculino' },
    { value: 'saida-praia', label: 'Saída de Praia', gender: 'feminino' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Bolsas e Acessórios**
```typescript
{
  category: 'bolsas-e-acessorios',
  subcategories: [
    { value: 'bolsa', label: 'Bolsa', gender: 'feminino' },
    { value: 'mochila', label: 'Mochila', gender: 'ambos' },
    { value: 'carteira', label: 'Carteira', gender: 'ambos' },
    { value: 'relogio', label: 'Relógio', gender: 'ambos' },
    { value: 'cinto', label: 'Cinto', gender: 'ambos' },
    { value: 'bone', label: 'Boné', gender: 'ambos' },
    { value: 'chapeu-gorro', label: 'Chapeu e Gorro', gender: 'ambos' },
    { value: 'cachecol', label: 'Cachecol', gender: 'ambos' },
    { value: 'luva', label: 'Luva', gender: 'ambos' },
    { value: 'oculos', label: 'Óculos', gender: 'ambos' },
    { value: 'joias', label: 'Joias', gender: 'ambos' },
    { value: 'bijuterias', label: 'Bijuterias', gender: 'ambos' },
    { value: 'gravata', label: 'Gravata', gender: 'masculino' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Íntima e Homewear**
```typescript
{
  category: 'intima-e-homewear',
  subcategories: [
    { value: 'sutia', label: 'Sutiã', gender: 'feminino' },
    { value: 'cueca', label: 'Cueca', gender: 'masculino' },
    { value: 'body-intimo', label: 'Body Íntimo', gender: 'feminino' },
    { value: 'pijama', label: 'Pijama', gender: 'ambos' },
    { value: 'camisola', label: 'Camisola', gender: 'feminino' },
    { value: 'robe', label: 'Robe', gender: 'ambos' },
    { value: 'meia-calca', label: 'Meia Calça', gender: 'feminino' },
    { value: 'pantufa', label: 'Pantufa', gender: 'ambos' },
    { value: 'meias', label: 'Meias', gender: 'ambos' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Infantil**
```typescript
{
  category: 'infantil',
  subcategories: [
    { value: 'body-bebe', label: 'Body Bebê', gender: 'ambos' },
    { value: 'conjunto', label: 'Conjunto', gender: 'ambos' },
    { value: 'camiseta', label: 'Camiseta', gender: 'ambos' },
    { value: 'vestido', label: 'Vestido', gender: 'ambos' },
    { value: 'moletom', label: 'Moletom', gender: 'ambos' },
    { value: 'calcado', label: 'Calçado', gender: 'ambos' },
    { value: 'acessorios', label: 'Acessórios', gender: 'ambos' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

##### **Moda Pet**
```typescript
{
  category: 'moda-pet',
  subcategories: [
    { value: 'roupa', label: 'Roupa', gender: 'ambos' },
    { value: 'fantasia', label: 'Fantasia', gender: 'ambos' },
    { value: 'capa-chuva', label: 'Capa de Chuva', gender: 'ambos' },
    { value: 'bandana-laco', label: 'Bandana e Laço', gender: 'ambos' },
    { value: 'acessorios-pet', label: 'Acessórios Pet', gender: 'ambos' },
    { value: 'botinha', label: 'Botinha', gender: 'ambos' },
    { value: 'outro', label: 'Outro', gender: 'ambos' }
  ]
}
```

#### **LÓGICA DE FILTROS POR GÊNERO**
```typescript
// Função para filtrar subcategorias por gênero do produto
const getSubcategoriesByGender = (category: string, productGender: 'masculino' | 'feminino' | 'unisex') => {
  const categoryData = PRODUCT_SUBCATEGORIES.find(c => c.category === category);
  if (!categoryData) return [];
  
  if (productGender === 'unisex') {
    // Unisex: mostra TODAS as subcategorias
    return categoryData.subcategories;
  }
  
  // Masculino/Feminino: mostra apenas subcategorias compatíveis
  return categoryData.subcategories.filter(sub => 
    sub.gender === 'ambos' || sub.gender === productGender
  );
};

// Função para filtrar categorias por gênero do produto
const getCategoriesByGender = (productGender: 'masculino' | 'feminino' | 'unisex') => {
  if (productGender === 'unisex') {
    // Unisex: mostra TODAS as categorias
    return PRODUCT_CATEGORIES;
  }
  
  // Masculino/Feminino: mostra apenas categorias compatíveis
  return PRODUCT_CATEGORIES.filter(cat => 
    cat.gender === 'ambos' || cat.gender === productGender
  );
};
```

---

## 📊 **ESTRUTURA DO BANCO DE DADOS**

### **TABELAS ENVOLVIDAS**

#### **1. seller_tags (ATUALIZAR)**
```sql
-- Manter estrutura atual, mas trocar dados
CREATE TABLE seller_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  value VARCHAR NOT NULL UNIQUE,
  label VARCHAR NOT NULL,
  color VARCHAR NOT NULL,
  background_color VARCHAR NOT NULL,
  category_keys TEXT[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### **2. product_categories (CRIAR NOVA)**
```sql
-- Tabela para categorias principais de produtos
CREATE TABLE product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  value VARCHAR NOT NULL UNIQUE,
  label VARCHAR NOT NULL,
  gender VARCHAR NOT NULL CHECK (gender IN ('masculino', 'feminino', 'ambos')),
  color VARCHAR NOT NULL,
  background_color VARCHAR NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### **3. product_subcategories (CRIAR NOVA)**
```sql
-- Tabela para subcategorias de produtos
CREATE TABLE product_subcategories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES product_categories(id) ON DELETE CASCADE,
  value VARCHAR NOT NULL,
  label VARCHAR NOT NULL,
  gender VARCHAR NOT NULL CHECK (gender IN ('masculino', 'feminino', 'ambos')),
  color VARCHAR NOT NULL,
  background_color VARCHAR NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, value)
);
```

#### **4. seller_profile_tags (MANTER)**
```sql
-- Já existe e está correta
CREATE TABLE seller_profile_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_profile_id UUID REFERENCES seller_profiles(id) ON DELETE CASCADE,
  tag_value VARCHAR NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(seller_profile_id, tag_value)
);
```

#### **5. product_category_relations (CRIAR NOVA)**
```sql
-- Tabela para relacionar produtos com categorias
CREATE TABLE product_category_relations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  category_id UUID REFERENCES product_categories(id) ON DELETE CASCADE,
  subcategory_id UUID REFERENCES product_subcategories(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, category_id, subcategory_id)
);
```

#### **6. product_tag_relations (MANTER)**
```sql
-- Já existe e está correta (para tags específicas de produtos)
CREATE TABLE product_tag_relations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  tag_value VARCHAR NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, tag_value)
);
```

---

## 🔄 **PLANO DE MIGRAÇÃO**

### **FASE 1: PREPARAÇÃO E BACKUP**
1. **Backup das tags atuais**
   ```sql
   CREATE TABLE seller_tags_backup AS SELECT * FROM seller_tags;
   ```

2. **Verificar produtos que usam seller_tags**
   ```sql
   SELECT COUNT(*) FROM product_tag_relations ptr
   JOIN seller_tags st ON ptr.tag_value = st.value;
   ```

3. **Criar tabela product_tags**
   ```sql
   -- Tabela para categorias principais
   CREATE TABLE product_categories (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     value VARCHAR NOT NULL UNIQUE,
     label VARCHAR NOT NULL,
     gender VARCHAR NOT NULL CHECK (gender IN ('masculino', 'feminino', 'ambos')),
     color VARCHAR NOT NULL,
     background_color VARCHAR NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   
   -- Tabela para subcategorias
   CREATE TABLE product_subcategories (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     category_id UUID REFERENCES product_categories(id) ON DELETE CASCADE,
     value VARCHAR NOT NULL,
     label VARCHAR NOT NULL,
     gender VARCHAR NOT NULL CHECK (gender IN ('masculino', 'feminino', 'ambos')),
     color VARCHAR NOT NULL,
     background_color VARCHAR NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     UNIQUE(category_id, value)
   );
   
   -- Tabela para relacionar produtos com categorias
   CREATE TABLE product_category_relations (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     product_id UUID REFERENCES products(id) ON DELETE CASCADE,
     category_id UUID REFERENCES product_categories(id) ON DELETE CASCADE,
     subcategory_id UUID REFERENCES product_subcategories(id) ON DELETE CASCADE,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     UNIQUE(product_id, category_id, subcategory_id)
   );
   ```

### **FASE 2: MIGRAÇÃO DE DADOS**
1. **Inserir categorias principais de produtos**
   ```sql
   INSERT INTO product_categories (value, label, gender, color, background_color) VALUES
   ('camisetas-tops', 'Camisetas e Tops', 'ambos', 'text-blue-700', 'bg-blue-50 border-blue-200'),
   ('blusas-camisas', 'Blusas e Camisas', 'ambos', 'text-indigo-700', 'bg-indigo-50 border-indigo-200'),
   ('casacos-jaquetas', 'Casacos e Jaquetas', 'ambos', 'text-gray-700', 'bg-gray-50 border-gray-200'),
   ('calcas', 'Calças', 'ambos', 'text-slate-700', 'bg-slate-50 border-slate-200'),
   ('shorts-bermudas', 'Shorts e Bermudas', 'ambos', 'text-cyan-700', 'bg-cyan-50 border-cyan-200'),
   ('calcados', 'Calçados', 'ambos', 'text-amber-700', 'bg-amber-50 border-amber-200'),
   ('vestidos', 'Vestidos', 'feminino', 'text-pink-700', 'bg-pink-50 border-pink-200'),
   ('saias', 'Saias', 'feminino', 'text-rose-700', 'bg-rose-50 border-rose-200'),
   ('macacoes', 'Macacões', 'ambos', 'text-purple-700', 'bg-purple-50 border-purple-200'),
   ('praia', 'Praia', 'ambos', 'text-cyan-700', 'bg-cyan-50 border-cyan-200'),
   ('bolsas-acessorios', 'Bolsas e Acessórios', 'ambos', 'text-violet-700', 'bg-violet-50 border-violet-200'),
   ('intima-homewear', 'Íntima e Homewear', 'ambos', 'text-orange-700', 'bg-orange-50 border-orange-200'),
   ('infantil', 'Infantil', 'ambos', 'text-yellow-700', 'bg-yellow-50 border-yellow-200'),
   ('moda-pet', 'Moda Pet', 'ambos', 'text-teal-700', 'bg-teal-50 border-teal-200');
   ```

2. **Inserir subcategorias (exemplo: Camisetas e Tops)**
   ```sql
   -- Buscar ID da categoria Camisetas e Tops
   SET @camisetas_id = (SELECT id FROM product_categories WHERE value = 'camisetas-tops');
   
   INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
   (@camisetas_id, 'camiseta', 'Camiseta', 'ambos', 'text-blue-600', 'bg-blue-100 border-blue-300'),
   (@camisetas_id, 'manga-longa', 'Manga Longa', 'ambos', 'text-blue-600', 'bg-blue-100 border-blue-300'),
   (@camisetas_id, 'regata', 'Regata', 'ambos', 'text-blue-600', 'bg-blue-100 border-blue-300'),
   (@camisetas_id, 'polo', 'Polo', 'ambos', 'text-blue-600', 'bg-blue-100 border-blue-300'),
   (@camisetas_id, 'top', 'Top', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
   (@camisetas_id, 'cropped', 'Cropped', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
   (@camisetas_id, 'body', 'Body', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
   (@camisetas_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');
   ```

3. **Limpar seller_tags**
   ```sql
   DELETE FROM seller_tags;
   ```

4. **Inserir novas tags de lojas**
   ```sql
   INSERT INTO seller_tags (value, label, color, background_color, category_keys) VALUES
   ('casual', 'Casual', 'text-blue-700', 'bg-blue-50 border-blue-200', ARRAY['estilo']),
   ('streetwear', 'Streetwear', 'text-gray-700', 'bg-gray-50 border-gray-200', ARRAY['estilo']),
   ('alfaiataria', 'Alfaiataria', 'text-slate-700', 'bg-slate-50 border-slate-200', ARRAY['estilo']),
   ('praia', 'Praia', 'text-cyan-700', 'bg-cyan-50 border-cyan-200', ARRAY['estilo']),
   ('minimalista', 'Minimalista', 'text-gray-700', 'bg-gray-50 border-gray-200', ARRAY['estilo']),
   ('surf-skate', 'Surf/Skate', 'text-cyan-700', 'bg-cyan-50 border-cyan-200', ARRAY['estilo']),
   ('esportivo', 'Esportivo', 'text-orange-700', 'bg-orange-50 border-orange-200', ARRAY['estilo']),
   ('festa', 'Festa', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['estilo']),
   ('vintage', 'Vintage', 'text-amber-700', 'bg-amber-50 border-amber-200', ARRAY['estilo']),
   ('fantasia', 'Fantasia', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['estilo']),
   ('acessorios', 'Acessórios', 'text-indigo-700', 'bg-indigo-50 border-indigo-200', ARRAY['estilo']),
   ('homewear', 'Homewear', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['estilo']),
   ('intima', 'Íntima', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['estilo']),
   ('sustentavel', 'Sustentável', 'text-green-700', 'bg-green-50 border-green-200', ARRAY['estilo']),
   ('calcados', 'Calçados', 'text-amber-700', 'bg-amber-50 border-amber-200', ARRAY['estilo']),
   ('luxo', 'Luxo', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['estilo']),
   ('infantil', 'Infantil', 'text-yellow-700', 'bg-yellow-50 border-yellow-200', ARRAY['estilo']),
   ('criativo', 'Criativo', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['estilo']),
   ('moda-pet', 'Moda Pet', 'text-teal-700', 'bg-teal-50 border-teal-200', ARRAY['estilo']);
   ```

5. **Inserir subcategorias para todas as categorias**
   ```sql
   -- SQL completo para todas as 112 subcategorias está na seção "SEGURANÇA E PERFORMANCE COMPLETA"
   -- Execute o SQL da seção 3 para inserir todas as subcategorias
   ```

### **FASE 3: ATUALIZAÇÃO DO CÓDIGO**

#### **Arquivos a Modificar:**

1. **`apps/mobile/constants/seller-tags.ts`**
   - Reescrever completamente com as 16 tags de lojas
   - Manter interface compatível

2. **`apps/mobile/constants/product-categories.ts` (CRIAR)**
   - Criar arquivo com as 14 categorias principais de produtos
   - Incluir lógica de filtros por gênero
   - Estrutura hierárquica completa

3. **`apps/mobile/constants/product-subcategories.ts` (CRIAR)**
   - Criar arquivo com todas as subcategorias
   - Incluir lógica de filtros por gênero
   - Relacionamento com categorias principais

4. **`apps/mobile/hooks/use-seller-tags.ts`**
   - Pequenos ajustes se necessário
   - Manter funcionalidade atual

5. **`apps/mobile/hooks/use-product-categories.ts` (CRIAR)**
   - Criar hook para gerenciar categorias de produtos
   - Incluir lógica de filtros por gênero
   - Integração com banco de dados

6. **`apps/mobile/hooks/use-product-subcategories.ts` (CRIAR)**
   - Criar hook para gerenciar subcategorias
   - Filtros dinâmicos baseados em gênero
   - Relacionamento com categorias principais

7. **Arquivos que usam categorias de produtos:**
   - Atualizar referências para nova estrutura
   - Implementar filtros por gênero
   - Atualizar interfaces de seleção

---

## 🔧 **IMPLEMENTAÇÃO PRÁTICA COMPLETA**

### **1. HOOKS COM SUPABASE**

#### **`apps/mobile/hooks/use-product-categories.ts`**
```typescript
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface ProductCategory {
  id: string;
  value: string;
  label: string;
  gender: 'masculino' | 'feminino' | 'ambos';
  color: string;
  background_color: string;
}

export const useProductCategories = () => {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('product_categories')
        .select('*')
        .order('label');

      if (error) throw error;
      setCategories(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar categorias');
    } finally {
      setLoading(false);
    }
  };

  const getCategoriesByGender = (gender: 'masculino' | 'feminino' | 'unisex') => {
    if (gender === 'unisex') {
      return categories;
    }
    return categories.filter(cat => 
      cat.gender === 'ambos' || cat.gender === gender
    );
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    categories,
    loading,
    error,
    getCategoriesByGender,
    refetch: fetchCategories
  };
};
```

#### **`apps/mobile/hooks/use-product-subcategories.ts`**
```typescript
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface ProductSubcategory {
  id: string;
  category_id: string;
  value: string;
  label: string;
  gender: 'masculino' | 'feminino' | 'ambos';
  color: string;
  background_color: string;
}

export const useProductSubcategories = (categoryId?: string) => {
  const [subcategories, setSubcategories] = useState<ProductSubcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubcategories = async (catId?: string) => {
    try {
      setLoading(true);
      let query = supabase
        .from('product_subcategories')
        .select('*')
        .order('label');

      if (catId) {
        query = query.eq('category_id', catId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setSubcategories(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar subcategorias');
    } finally {
      setLoading(false);
    }
  };

  const getSubcategoriesByGender = (gender: 'masculino' | 'feminino' | 'unisex') => {
    if (gender === 'unisex') {
      return subcategories;
    }
    return subcategories.filter(sub => 
      sub.gender === 'ambos' || sub.gender === gender
    );
  };

  useEffect(() => {
    if (categoryId) {
      fetchSubcategories(categoryId);
    } else {
      fetchSubcategories();
    }
  }, [categoryId]);

  return {
    subcategories,
    loading,
    error,
    getSubcategoriesByGender,
    refetch: () => fetchSubcategories(categoryId)
  };
};
```

### **2. COMPONENTE DE SELEÇÃO EM 3 ETAPAS**

#### **`apps/mobile/components/ProductCategorySelector.tsx`**
```typescript
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useProductCategories } from '@/hooks/use-product-categories';
import { useProductSubcategories } from '@/hooks/use-product-subcategories';

interface ProductCategorySelectorProps {
  onSelectionComplete: (data: {
    gender: 'masculino' | 'feminino' | 'unisex';
    category: string;
    subcategory: string;
  }) => void;
  initialValues?: {
    gender?: 'masculino' | 'feminino' | 'unisex';
    category?: string;
    subcategory?: string;
  };
}

export const ProductCategorySelector: React.FC<ProductCategorySelectorProps> = ({
  onSelectionComplete,
  initialValues
}) => {
  const [step, setStep] = useState(1);
  const [selectedGender, setSelectedGender] = useState<'masculino' | 'feminino' | 'unisex' | null>(
    initialValues?.gender || null
  );
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialValues?.category || null
  );
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    initialValues?.subcategory || null
  );

  const { categories, getCategoriesByGender } = useProductCategories();
  const { subcategories, getSubcategoriesByGender } = useProductSubcategories(selectedCategory || undefined);

  const availableCategories = selectedGender ? getCategoriesByGender(selectedGender) : [];
  const availableSubcategories = selectedGender ? getSubcategoriesByGender(selectedGender) : [];

  const handleGenderSelect = (gender: 'masculino' | 'feminino' | 'unisex') => {
    setSelectedGender(gender);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setStep(2);
  };

  const handleCategorySelect = (categoryValue: string) => {
    setSelectedCategory(categoryValue);
    setSelectedSubcategory(null);
    setStep(3);
  };

  const handleSubcategorySelect = (subcategoryValue: string) => {
    setSelectedSubcategory(subcategoryValue);
    onSelectionComplete({
      gender: selectedGender!,
      category: selectedCategory!,
      subcategory: subcategoryValue
    });
  };

  const renderGenderStep = () => (
    <View className="space-y-4">
      <Text className="text-xl font-bold text-gray-900">1. Selecione o Gênero</Text>
      {[
        { value: 'masculino', label: 'Masculino' },
        { value: 'feminino', label: 'Feminino' },
        { value: 'unisex', label: 'Unisex' }
      ].map((gender) => (
        <TouchableOpacity
          key={gender.value}
          onPress={() => handleGenderSelect(gender.value as any)}
          className={`p-4 rounded-lg border-2 ${
            selectedGender === gender.value
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 bg-white'
          }`}
        >
          <Text className={`text-lg font-medium ${
            selectedGender === gender.value ? 'text-blue-700' : 'text-gray-700'
          }`}>
            {gender.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderCategoryStep = () => (
    <View className="space-y-4">
      <Text className="text-xl font-bold text-gray-900">2. Selecione a Categoria</Text>
      <ScrollView className="max-h-96">
        {availableCategories.map((category) => (
          <TouchableOpacity
            key={category.id}
            onPress={() => handleCategorySelect(category.value)}
            className={`p-4 rounded-lg border-2 mb-2 ${
              selectedCategory === category.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <Text className={`text-lg font-medium ${
              selectedCategory === category.value ? 'text-blue-700' : 'text-gray-700'
            }`}>
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderSubcategoryStep = () => (
    <View className="space-y-4">
      <Text className="text-xl font-bold text-gray-900">3. Selecione a Subcategoria</Text>
      <ScrollView className="max-h-96">
        {availableSubcategories.map((subcategory) => (
          <TouchableOpacity
            key={subcategory.id}
            onPress={() => handleSubcategorySelect(subcategory.value)}
            className={`p-4 rounded-lg border-2 mb-2 ${
              selectedSubcategory === subcategory.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <Text className={`text-lg font-medium ${
              selectedSubcategory === subcategory.value ? 'text-blue-700' : 'text-gray-700'
            }`}>
              {subcategory.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View className="p-4">
      {step === 1 && renderGenderStep()}
      {step === 2 && renderCategoryStep()}
      {step === 3 && renderSubcategoryStep()}
    </View>
  );
};
```

### **3. MIGRAÇÃO COMPLETA DE DADOS**

#### **Script de Backup**
```sql
-- BACKUP ANTES DA MIGRAÇÃO
CREATE TABLE backup_products AS SELECT * FROM products;
CREATE TABLE backup_seller_tags AS SELECT * FROM seller_tags;
CREATE TABLE backup_seller_profile_tags AS SELECT * FROM seller_profile_tags;
```

#### **Script de Migração Completa**
```sql
-- 1. CRIAR TABELAS
CREATE TABLE IF NOT EXISTS product_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  value VARCHAR NOT NULL UNIQUE,
  label VARCHAR NOT NULL,
  gender VARCHAR NOT NULL CHECK (gender IN ('masculino', 'feminino', 'ambos')),
  color VARCHAR NOT NULL,
  background_color VARCHAR NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_subcategories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES product_categories(id) ON DELETE CASCADE,
  value VARCHAR NOT NULL,
  label VARCHAR NOT NULL,
  gender VARCHAR NOT NULL CHECK (gender IN ('masculino', 'feminino', 'ambos')),
  color VARCHAR NOT NULL,
  background_color VARCHAR NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, value)
);

CREATE TABLE IF NOT EXISTS product_category_relations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  category_id UUID REFERENCES product_categories(id) ON DELETE CASCADE,
  subcategory_id UUID REFERENCES product_subcategories(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, category_id, subcategory_id)
);

-- 2. INSERIR CATEGORIAS
INSERT INTO product_categories (value, label, gender, color, background_color) VALUES
('camisetas-tops', 'Camisetas e Tops', 'ambos', 'text-blue-700', 'bg-blue-50 border-blue-200'),
('blusas-camisas', 'Blusas e Camisas', 'ambos', 'text-slate-700', 'bg-slate-50 border-slate-200'),
('casacos-jaquetas', 'Casacos e Jaquetas', 'ambos', 'text-gray-700', 'bg-gray-50 border-gray-200'),
('calcas', 'Calças', 'ambos', 'text-indigo-700', 'bg-indigo-50 border-indigo-200'),
('shorts-bermudas', 'Shorts e Bermudas', 'ambos', 'text-indigo-700', 'bg-indigo-50 border-indigo-200'),
('calcados', 'Calçados', 'ambos', 'text-green-700', 'bg-green-50 border-green-200'),
('vestidos', 'Vestidos', 'feminino', 'text-purple-700', 'bg-purple-50 border-purple-200'),
('saias', 'Saias', 'feminino', 'text-pink-700', 'bg-pink-50 border-pink-200'),
('macacoes', 'Macacões', 'ambos', 'text-purple-700', 'bg-purple-50 border-purple-200'),
('praia', 'Praia', 'ambos', 'text-cyan-700', 'bg-cyan-50 border-cyan-200'),
('bolsas-acessorios', 'Bolsas e Acessórios', 'ambos', 'text-indigo-700', 'bg-indigo-50 border-indigo-200'),
('intima-homewear', 'Íntima e Homewear', 'ambos', 'text-purple-700', 'bg-purple-50 border-purple-200'),
('infantil', 'Infantil', 'ambos', 'text-yellow-700', 'bg-yellow-50 border-yellow-200'),
('moda-pet', 'Moda Pet', 'ambos', 'text-teal-700', 'bg-teal-50 border-teal-200');

-- 3. INSERIR SUBCATEGORIAS (TODAS AS 112)
-- SQL completo está na seção "SEGURANÇA E PERFORMANCE COMPLETA" - Seção 3

-- 4. ATUALIZAR SELLER_TAGS
DELETE FROM seller_tags;
INSERT INTO seller_tags (value, label, color, background_color, category_keys) VALUES
('casual', 'Casual', 'text-blue-700', 'bg-blue-50 border-blue-200', ARRAY['estilo']),
('streetwear', 'Streetwear', 'text-gray-700', 'bg-gray-50 border-gray-200', ARRAY['estilo']),
('alfaiataria', 'Alfaiataria', 'text-slate-700', 'bg-slate-50 border-slate-200', ARRAY['estilo']),
('praia', 'Praia', 'text-cyan-700', 'bg-cyan-50 border-cyan-200', ARRAY['estilo']),
('minimalista', 'Minimalista', 'text-gray-700', 'bg-gray-50 border-gray-200', ARRAY['estilo']),
('surf-skate', 'Surf/Skate', 'text-cyan-700', 'bg-cyan-50 border-cyan-200', ARRAY['estilo']),
('esportivo', 'Esportivo', 'text-orange-700', 'bg-orange-50 border-orange-200', ARRAY['estilo']),
('festa', 'Festa', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['estilo']),
('vintage', 'Vintage', 'text-amber-700', 'bg-amber-50 border-amber-200', ARRAY['estilo']),
('fantasia', 'Fantasia', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['estilo']),
('acessorios', 'Acessórios', 'text-indigo-700', 'bg-indigo-50 border-indigo-200', ARRAY['estilo']),
('homewear', 'Homewear', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['estilo']),
('intima', 'Íntima', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['estilo']),
('sustentavel', 'Sustentável', 'text-green-700', 'bg-green-50 border-green-200', ARRAY['estilo']),
('calcados', 'Calçados', 'text-amber-700', 'bg-amber-50 border-amber-200', ARRAY['estilo']),
('luxo', 'Luxo', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['estilo']),
('infantil', 'Infantil', 'text-yellow-700', 'bg-yellow-50 border-yellow-200', ARRAY['estilo']),
('criativo', 'Criativo', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['estilo']),
('moda-pet', 'Moda Pet', 'text-teal-700', 'bg-teal-50 border-teal-200', ARRAY['estilo']);
```

### **4. SCRIPT DE ROLLBACK**
```sql
-- ROLLBACK EM CASO DE ERRO
DROP TABLE IF EXISTS product_category_relations;
DROP TABLE IF EXISTS product_subcategories;
DROP TABLE IF EXISTS product_categories;

-- Restaurar dados originais
DELETE FROM products;
INSERT INTO products SELECT * FROM backup_products;

DELETE FROM seller_tags;
INSERT INTO seller_tags SELECT * FROM backup_seller_tags;

DELETE FROM seller_profile_tags;
INSERT INTO seller_profile_tags SELECT * FROM backup_seller_profile_tags;

-- Limpar backups
DROP TABLE backup_products;
DROP TABLE backup_seller_tags;
DROP TABLE backup_seller_profile_tags;
```

---

## 🧪 **TESTES NECESSÁRIOS**

### **Testes de Funcionalidade**
1. **Tags de lojas:**
   - [ ] Adicionar/remover tags de loja
   - [ ] Filtrar lojas por tags
   - [ ] Interface de configuração funcionando

2. **Categorias de produtos:**
   - [ ] Selecionar categoria principal por gênero
   - [ ] Filtrar subcategorias por gênero
   - [ ] Produtos unisex mostram todas as opções
   - [ ] Produtos masculinos/femininos mostram apenas opções compatíveis

3. **Sistema geral:**
   - [ ] Login/logout funcionando
   - [ ] Navegação entre telas
   - [ ] Sem erros no console

### **Testes de Dados**
1. **Integridade:**
   - [ ] Todas as categorias e subcategorias inseridas corretamente
   - [ ] Relacionamentos entre categorias e subcategorias funcionando
   - [ ] Filtros por gênero funcionando corretamente
   - [ ] Sem dados perdidos

2. **Performance:**
   - [ ] Queries otimizadas
   - [ ] Carregamento rápido
   - [ ] Sem memory leaks

---

## 🔒 **SEGURANÇA E PERFORMANCE COMPLETA**

### **1. POLÍTICAS RLS (ROW LEVEL SECURITY)**
```sql
-- Habilitar RLS nas novas tabelas
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_category_relations ENABLE ROW LEVEL SECURITY;

-- Políticas para product_categories (leitura pública)
CREATE POLICY "product_categories_select_policy" ON product_categories
  FOR SELECT USING (true);

-- Políticas para product_subcategories (leitura pública)
CREATE POLICY "product_subcategories_select_policy" ON product_subcategories
  FOR SELECT USING (true);

-- Políticas para product_category_relations (apenas vendedores podem gerenciar seus produtos)
CREATE POLICY "product_category_relations_select_policy" ON product_category_relations
  FOR SELECT USING (true);

CREATE POLICY "product_category_relations_insert_policy" ON product_category_relations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM products p 
      WHERE p.id = product_id 
      AND p.seller_id = auth.uid()
    )
  );

CREATE POLICY "product_category_relations_update_policy" ON product_category_relations
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM products p 
      WHERE p.id = product_id 
      AND p.seller_id = auth.uid()
    )
  );

CREATE POLICY "product_category_relations_delete_policy" ON product_category_relations
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM products p 
      WHERE p.id = product_id 
      AND p.seller_id = auth.uid()
    )
  );
```

### **2. ÍNDICES PARA PERFORMANCE**
```sql
-- Índices para product_categories
CREATE INDEX idx_product_categories_gender ON product_categories(gender);
CREATE INDEX idx_product_categories_value ON product_categories(value);

-- Índices para product_subcategories
CREATE INDEX idx_product_subcategories_category_id ON product_subcategories(category_id);
CREATE INDEX idx_product_subcategories_gender ON product_subcategories(gender);
CREATE INDEX idx_product_subcategories_value ON product_subcategories(value);

-- Índices para product_category_relations
CREATE INDEX idx_product_category_relations_product_id ON product_category_relations(product_id);
CREATE INDEX idx_product_category_relations_category_id ON product_category_relations(category_id);
CREATE INDEX idx_product_category_relations_subcategory_id ON product_category_relations(subcategory_id);
CREATE INDEX idx_product_category_relations_composite ON product_category_relations(product_id, category_id, subcategory_id);
```

### **3. SQL COMPLETO PARA TODAS AS 112 SUBCATEGORIAS**
```sql
-- CAMISETAS E TOPS (8 subcategorias)
SET @camisetas_id = (SELECT id FROM product_categories WHERE value = 'camisetas-tops');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@camisetas_id, 'camiseta', 'Camiseta', 'ambos', 'text-blue-600', 'bg-blue-100 border-blue-300'),
(@camisetas_id, 'manga-longa', 'Manga Longa', 'ambos', 'text-blue-600', 'bg-blue-100 border-blue-300'),
(@camisetas_id, 'regata', 'Regata', 'ambos', 'text-blue-600', 'bg-blue-100 border-blue-300'),
(@camisetas_id, 'polo', 'Polo', 'ambos', 'text-blue-600', 'bg-blue-100 border-blue-300'),
(@camisetas_id, 'top', 'Top', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@camisetas_id, 'cropped', 'Cropped', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@camisetas_id, 'body', 'Body', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@camisetas_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- BLUSAS E CAMISAS (5 subcategorias)
SET @blusas_id = (SELECT id FROM product_categories WHERE value = 'blusas-camisas');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@blusas_id, 'camisa-social', 'Camisa Social', 'ambos', 'text-slate-600', 'bg-slate-100 border-slate-300'),
(@blusas_id, 'camisa-casual', 'Camisa Casual', 'ambos', 'text-slate-600', 'bg-slate-100 border-slate-300'),
(@blusas_id, 'camisa-time', 'Camisa de Time', 'ambos', 'text-slate-600', 'bg-slate-100 border-slate-300'),
(@blusas_id, 'blusa', 'Blusa', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@blusas_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- CASACOS E JAQUETAS (11 subcategorias)
SET @casacos_id = (SELECT id FROM product_categories WHERE value = 'casacos-jaquetas');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@casacos_id, 'moletom', 'Moletom', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'jaqueta', 'Jaqueta', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'jaqueta-bomber', 'Jaqueta Bomber', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'jaqueta-puffer', 'Jaqueta Puffer', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'paleto-blazer', 'Paleto e Blazer', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'colete', 'Colete', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'sueter', 'Suéter', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'casacos-tecnicos', 'Casacos Técnicos', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'fleece', 'Fleece', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'segunda-pele', 'Segunda Pele', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300'),
(@casacos_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- CALÇAS (9 subcategorias)
SET @calcas_id = (SELECT id FROM product_categories WHERE value = 'calcas');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@calcas_id, 'jeans', 'Jeans', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@calcas_id, 'sarja', 'Sarja', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@calcas_id, 'social', 'Social', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@calcas_id, 'jogger', 'Jogger', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@calcas_id, 'moletom', 'Moletom', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@calcas_id, 'cargo', 'Cargo', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@calcas_id, 'legging', 'Legging', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@calcas_id, 'pantalona', 'Pantalona', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@calcas_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- SHORTS E BERMUDAS (7 subcategorias)
SET @shorts_id = (SELECT id FROM product_categories WHERE value = 'shorts-bermudas');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@shorts_id, 'jeans', 'Jeans', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@shorts_id, 'sarja', 'Sarja', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@shorts_id, 'moletom', 'Moletom', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@shorts_id, 'esportivo', 'Esportivo', 'ambos', 'text-orange-600', 'bg-orange-100 border-orange-300'),
(@shorts_id, 'praia', 'Praia', 'ambos', 'text-cyan-600', 'bg-cyan-100 border-cyan-300'),
(@shorts_id, 'cargo', 'Cargo', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@shorts_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- CALÇADOS (11 subcategorias)
SET @calcados_id = (SELECT id FROM product_categories WHERE value = 'calcados');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@calcados_id, 'tenis', 'Tênis', 'ambos', 'text-green-600', 'bg-green-100 border-green-300'),
(@calcados_id, 'sapato-social', 'Sapato Social', 'masculino', 'text-slate-600', 'bg-slate-100 border-slate-300'),
(@calcados_id, 'sapatenis', 'Sapatênis', 'masculino', 'text-slate-600', 'bg-slate-100 border-slate-300'),
(@calcados_id, 'mocassim', 'Mocassim', 'ambos', 'text-slate-600', 'bg-slate-100 border-slate-300'),
(@calcados_id, 'scarpin', 'Scarpin', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@calcados_id, 'sandalia-salto', 'Sandália Salto', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@calcados_id, 'sandalia-rasteira', 'Sandália Rasteira', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@calcados_id, 'bota', 'Bota', 'ambos', 'text-green-600', 'bg-green-100 border-green-300'),
(@calcados_id, 'chinelo', 'Chinelo', 'ambos', 'text-green-600', 'bg-green-100 border-green-300'),
(@calcados_id, 'papete', 'Papete', 'ambos', 'text-green-600', 'bg-green-100 border-green-300'),
(@calcados_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- SAIAS (7 subcategorias)
SET @saias_id = (SELECT id FROM product_categories WHERE value = 'saias');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@saias_id, 'saia-curta', 'Saia Curta', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@saias_id, 'saia-midi', 'Saia Midi', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@saias_id, 'saia-longa', 'Saia Longa', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@saias_id, 'saia-lapis', 'Saia Lápis', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@saias_id, 'saia-plissada', 'Saia Plissada', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@saias_id, 'saia-jeans', 'Saia Jeans', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@saias_id, 'outro', 'Outro', 'feminino', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- VESTIDOS (6 subcategorias)
SET @vestidos_id = (SELECT id FROM product_categories WHERE value = 'vestidos');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@vestidos_id, 'vestido-curto', 'Vestido Curto', 'feminino', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@vestidos_id, 'vestido-midi', 'Vestido Midi', 'feminino', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@vestidos_id, 'vestido-longo', 'Vestido Longo', 'feminino', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@vestidos_id, 'vestido-transpassado', 'Vestido Transpassado', 'feminino', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@vestidos_id, 'vestido-festa', 'Vestido Festa', 'feminino', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@vestidos_id, 'outro', 'Outro', 'feminino', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- MACACÕES (4 subcategorias)
SET @macacoes_id = (SELECT id FROM product_categories WHERE value = 'macacoes');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@macacoes_id, 'macacao', 'Macacão', 'feminino', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@macacoes_id, 'macaquinho', 'Macaquinho', 'feminino', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@macacoes_id, 'jardineira', 'Jardineira', 'ambos', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@macacoes_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- PRAIA (5 subcategorias)
SET @praia_id = (SELECT id FROM product_categories WHERE value = 'praia');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@praia_id, 'biquini-conjunto', 'Biquíni (conjunto)', 'feminino', 'text-cyan-600', 'bg-cyan-100 border-cyan-300'),
(@praia_id, 'maio', 'Maiô', 'feminino', 'text-cyan-600', 'bg-cyan-100 border-cyan-300'),
(@praia_id, 'sunga', 'Sunga', 'masculino', 'text-cyan-600', 'bg-cyan-100 border-cyan-300'),
(@praia_id, 'saida-praia', 'Saída de Praia', 'feminino', 'text-cyan-600', 'bg-cyan-100 border-cyan-300'),
(@praia_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- BOLSAS E ACESSÓRIOS (14 subcategorias)
SET @bolsas_id = (SELECT id FROM product_categories WHERE value = 'bolsas-acessorios');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@bolsas_id, 'bolsa', 'Bolsa', 'feminino', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'mochila', 'Mochila', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'carteira', 'Carteira', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'relogio', 'Relógio', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'cinto', 'Cinto', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'bone', 'Boné', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'chapeu-gorro', 'Chapeu e Gorro', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'cachecol', 'Cachecol', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'luva', 'Luva', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'oculos', 'Óculos', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'joias', 'Joias', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'bijuterias', 'Bijuterias', 'ambos', 'text-indigo-600', 'bg-indigo-100 border-indigo-300'),
(@bolsas_id, 'gravata', 'Gravata', 'masculino', 'text-slate-600', 'bg-slate-100 border-slate-300'),
(@bolsas_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- ÍNTIMA E HOMEWEAR (10 subcategorias)
SET @intima_id = (SELECT id FROM product_categories WHERE value = 'intima-homewear');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@intima_id, 'sutia', 'Sutiã', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@intima_id, 'cueca', 'Cueca', 'masculino', 'text-slate-600', 'bg-slate-100 border-slate-300'),
(@intima_id, 'body-intimo', 'Body Íntimo', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@intima_id, 'pijama', 'Pijama', 'ambos', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@intima_id, 'camisola', 'Camisola', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@intima_id, 'robe', 'Robe', 'ambos', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@intima_id, 'meia-calca', 'Meia Calça', 'feminino', 'text-pink-600', 'bg-pink-100 border-pink-300'),
(@intima_id, 'pantufa', 'Pantufa', 'ambos', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@intima_id, 'meias', 'Meias', 'ambos', 'text-purple-600', 'bg-purple-100 border-purple-300'),
(@intima_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- INFANTIL (8 subcategorias)
SET @infantil_id = (SELECT id FROM product_categories WHERE value = 'infantil');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@infantil_id, 'body-bebe', 'Body Bebê', 'ambos', 'text-yellow-600', 'bg-yellow-100 border-yellow-300'),
(@infantil_id, 'conjunto', 'Conjunto', 'ambos', 'text-yellow-600', 'bg-yellow-100 border-yellow-300'),
(@infantil_id, 'camiseta', 'Camiseta', 'ambos', 'text-yellow-600', 'bg-yellow-100 border-yellow-300'),
(@infantil_id, 'vestido', 'Vestido', 'ambos', 'text-yellow-600', 'bg-yellow-100 border-yellow-300'),
(@infantil_id, 'moletom', 'Moletom', 'ambos', 'text-yellow-600', 'bg-yellow-100 border-yellow-300'),
(@infantil_id, 'calcado', 'Calçado', 'ambos', 'text-yellow-600', 'bg-yellow-100 border-yellow-300'),
(@infantil_id, 'acessorios', 'Acessórios', 'ambos', 'text-yellow-600', 'bg-yellow-100 border-yellow-300'),
(@infantil_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');

-- MODA PET (7 subcategorias)
SET @moda_pet_id = (SELECT id FROM product_categories WHERE value = 'moda-pet');
INSERT INTO product_subcategories (category_id, value, label, gender, color, background_color) VALUES
(@moda_pet_id, 'roupa', 'Roupa', 'ambos', 'text-teal-600', 'bg-teal-100 border-teal-300'),
(@moda_pet_id, 'fantasia', 'Fantasia', 'ambos', 'text-teal-600', 'bg-teal-100 border-teal-300'),
(@moda_pet_id, 'capa-chuva', 'Capa de Chuva', 'ambos', 'text-teal-600', 'bg-teal-100 border-teal-300'),
(@moda_pet_id, 'bandana-laco', 'Bandana e Laço', 'ambos', 'text-teal-600', 'bg-teal-100 border-teal-300'),
(@moda_pet_id, 'acessorios-pet', 'Acessórios Pet', 'ambos', 'text-teal-600', 'bg-teal-100 border-teal-300'),
(@moda_pet_id, 'botinha', 'Botinha', 'ambos', 'text-teal-600', 'bg-teal-100 border-teal-300'),
(@moda_pet_id, 'outro', 'Outro', 'ambos', 'text-gray-600', 'bg-gray-100 border-gray-300');
```

### **4. VALIDAÇÕES DE INTEGRIDADE**
```sql
-- Verificar se todas as categorias foram inseridas (deve retornar 14)
SELECT COUNT(*) as total_categorias FROM product_categories;

-- Verificar se todas as subcategorias foram inseridas (deve retornar 112)
SELECT COUNT(*) as total_subcategorias FROM product_subcategories;

-- Verificar se todas as tags de lojas foram inseridas (deve retornar 20)
SELECT COUNT(*) as total_seller_tags FROM seller_tags;

-- Verificar integridade referencial
SELECT 
  pc.label as categoria,
  COUNT(ps.id) as subcategorias
FROM product_categories pc
LEFT JOIN product_subcategories ps ON pc.id = ps.category_id
GROUP BY pc.id, pc.label
ORDER BY pc.label;

-- Verificar distribuição por gênero
SELECT 
  gender,
  COUNT(*) as total
FROM product_categories
GROUP BY gender
UNION ALL
SELECT 
  gender,
  COUNT(*) as total
FROM product_subcategories
GROUP BY gender;
```

---

## 📱 **EXEMPLOS DE USO PRÁTICOS**

### **1. FORMULÁRIO DE CRIAÇÃO DE PRODUTO**
```typescript
// apps/mobile/app/seller-dashboard/products/create.tsx
import { ProductCategorySelector } from '@/components/ProductCategorySelector';

export default function CreateProduct() {
  const [productData, setProductData] = useState({
    name: '',
    price: '',
    description: '',
    gender: null as 'masculino' | 'feminino' | 'unisex' | null,
    category: null as string | null,
    subcategory: null as string | null,
  });

  const handleCategorySelection = (data: {
    gender: 'masculino' | 'feminino' | 'unisex';
    category: string;
    subcategory: string;
  }) => {
    setProductData(prev => ({
      ...prev,
      gender: data.gender,
      category: data.category,
      subcategory: data.subcategory
    }));
  };

  return (
    <View className="p-4">
      <Text className="text-2xl font-bold mb-6">Criar Produto</Text>
      
      {/* Campos básicos */}
      <TextInput
        placeholder="Nome do produto"
        value={productData.name}
        onChangeText={(text) => setProductData(prev => ({ ...prev, name: text }))}
        className="border border-gray-300 rounded-lg p-3 mb-4"
      />
      
      {/* Seletor de categoria em 3 etapas */}
      <ProductCategorySelector
        onSelectionComplete={handleCategorySelection}
        initialValues={{
          gender: productData.gender,
          category: productData.category,
          subcategory: productData.subcategory
        }}
      />
      
      {/* Mostrar seleção atual */}
      {productData.gender && productData.category && productData.subcategory && (
        <View className="mt-4 p-4 bg-green-50 rounded-lg">
          <Text className="text-green-800">
            ✅ {productData.gender} → {productData.category} → {productData.subcategory}
          </Text>
        </View>
      )}
    </View>
  );
}
```

### **2. FILTROS DE BUSCA DE PRODUTOS**
```typescript
// apps/mobile/components/ProductFilters.tsx
import { useProductCategories } from '@/hooks/use-product-categories';
import { useProductSubcategories } from '@/hooks/use-product-subcategories';

export const ProductFilters = () => {
  const [selectedGender, setSelectedGender] = useState<'masculino' | 'feminino' | 'unisex' | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  const { categories, getCategoriesByGender } = useProductCategories();
  const { subcategories, getSubcategoriesByGender } = useProductSubcategories(selectedCategory || undefined);

  const availableCategories = selectedGender ? getCategoriesByGender(selectedGender) : [];
  const availableSubcategories = selectedGender ? getSubcategoriesByGender(selectedGender) : [];

  const applyFilters = () => {
    // Aplicar filtros na busca de produtos
    const filters = {
      gender: selectedGender,
      category: selectedCategory,
      subcategory: selectedSubcategory
    };
    
    // Chamar API com filtros
    searchProducts(filters);
  };

  return (
    <View className="p-4 bg-white">
      <Text className="text-lg font-bold mb-4">Filtrar Produtos</Text>
      
      {/* Filtro por gênero */}
      <View className="mb-4">
        <Text className="text-md font-medium mb-2">Gênero</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['masculino', 'feminino', 'unisex'].map((gender) => (
            <TouchableOpacity
              key={gender}
              onPress={() => setSelectedGender(gender as any)}
              className={`px-4 py-2 rounded-full mr-2 ${
                selectedGender === gender
                  ? 'bg-blue-500'
                  : 'bg-gray-200'
              }`}
            >
              <Text className={`${
                selectedGender === gender ? 'text-white' : 'text-gray-700'
              }`}>
                {gender.charAt(0).toUpperCase() + gender.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Filtro por categoria */}
      {selectedGender && (
        <View className="mb-4">
          <Text className="text-md font-medium mb-2">Categoria</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {availableCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                onPress={() => setSelectedCategory(category.value)}
                className={`px-4 py-2 rounded-full mr-2 ${
                  selectedCategory === category.value
                    ? 'bg-blue-500'
                    : 'bg-gray-200'
                }`}
              >
                <Text className={`${
                  selectedCategory === category.value ? 'text-white' : 'text-gray-700'
                }`}>
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Filtro por subcategoria */}
      {selectedCategory && (
        <View className="mb-4">
          <Text className="text-md font-medium mb-2">Subcategoria</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {availableSubcategories.map((subcategory) => (
              <TouchableOpacity
                key={subcategory.id}
                onPress={() => setSelectedSubcategory(subcategory.value)}
                className={`px-4 py-2 rounded-full mr-2 ${
                  selectedSubcategory === subcategory.value
                    ? 'bg-blue-500'
                    : 'bg-gray-200'
                }`}
              >
                <Text className={`${
                  selectedSubcategory === subcategory.value ? 'text-white' : 'text-gray-700'
                }`}>
                  {subcategory.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <TouchableOpacity
        onPress={applyFilters}
        className="bg-blue-500 py-3 rounded-lg mt-4"
      >
        <Text className="text-white text-center font-medium">Aplicar Filtros</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### **3. CONFIGURAÇÃO DE TAGS DE LOJA**
```typescript
// apps/mobile/app/seller-dashboard/settings/tags.tsx
import { useSellerTags } from '@/hooks/use-seller-tags';

export default function SellerTagsSettings() {
  const { tags, loading, updateSellerTags } = useSellerTags();
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const handleTagToggle = (tagValue: string) => {
    setSelectedTags(prev => 
      prev.includes(tagValue)
        ? prev.filter(t => t !== tagValue)
        : [...prev, tagValue]
    );
  };

  const handleSave = async () => {
    await updateSellerTags(selectedTags);
    // Mostrar sucesso
  };

  return (
    <View className="p-4">
      <Text className="text-2xl font-bold mb-6">Tags da Minha Loja</Text>
      <Text className="text-gray-600 mb-4">
        Selecione as tags que melhor descrevem o estilo da sua loja:
      </Text>

      <View className="flex-row flex-wrap">
        {tags.map((tag) => (
          <TouchableOpacity
            key={tag.id}
            onPress={() => handleTagToggle(tag.value)}
            className={`p-3 rounded-lg m-1 border-2 ${
              selectedTags.includes(tag.value)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white'
            }`}
          >
            <Text className={`font-medium ${
              selectedTags.includes(tag.value) ? 'text-blue-700' : 'text-gray-700'
            }`}>
              {tag.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        onPress={handleSave}
        className="bg-blue-500 py-3 rounded-lg mt-6"
      >
        <Text className="text-white text-center font-medium">Salvar Tags</Text>
      </TouchableOpacity>
    </View>
  );
}
```

### **4. EXIBIÇÃO DE PRODUTOS COM CATEGORIAS**
```typescript
// apps/mobile/components/ProductCard.tsx
interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    images: string[];
    gender: 'masculino' | 'feminino' | 'unisex';
    category: string;
    subcategory: string;
  };
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const getCategoryLabel = (value: string) => {
    // Buscar label da categoria
    const categoryMap = {
      'camisetas-tops': 'Camisetas e Tops',
      'blusas-camisas': 'Blusas e Camisas',
      'calcados': 'Calçados',
      // ... outras categorias
    };
    return categoryMap[value] || value;
  };

  const getSubcategoryLabel = (value: string) => {
    // Buscar label da subcategoria
    const subcategoryMap = {
      'camiseta': 'Camiseta',
      'tenis': 'Tênis',
      'jeans': 'Jeans',
      // ... outras subcategorias
    };
    return subcategoryMap[value] || value;
  };

  return (
    <View className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <Image
        source={{ uri: product.images[0] }}
        className="w-full h-48 rounded-lg mb-3"
      />
      
      <Text className="text-lg font-semibold mb-2">{product.name}</Text>
      
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-2xl font-bold text-green-600">
          R$ {product.price.toFixed(2)}
        </Text>
        <View className={`px-2 py-1 rounded-full ${
          product.gender === 'masculino' ? 'bg-blue-100' :
          product.gender === 'feminino' ? 'bg-pink-100' :
          'bg-gray-100'
        }`}>
          <Text className={`text-xs font-medium ${
            product.gender === 'masculino' ? 'text-blue-700' :
            product.gender === 'feminino' ? 'text-pink-700' :
            'text-gray-700'
          }`}>
            {product.gender.toUpperCase()}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center">
        <Text className="text-sm text-gray-600">
          {getCategoryLabel(product.category)} • {getSubcategoryLabel(product.subcategory)}
        </Text>
      </View>
    </View>
  );
};
```

---

## ⚠️ **RISCOS E MITIGAÇÕES**

### **Riscos Identificados**
1. **Produtos podem perder tags** durante migração
   - **Mitigação:** Backup completo e migração cuidadosa

2. **Interface pode quebrar** temporariamente
   - **Mitigação:** Manter compatibilidade durante transição

3. **Filtros podem não funcionar** até correção
   - **Mitigação:** Testes extensivos antes do deploy

### **Plano de Rollback**
1. **Restaurar backup** se necessário
2. **Reverter código** para versão anterior
3. **Restaurar banco** do backup

---

## 📅 **CRONOGRAMA ESTIMADO**

| Fase | Duração | Atividades |
|------|---------|------------|
| **Fase 1** | 30min | Backup e preparação |
| **Fase 2** | 1h30min | Migração de dados (20 tags lojas + 14 categorias + subcategorias) |
| **Fase 3** | 3h | Atualização do código frontend (hooks, telas, tipos) |
| **Fase 4** | 1h | Testes e validação completa |
| **Total** | **6h** | **Implementação completa** |

---

## 🔧 **CORREÇÕES NECESSÁRIAS NO FRONTEND**

### **1. ARQUIVOS QUE PRECISAM SER ATUALIZADOS**

#### **A. Hooks (2 arquivos)**
- ✅ **`apps/mobile/hooks/use-seller-tags.ts`** - Já funciona, apenas limpar cache
- ✅ **`apps/mobile/hooks/use-public-seller.ts`** - Já funciona, apenas limpar cache

#### **B. Telas (4 arquivos)**
- ✅ **`apps/mobile/app/sellers/index.tsx`** - Exibe tags dos vendedores
- ✅ **`apps/mobile/app/seller/[sellerId].tsx`** - Perfil do vendedor com tags
- ✅ **`apps/mobile/app/seller-dashboard/settings/index.tsx`** - Configurações de tags
- ✅ **`apps/mobile/app/seller-signup.tsx`** - Cadastro com seleção de tags

#### **C. Tipos (1 arquivo)**
- ✅ **`apps/mobile/mock/types/seller.ts`** - Interface Seller com tags

### **2. AÇÕES NECESSÁRIAS**

#### **A. Limpeza de Cache**
```typescript
// Em todos os hooks que usam seller_tags
queryClient.invalidateQueries(["seller-tags"]);
queryClient.invalidateQueries(["seller-profile-tags"]);
queryClient.invalidateQueries(["public-sellers-list"]);
```

#### **B. Atualização de Constantes**
```typescript
// Atualizar getTagStyle() para as 20 novas tags
const getTagStyle = (tagValue: string) => {
  const tagStyles = {
    'casual': { color: 'text-blue-700', backgroundColor: 'bg-blue-50 border-blue-200' },
    'streetwear': { color: 'text-gray-700', backgroundColor: 'bg-gray-50 border-gray-200' },
    // ... 18 outras tags
  };
  return tagStyles[tagValue] || { color: 'text-gray-700', backgroundColor: 'bg-gray-50 border-gray-200' };
};
```

#### **C. Validação de Dados**
```typescript
// Verificar se as tags existem antes de exibir
const validTags = seller.tags?.filter(tag => 
  tag && tag.value && tag.label
) || [];
```

### **3. TESTES NECESSÁRIOS**

#### **A. Testes de Interface**
- [ ] Tags aparecem corretamente na lista de vendedores
- [ ] Tags aparecem no perfil do vendedor
- [ ] Seleção de tags funciona no cadastro
- [ ] Filtros por tags funcionam

#### **B. Testes de Dados**
- [ ] Hook `useSellerTags` retorna 20 tags
- [ ] Hook `usePublicSeller` carrega tags corretamente
- [ ] Cache é limpo após migração
- [ ] Dados são consistentes entre telas

---

## ✅ **CHECKLIST DE IMPLEMENTAÇÃO**

### **Pré-Implementação**
- [ ] Backup do banco de dados
- [ ] Lista de tags de produtos definida
- [ ] Ambiente de teste preparado
- [ ] Plano de rollback definido

### **Implementação**
- [ ] Criar tabela product_tags
- [ ] Migrar dados para product_tags
- [ ] Atualizar seller_tags com novas tags
- [ ] Atualizar constantes do frontend
- [ ] Criar hooks para product_tags
- [ ] Atualizar referências no código

### **Pós-Implementação**
- [ ] Testes de funcionalidade
- [ ] Testes de dados
- [ ] Validação de performance
- [ ] Documentação atualizada
- [ ] Deploy em produção

---

## 🎯 **RESULTADO ESPERADO**

Após a implementação:
- ✅ **20 tags de lojas** funcionando perfeitamente (Casual, Streetwear, Alfaiataria, etc.)
- ✅ **14 categorias de produtos** organizadas (Camisetas, Blusas, Calçados, etc.)
- ✅ **Subcategorias dinâmicas** com filtros por gênero
- ✅ **Filtros de lojas** funcionais por estilo
- ✅ **Filtros de produtos** funcionais por categoria e gênero
- ✅ **Sistema hierárquico** completo e lógico
- ✅ **Produtos unisex** com acesso a todas as opções
- ✅ **Produtos específicos** com filtros inteligentes
- ✅ **Manutenção** facilitada
- ✅ **Zero quebras** no sistema existente

---

## 🚀 **GUIA DE EXECUÇÃO PASSO A PASSO**

### **PRÉ-REQUISITOS**
- [ ] Backup completo do banco de dados
- [ ] Ambiente de desenvolvimento configurado
- [ ] Acesso ao Supabase
- [ ] Código do projeto atualizado

### **EXECUÇÃO AUTOMÁTICA**

#### **PASSO 1: BACKUP E PREPARAÇÃO (5 min)**
```bash
# 1. Fazer backup do banco
psql -h [HOST] -U [USER] -d [DATABASE] -c "
CREATE TABLE backup_products AS SELECT * FROM products;
CREATE TABLE backup_seller_tags AS SELECT * FROM seller_tags;
CREATE TABLE backup_seller_profile_tags AS SELECT * FROM seller_profile_tags;
"

# 2. Verificar backup
psql -h [HOST] -U [USER] -d [DATABASE] -c "
SELECT COUNT(*) FROM backup_products;
SELECT COUNT(*) FROM backup_seller_tags;
SELECT COUNT(*) FROM backup_seller_profile_tags;
"
```

#### **PASSO 2: MIGRAÇÃO DO BANCO (15 min)**
```bash
# 1. Executar script de migração
psql -h [HOST] -U [USER] -d [DATABASE] -f migration_complete.sql

# 2. Verificar migração
psql -h [HOST] -U [USER] -d [DATABASE] -c "
SELECT COUNT(*) FROM product_categories; -- Deve retornar 14
SELECT COUNT(*) FROM product_subcategories; -- Deve retornar 112
SELECT COUNT(*) FROM seller_tags; -- Deve retornar 16
"
```

#### **PASSO 3: ATUALIZAÇÃO DO CÓDIGO (30 min)**
```bash
# 1. Criar arquivos de constantes
touch apps/mobile/constants/product-categories.ts
touch apps/mobile/constants/product-subcategories.ts

# 2. Criar hooks
touch apps/mobile/hooks/use-product-categories.ts
touch apps/mobile/hooks/use-product-subcategories.ts

# 3. Criar componente
touch apps/mobile/components/ProductCategorySelector.tsx

# 4. Atualizar arquivos existentes
# - apps/mobile/constants/seller-tags.ts
# - apps/mobile/hooks/use-seller-tags.ts
```

#### **PASSO 4: TESTES E VALIDAÇÃO (10 min)**
```bash
# 1. Testar hooks
npm run test -- --testPathPattern="use-product-categories"
npm run test -- --testPathPattern="use-product-subcategories"

# 2. Testar componente
npm run test -- --testPathPattern="ProductCategorySelector"

# 3. Testar integração
npm run test -- --testPathPattern="integration"
```

### **VERIFICAÇÃO FINAL**
- [ ] ✅ 20 tags de lojas funcionando
- [ ] ✅ 14 categorias de produtos funcionando  
- [ ] ✅ 112 subcategorias funcionando
- [ ] ✅ Filtros por gênero funcionando
- [ ] ✅ Componente de seleção funcionando
- [ ] ✅ Formulários atualizados
- [ ] ✅ Busca de produtos funcionando
- [ ] ✅ Zero erros no console
- [ ] ✅ Performance mantida

### **ROLLBACK EM CASO DE ERRO**
```bash
# Executar script de rollback
psql -h [HOST] -U [USER] -d [DATABASE] -f rollback.sql

# Verificar restauração
psql -h [HOST] -U [USER] -d [DATABASE] -c "
SELECT COUNT(*) FROM products;
SELECT COUNT(*) FROM seller_tags;
"
```

---

## 📋 **CHECKLIST FINAL DE IMPLEMENTAÇÃO**

### **BANCO DE DADOS**
- [ ] ✅ Backup criado
- [ ] ✅ Tabelas criadas (product_categories, product_subcategories, product_category_relations)
- [ ] ✅ 14 categorias inseridas
- [ ] ✅ 112 subcategorias inseridas
- [ ] ✅ 20 tags de lojas inseridas
- [ ] ✅ RLS configurado
- [ ] ✅ Índices criados

### **CÓDIGO FRONTEND**
- [ ] ✅ Hooks criados (use-product-categories, use-product-subcategories)
- [ ] ✅ Componente ProductCategorySelector criado
- [ ] ✅ Constantes atualizadas
- [ ] ✅ Formulários atualizados
- [ ] ✅ Filtros implementados
- [ ] ✅ Integração com Supabase

### **TESTES**
- [ ] ✅ Testes unitários passando
- [ ] ✅ Testes de integração passando
- [ ] ✅ Testes de performance passando
- [ ] ✅ Testes de usabilidade passando

### **DEPLOY**
- [ ] ✅ Código commitado
- [ ] ✅ Deploy em staging
- [ ] ✅ Testes em staging
- [ ] ✅ Deploy em produção
- [ ] ✅ Monitoramento ativo

---

## 🎯 **RESULTADO FINAL ESPERADO**

Após a implementação completa:

### **FUNCIONALIDADES**
- ✅ **Sistema de tags hierárquico** funcionando perfeitamente
- ✅ **Filtros inteligentes** por gênero, categoria e subcategoria
- ✅ **Interface intuitiva** em 3 etapas para seleção
- ✅ **Performance otimizada** com queries eficientes
- ✅ **Zero quebras** no sistema existente

### **DADOS**
- ✅ **20 tags de lojas** (Casual, Streetwear, Alfaiataria, etc.)
- ✅ **14 categorias de produtos** (Camisetas, Blusas, Calçados, etc.)
- ✅ **112 subcategorias** organizadas hierarquicamente
- ✅ **Filtros por gênero** funcionando corretamente

### **EXPERIÊNCIA DO USUÁRIO**
- ✅ **Criação de produtos** simplificada e intuitiva
- ✅ **Busca e filtros** precisos e rápidos
- ✅ **Configuração de loja** fácil e clara
- ✅ **Navegação fluida** sem erros

---

*Documento criado em: [DATA ATUAL]*
*Versão: 2.0 - COMPLETA E FUNCIONAL*
*Status: ✅ PRONTO PARA IMPLEMENTAÇÃO*
