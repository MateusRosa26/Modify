# 📏 Plano de Implementação: Sistema de Tabelas de Tamanho Vinculadas a Categorias

## 🎯 Objetivo

Implementar um sistema inteligente onde cada categoria de produto tenha suas próprias tabelas de tamanho específicas, permitindo que vendedores selecionem automaticamente os tamanhos apropriados baseados na categoria escolhida, além de oferecer flexibilidade para criação de tabelas personalizadas.

## 📋 Análise da Estrutura Atual

### 🗄️ Banco de Dados - Estrutura Existente

#### Tabela `size_tables` (Atual)
```sql
- id: uuid (PK)
- seller_id: uuid (FK para seller_profiles)
- name: varchar (nome da tabela)
- type: varchar ('standard' | 'custom')
- fit_type: varchar ('regular' | 'slim' | 'oversized' | 'custom')
- is_default: boolean
- sizes: jsonb (array de tamanhos com medidas)
- description: text
- region: varchar ('BR' | 'US' | 'EU' | 'GLOBAL')
- gender: varchar ('MASCULINO' | 'FEMININO' | 'UNISEX')
- category_types: text[] (array de tipos de categoria)
- is_verified: boolean
- usage_count: integer
- last_used_at: timestamp
- standard_id: uuid (FK para size_standards)
```

#### Tabela `categories` (Atual)
```sql
- id: uuid (PK)
- name: varchar
- slug: varchar
- description: text
- parent_id: uuid (FK para categories - hierarquia)
- category_type: enum ('CLOTHING', 'ACCESSORIES', 'FOOTWEAR', 'BAGS', 'JEWELRY', 'HOME')
- has_sizes: boolean
- size_chart: json (mapeamentos customizados)
- is_active: boolean
- is_featured: boolean
```

#### Tabela `size_standards` (Atual)
```sql
- id: uuid (PK)
- name: varchar (ex: 'ISO 8559', 'ABNT NBR 13377')
- region: varchar ('BR' | 'US' | 'EU' | 'GLOBAL')
- category_type: varchar
- gender: varchar
- description: text
- is_active: boolean
```

### 📱 Código Atual - Como Funciona

#### Componentes Principais:
1. **`SizeTableSelector.tsx`** - Seleção de tabelas de tamanho
2. **`CategorySelector.tsx`** - Seleção de categorias de produto
3. **`ProductForm.tsx`** - Formulário de criação de produtos
4. **`use-size-tables.ts`** - Hook para gerenciar tabelas de tamanho

#### Fluxo Atual:
1. Vendedor seleciona categoria do produto
2. Vendedor seleciona tabela de tamanho (independente da categoria)
3. Vendedor escolhe tamanhos específicos da tabela selecionada

## 🚀 Implementação Proposta

### **🎯 SISTEMA FLEXÍVEL MULTI-DIMENSIONAL**

Este sistema implementa **4 modos de cadastro** para diferentes perfis de vendedores:

#### **Modo 1: Guiado (Iniciantes)**
- **Fluxo**: Gênero → Categoria → Subcategoria → Tamanhos → Cores → Estoque
- **Interface**: Passo a passo com validações rigorosas
- **Ideal para**: Vendedores novos ou com poucos produtos

#### **Modo 2: Expert (Avançados)**
- **Fluxo**: Configuração direta com todas as opções disponíveis
- **Interface**: Formulário completo com todas as funcionalidades
- **Ideal para**: Vendedores experientes com muitos produtos

#### **Modo 3: Importação (Massa)**
- **Fluxo**: Upload de CSV com configurações pré-definidas
- **Interface**: Validação e preview antes de importar
- **Ideal para**: Vendedores com catálogos grandes (Plus/Pro)

#### **Modo 4: Template (Reutilização)**
- **Fluxo**: Seleção de template → Personalização → Aplicação
- **Interface**: Galeria de templates + editor personalizado
- **Ideal para**: Vendedores com produtos similares

### 1. 📊 Modificações no Banco de Dados

#### 1.1 Nova Tabela: `subcategory_size_tables` (FLEXIBILIDADE POR SUBCATEGORIA)
```sql
CREATE TABLE subcategory_size_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategory_id UUID NOT NULL REFERENCES product_subcategories(id) ON DELETE CASCADE,
  sizes JSONB NOT NULL DEFAULT '[]',
  name VARCHAR(100) NOT NULL,
  description TEXT,
  gender VARCHAR(20) NOT NULL,
  is_default BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES seller_profiles(id),
  UNIQUE(subcategory_id, gender, is_default)
);

-- Índices para performance otimizada
CREATE INDEX idx_subcategory_size_tables_subcategory_id ON subcategory_size_tables(subcategory_id) WHERE is_active = true;
CREATE INDEX idx_subcategory_size_tables_gender ON subcategory_size_tables(subcategory_id, gender) WHERE is_active = true;
CREATE INDEX idx_subcategory_size_tables_default ON subcategory_size_tables(subcategory_id, is_default) WHERE is_active = true;
CREATE INDEX idx_subcategory_size_tables_sort ON subcategory_size_tables(subcategory_id, sort_order) WHERE is_active = true;
```

#### 1.2 Nova Tabela: `category_size_tables` (COMPATIBILIDADE)
```sql
CREATE TABLE category_size_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  sizes JSONB NOT NULL DEFAULT '[]',
  name VARCHAR(100) NOT NULL,
  description TEXT,
  gender VARCHAR(20) NOT NULL,
  is_default BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES seller_profiles(id),
  UNIQUE(category_id, gender, is_default)
);

-- Índices para performance otimizada
CREATE INDEX idx_category_size_tables_category_id ON category_size_tables(category_id) WHERE is_active = true;
CREATE INDEX idx_category_size_tables_gender ON category_size_tables(category_id, gender) WHERE is_active = true;
CREATE INDEX idx_category_size_tables_default ON category_size_tables(category_id, is_default) WHERE is_active = true;
CREATE INDEX idx_category_size_tables_sort ON category_size_tables(category_id, sort_order) WHERE is_active = true;

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_category_size_tables_updated_at 
    BEFORE UPDATE ON category_size_tables 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

#### 1.3 Nova Tabela: `size_color_matrix` (MATRIZ TAMANHO+COR)
```sql
CREATE TABLE size_color_matrix (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  size_table_id UUID NOT NULL REFERENCES size_tables(id) ON DELETE CASCADE,
  color_id UUID NOT NULL REFERENCES standard_colors(id) ON DELETE CASCADE,
  is_available BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(size_table_id, color_id)
);

-- Índices para performance
CREATE INDEX idx_size_color_matrix_size_table ON size_color_matrix(size_table_id) WHERE is_available = true;
CREATE INDEX idx_size_color_matrix_color ON size_color_matrix(color_id) WHERE is_available = true;
CREATE INDEX idx_size_color_matrix_sort ON size_color_matrix(size_table_id, sort_order) WHERE is_available = true;
```

#### 1.4 Nova Tabela: `size_table_templates` (SISTEMA DE TEMPLATES)
```sql
CREATE TABLE size_table_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  template_type VARCHAR(20) NOT NULL, -- 'size_color', 'size_only', 'color_only', 'simple'
  size_table_config JSONB NOT NULL,
  color_matrix_config JSONB DEFAULT '{}',
  category_id UUID REFERENCES product_categories(id),
  subcategory_id UUID REFERENCES product_subcategories(id),
  is_public BOOLEAN DEFAULT false,
  usage_count INTEGER DEFAULT 0,
  created_by UUID REFERENCES seller_profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Constraints para validação
  CONSTRAINT valid_template_type CHECK (template_type IN ('size_color', 'size_only', 'color_only', 'simple'))
);

-- Índices para performance
CREATE INDEX idx_size_table_templates_type ON size_table_templates(template_type);
CREATE INDEX idx_size_table_templates_category ON size_table_templates(category_id);
CREATE INDEX idx_size_table_templates_subcategory ON size_table_templates(subcategory_id);
CREATE INDEX idx_size_table_templates_public ON size_table_templates(is_public) WHERE is_public = true;
CREATE INDEX idx_size_table_templates_usage ON size_table_templates(usage_count DESC);
```

#### 1.5 Modificação na Tabela `size_tables` (SISTEMA FLEXÍVEL + TABELAS PERSONALIZADAS)
```sql
-- Adicionar colunas para sistema flexível e rastreabilidade
ALTER TABLE size_tables 
ADD COLUMN is_category_specific BOOLEAN DEFAULT false,
ADD COLUMN is_system_default BOOLEAN DEFAULT false,
ADD COLUMN version INTEGER DEFAULT 1,
ADD COLUMN is_archived BOOLEAN DEFAULT false,
ADD COLUMN validation_status VARCHAR(20) DEFAULT 'pending' CHECK (validation_status IN ('pending', 'approved', 'rejected')),
ADD COLUMN validation_notes TEXT,
ADD COLUMN last_validated_at TIMESTAMPTZ,
ADD COLUMN validated_by UUID REFERENCES seller_profiles(id),
-- SISTEMA FLEXÍVEL: Tags e regras de compatibilidade
ADD COLUMN tags TEXT[] DEFAULT '{}',
ADD COLUMN compatibility_rules JSONB DEFAULT '{}',
ADD COLUMN template_id UUID REFERENCES size_table_templates(id),
-- TABELAS PERSONALIZADAS DO VENDEDOR
ADD COLUMN is_custom BOOLEAN DEFAULT false,
ADD COLUMN linked_category_id UUID REFERENCES product_categories(id),
ADD COLUMN linked_gender VARCHAR(20) CHECK (linked_gender IN ('MASCULINO', 'FEMININO', 'UNISEX'));

-- Índices otimizados
CREATE INDEX idx_size_tables_system_default ON size_tables(is_system_default) WHERE is_archived = false;
CREATE INDEX idx_size_tables_category_specific ON size_tables(is_category_specific) WHERE is_archived = false;
CREATE INDEX idx_size_tables_validation ON size_tables(validation_status) WHERE is_archived = false;
CREATE INDEX idx_size_tables_gender_region ON size_tables(gender, region) WHERE is_archived = false;

-- Trigger para updated_at
CREATE TRIGGER update_size_tables_updated_at 
    BEFORE UPDATE ON size_tables 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

#### 1.3 Nova Tabela: `size_table_templates`
```sql
CREATE TABLE size_table_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  category_type VARCHAR(50) NOT NULL,
  gender VARCHAR(20) NOT NULL,
  region VARCHAR(10) NOT NULL DEFAULT 'BR',
  sizes JSONB NOT NULL DEFAULT '[]',
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  is_system_template BOOLEAN DEFAULT false,
  usage_count INTEGER DEFAULT 0,
  created_by UUID REFERENCES seller_profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Constraints para validação
  CONSTRAINT valid_gender CHECK (gender IN ('MASCULINO', 'FEMININO', 'UNISSEX')),
  CONSTRAINT valid_region CHECK (region IN ('BR', 'US', 'EU', 'GLOBAL')),
  CONSTRAINT valid_sizes_json CHECK (jsonb_typeof(sizes) = 'array')
);

-- Índices para performance
CREATE INDEX idx_size_table_templates_category_gender ON size_table_templates(category_type, gender) WHERE is_active = true;
CREATE INDEX idx_size_table_templates_system ON size_table_templates(is_system_template) WHERE is_active = true;
CREATE INDEX idx_size_table_templates_usage ON size_table_templates(usage_count DESC) WHERE is_active = true;

-- Trigger para updated_at
CREATE TRIGGER update_size_table_templates_updated_at 
    BEFORE UPDATE ON size_table_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 2. 🎨 Categorias Definidas para Implementação

#### 2.1 Categorias Principais (14 categorias)
```typescript
const PRODUCT_CATEGORIES = [
  'Camisetas e Tops',
  'Blusas e Camisas', 
  'Casacos e Jaquetas',
  'Calças',
  'Shorts e Bermudas',
  'Calçados',
  'Vestidos',
  'Saias',
  'Macacões',
  'Praia',
  'Bolsas e Acessórios',
  'Íntima e Homewear',
  'Infantil',
  'Moda Pet'
];
```

#### 2.2 Tabelas de Tamanho por Categoria

**Camisetas e Tops:**

*Masculino e Unissex:*
- **PP:** Torax 80-84cm, Comprimento 70-72cm, Ombro a Ombro 42-44cm
- **P:** Torax 88-92cm, Comprimento 72-74cm, Ombro a Ombro 44-46cm
- **M:** Torax 96-100cm, Comprimento 74-76cm, Ombro a Ombro 46-48cm
- **G:** Torax 104-108cm, Comprimento 76-78cm, Ombro a Ombro 48-50cm
- **GG:** Torax 112-116cm, Comprimento 78-80cm, Ombro a Ombro 50-52cm
- **XG:** Torax 120-124cm, Comprimento 80-82cm, Ombro a Ombro 52-54cm

*Feminino:*
- **PP:** Busto 78-82cm, Comprimento 58-60cm, Ombro a Ombro 35-37cm
- **P:** Busto 84-88cm, Comprimento 60-62cm, Ombro a Ombro 36-38cm
- **M:** Busto 92-96cm, Comprimento 62-64cm, Ombro a Ombro 37-39cm
- **G:** Busto 100-104cm, Comprimento 64-66cm, Ombro a Ombro 38-40cm
- **GG:** Busto 107-111cm, Comprimento 66-68cm, Ombro a Ombro 39-41cm

**Blusas e Camisas:**

*Camisas - Masculino e Unissex (Numeração N1-N6):*
- **N1:** Comprimento 74-76cm, Pescoço 37-38cm, Torax 90-96cm, Cintura 78-84cm
- **N2:** Comprimento 76-78cm, Pescoço 39-40cm, Torax 96-102cm, Cintura 84-90cm
- **N3:** Comprimento 78-80cm, Pescoço 41-42cm, Torax 102-108cm, Cintura 90-96cm
- **N4:** Comprimento 80-82cm, Pescoço 43-44cm, Torax 108-114cm, Cintura 96-102cm
- **N5:** Comprimento 82-84cm, Pescoço 45-46cm, Torax 114-120cm, Cintura 102-108cm
- **N6:** Comprimento 84-86cm, Pescoço 47-48cm, Torax 120-126cm, Cintura 108-114cm

*Blusas - Feminino:*
- **PP:** Comprimento 58-60cm, Busto 78-82cm, Cintura 60-64cm, Quadril 88-92cm
- **P:** Comprimento 60-62cm, Busto 84-88cm, Cintura 66-70cm, Quadril 94-98cm
- **M:** Comprimento 62-64cm, Busto 92-96cm, Cintura 74-78cm, Quadril 102-106cm
- **G:** Comprimento 64-66cm, Busto 100-104cm, Cintura 82-86cm, Quadril 110-114cm
- **GG:** Comprimento 66-68cm, Busto 107-111cm, Cintura 90-94cm, Quadril 117-121cm

**Calçados:**

*Masculino, Feminino e Unissex:*
- **BR 33:** Comprimento do pé 20.8-21.3cm
- **BR 34:** Comprimento do pé 21.4-22cm
- **BR 35:** Comprimento do pé 22.1-22.7cm
- **BR 36:** Comprimento do pé 22.8-23.5cm
- **BR 37:** Comprimento do pé 23.6-24.2cm
- **BR 38:** Comprimento do pé 24.3-25cm
- **BR 39:** Comprimento do pé 25.1-25.7cm
- **BR 40:** Comprimento do pé 25.8-26.6cm
- **BR 41:** Comprimento do pé 26.7-27.3cm
- **BR 42:** Comprimento do pé 27.4-28.2cm
- **BR 43:** Comprimento do pé 28.3-29cm
- **BR 44:** Comprimento do pé 29.1-30cm
- **BR 45:** Comprimento do pé 30.1-30.9cm
- **BR 46:** Comprimento do pé 31-31.7cm

**Vestidos:**

*Feminino:*
- **PP:** Busto 78-82cm, Cintura 60-64cm, Quadril 88-92cm
- **P:** Busto 84-88cm, Cintura 66-70cm, Quadril 94-98cm
- **M:** Busto 92-96cm, Cintura 74-78cm, Quadril 102-106cm
- **G:** Busto 100-104cm, Cintura 82-86cm, Quadril 110-114cm
- **GG:** Busto 107-111cm, Cintura 90-94cm, Quadril 117-121cm

**Calças:**

*Masculino e Unissex:*
- **PP:** Cintura 68-72cm, Quadril 88-92cm, Comprimento 100-102cm, Coxa 58-60cm
- **P:** Cintura 72-76cm, Quadril 92-96cm, Comprimento 102-104cm, Coxa 60-62cm
- **M:** Cintura 76-80cm, Quadril 96-100cm, Comprimento 104-106cm, Coxa 62-64cm
- **G:** Cintura 80-84cm, Quadril 100-104cm, Comprimento 106-108cm, Coxa 64-66cm
- **GG:** Cintura 84-88cm, Quadril 104-108cm, Comprimento 108-110cm, Coxa 66-68cm
- **XG:** Cintura 88-92cm, Quadril 108-112cm, Comprimento 110-112cm, Coxa 68-70cm

*Feminino:*
- **PP:** Cintura 60-64cm, Quadril 88-92cm, Comprimento 95-97cm, Coxa 52-54cm
- **P:** Cintura 66-70cm, Quadril 94-98cm, Comprimento 97-99cm, Coxa 54-56cm
- **M:** Cintura 74-78cm, Quadril 102-106cm, Comprimento 99-101cm, Coxa 56-58cm
- **G:** Cintura 82-86cm, Quadril 110-114cm, Comprimento 101-103cm, Coxa 58-60cm
- **GG:** Cintura 90-94cm, Quadril 117-121cm, Comprimento 103-105cm, Coxa 60-62cm
- **XG:** Cintura 98-102cm, Quadril 124-128cm, Comprimento 105-107cm, Coxa 62-64cm

**Shorts e Bermudas:**

*Masculino e Unissex:*
- **PP:** Cintura 72-74cm, Quadril 86-88cm, Coxa 50-52cm
- **P:** Cintura 77-79cm, Quadril 91-93cm, Coxa 53-55cm
- **M:** Cintura 82-84cm, Quadril 96-98cm, Coxa 56-58cm
- **G:** Cintura 85-89cm, Quadril 98-103cm, Coxa 58-60cm
- **GG:** Cintura 93-100cm, Quadril 106-114cm, Coxa 62-64cm
- **XG:** Cintura 101-108cm, Quadril 115-122cm, Coxa 66-68cm

*Feminino:*
- **BR 32:** Cintura 58-62cm, Quadril 84-88cm, Coxa 50-52cm
- **BR 34:** Cintura 62-66cm, Quadril 88-92cm, Coxa 52-54cm
- **BR 36:** Cintura 66-70cm, Quadril 92-96cm, Coxa 54-56cm
- **BR 38:** Cintura 70-74cm, Quadril 96-100cm, Coxa 56-58cm
- **BR 40:** Cintura 74-78cm, Quadril 100-104cm, Coxa 58-60cm
- **BR 42:** Cintura 78-82cm, Quadril 104-108cm, Coxa 60-62cm
- **BR 44:** Cintura 82-86cm, Quadril 108-112cm, Coxa 62-64cm
- **BR 46:** Cintura 86-90cm, Quadril 112-116cm, Coxa 64-66cm
- **BR 48:** Cintura 90-94cm, Quadril 116-120cm, Coxa 66-68cm

**Casacos e Jaquetas:**

*Masculino e Unissex:*
- **PP:** Torax 80-84cm, Comprimento 71-74cm, Ombro a Ombro 43-45cm
- **P:** Torax 88-92cm, Comprimento 73-76cm, Ombro a Ombro 45-47cm
- **M:** Torax 96-100cm, Comprimento 75-78cm, Ombro a Ombro 47-49cm
- **G:** Torax 104-108cm, Comprimento 77-80cm, Ombro a Ombro 49-51cm
- **GG:** Torax 112-116cm, Comprimento 79-82cm, Ombro a Ombro 51-53cm
- **XG:** Torax 120-124cm, Comprimento 81-84cm, Ombro a Ombro 53-55cm

*Feminino:*
- **PP:** Busto 78-82cm, Comprimento 60-62cm, Ombro a Ombro 36-38cm
- **P:** Busto 84-88cm, Comprimento 62-64cm, Ombro a Ombro 37-39cm
- **M:** Busto 92-96cm, Comprimento 64-66cm, Ombro a Ombro 38-40cm
- **G:** Busto 100-104cm, Comprimento 66-68cm, Ombro a Ombro 39-41cm
- **GG:** Busto 107-111cm, Comprimento 68-70cm, Ombro a Ombro 40-42cm
- **XG:** Busto 114-118cm, Comprimento 70-72cm, Ombro a Ombro 41-43cm

**Saias:**

*Feminino:*
- **PP:** Cintura 60-64cm, Quadril 88-92cm
- **P:** Cintura 66-70cm, Quadril 94-98cm
- **M:** Cintura 74-78cm, Quadril 102-106cm
- **G:** Cintura 82-86cm, Quadril 110-114cm
- **GG:** Cintura 90-94cm, Quadril 117-121cm

**Macacões:**

*Masculino e Unissex:*
- **PP:** Torax 80-88cm, Cintura 65-73cm, Quadril 80-88cm
- **P:** Torax 88-96cm, Cintura 73-81cm, Quadril 88-96cm
- **M:** Torax 96-104cm, Cintura 81-89cm, Quadril 96-104cm
- **G:** Torax 104-112cm, Cintura 89-97cm, Quadril 104-112cm
- **GG:** Torax 112-124cm, Cintura 97-109cm, Quadril 112-124cm

*Feminino:*
- **PP:** Busto 78-82cm, Cintura 60-64cm, Quadril 88-92cm
- **P:** Busto 84-88cm, Cintura 66-70cm, Quadril 94-98cm
- **M:** Busto 92-96cm, Cintura 74-78cm, Quadril 102-106cm
- **G:** Busto 100-104cm, Cintura 82-86cm, Quadril 110-114cm
- **GG:** Busto 107-111cm, Cintura 90-94cm, Quadril 117-121cm

**Praia:**

*Feminino:*
- **PP:** Busto 78-82cm, Cintura 60-68cm, Quadril 84-90cm
- **P:** Busto 82-86cm, Cintura 68-76cm, Quadril 90-96cm
- **M:** Busto 87-91cm, Cintura 76-84cm, Quadril 96-104cm
- **G:** Busto 92-96cm, Cintura 84-92cm, Quadril 104-112cm
- **GG:** Busto 97-101cm, Cintura 92-100cm, Quadril 112-120cm

*Masculino:*
- **P:** Cintura 76-80cm
- **M:** Cintura 84-88cm
- **G:** Cintura 92-96cm
- **GG:** Cintura 100-104cm

**Bolsas e Acessórios:**

*Unissex (Cintos):*
- **P:** Cintura 76-84cm
- **M:** Cintura 85-94cm
- **G:** Cintura 95-104cm
- **GG:** Cintura 105-114cm

*Unissex (Anéis):*
- **8:** Circunferência do dedo 4.8-5.0cm
- **10:** Circunferência do dedo 5.0-5.2cm
- **12:** Circunferência do dedo 5.2-5.2cm
- **14:** Circunferência do dedo 5.4-5.6cm
- **16:** Circunferência do dedo 5.6-5.8cm
- **18:** Circunferência do dedo 5.8-6.0cm
- **20:** Circunferência do dedo 6.0-6.2cm
- **22:** Circunferência do dedo 6.2-6.4cm
- **24:** Circunferência do dedo 6.4-6.6cm
- **26:** Circunferência do dedo 6.6-6.8cm
- **28:** Circunferência do dedo 6.8-7.0cm

*Nota: Apenas cintos e anéis possuem tabelas de tamanho. Outros acessórios não possuem sistema de tamanhos padronizado.*

### **🎯 SUBCATEGORIAS COM TABELAS ESPECÍFICAS**

#### **Camisa de Time (Subcategoria de Camisas)**

**Masculino e Unissex:**
- **PP:** Torax 80-84cm, Comprimento 70-72cm, Ombro a Ombro 42-44cm
- **P:** Torax 88-92cm, Comprimento 72-74cm, Ombro a Ombro 44-46cm
- **M:** Torax 96-100cm, Comprimento 74-76cm, Ombro a Ombro 46-48cm
- **G:** Torax 104-108cm, Comprimento 76-78cm, Ombro a Ombro 48-50cm
- **GG:** Torax 112-116cm, Comprimento 78-80cm, Ombro a Ombro 50-52cm
- **XG:** Torax 120-124cm, Comprimento 80-82cm, Ombro a Ombro 52-54cm

**Feminino:**
- **PP:** Busto 78-82cm, Comprimento 58-60cm, Ombro a Ombro 35-37cm
- **P:** Busto 84-88cm, Comprimento 60-62cm, Ombro a Ombro 36-38cm
- **M:** Busto 92-96cm, Comprimento 62-64cm, Ombro a Ombro 37-39cm
- **G:** Busto 100-104cm, Comprimento 64-66cm, Ombro a Ombro 38-40cm
- **GG:** Busto 107-111cm, Comprimento 66-68cm, Ombro a Ombro 39-41cm

*Nota: Camisa de Time é uma subcategoria específica que possui tabelas próprias, diferentes das camisetas regulares. As medidas são específicas para uniformes esportivos.*

#### **Cinto (Subcategoria de Acessórios)**

**Unissex:**
- **P:** Cintura 76-84cm
- **M:** Cintura 85-94cm
- **G:** Cintura 95-104cm
- **GG:** Cintura 105-114cm

#### **Anéis (Subcategoria de Acessórios)**

**Unissex:**
- **8:** Circunferência do dedo 4.8-5.0cm
- **10:** Circunferência do dedo 5.0-5.2cm
- **12:** Circunferência do dedo 5.2-5.4cm
- **14:** Circunferência do dedo 5.4-5.6cm
- **16:** Circunferência do dedo 5.6-5.8cm
- **18:** Circunferência do dedo 5.8-6.0cm
- **20:** Circunferência do dedo 6.0-6.2cm
- **22:** Circunferência do dedo 6.2-6.4cm
- **24:** Circunferência do dedo 6.4-6.6cm
- **26:** Circunferência do dedo 6.6-6.8cm
- **28:** Circunferência do dedo 6.8-7.0cm

#### **Cueca (Subcategoria de Roupas Íntimas)**

**Masculino:**
- **PP:** Cintura 60-68cm, Quadril 84-90cm
- **P:** Cintura 68-76cm, Quadril 90-96cm
- **M:** Cintura 76-84cm, Quadril 96-104cm
- **G:** Cintura 84-92cm, Quadril 104-112cm
- **GG:** Cintura 92-100cm, Quadril 112-120cm

#### **Meia (Subcategoria de Roupas Íntimas)**

**Unissex:**
- **BR 33-36:** Comprimento do pé 20.8-23.5cm
- **BR 37-39:** Comprimento do pé 23.6-25.7cm
- **BR 40-42:** Comprimento do pé 25.8-28.2cm
- **BR 43-46:** Comprimento do pé 28.3-31.7cm

*Nota: Essas subcategorias possuem tabelas específicas de tamanho, diferentes das categorias principais.*

#### **Tabela Geral para Roupas Íntimas e Homewear (Masculino, Unisex e Feminina)**

**Masculino e Unissex:**
- **PP:** Tórax 82-88cm, Cintura 70-76cm, Quadril 86-92cm
- **P:** Tórax 88-94cm, Cintura 82-90cm, Quadril 98-104cm
- **M:** Tórax 94-100cm, Cintura 82-90cm, Quadril 98-104cm
- **G:** Tórax 100-106cm, Cintura 90-98cm, Quadril 104-110cm
- **GG:** Tórax 106-114cm, Cintura 98-106cm, Quadril 110-118cm

#### **Tabela Geral para Roupas Íntimas e Homewear (Feminino)**

**Feminino:**
- **PP:** Busto 78-84cm, Cintura 58-64cm, Quadril 84-90cm
- **P:** Busto 84-90cm, Cintura 66-70cm, Quadril 90-96cm
- **M:** Busto 90-96cm, Cintura 70-78cm, Quadril 96-104cm
- **G:** Busto 100-104cm, Cintura 78-86cm, Quadril 104-112cm
- **GG:** Busto 107-112cm, Cintura 86-96cm, Quadril 112-122cm

*Nota: Estas tabelas serão usadas para subcategorias que não possuem tabelas específicas, como Pijama, Roupão, Body, etc.*

**Infantil:**

*Unissex (por idade):*
- **2 anos:** Busto 52-54cm, Cintura 51-52cm, Quadril 53-56cm
- **4 anos:** Busto 54-58cm, Cintura 52-56cm, Quadril 56-60cm
- **6 anos:** Busto 58-62cm, Cintura 56-60cm, Quadril 60-64cm
- **8 anos:** Busto 62-66cm, Cintura 60-62cm, Quadril 64-68cm
- **10 anos:** Busto 69-74cm, Cintura 60-62cm, Quadril 72-76cm
- **12 anos:** Busto 74-78cm, Cintura 62-64cm, Quadril 76-80cm

**Moda Pet:**
- *Aguardando tabelas específicas*

### 3. 🔒 Validação e Segurança

#### 3.1 Validação de Dados
```sql
-- Função para validar medidas de tamanho
CREATE OR REPLACE FUNCTION validate_size_measurements(sizes_json JSONB)
RETURNS BOOLEAN AS $$
DECLARE
    size_item JSONB;
    measurements JSONB;
    measurement_key TEXT;
    min_val NUMERIC;
    max_val NUMERIC;
BEGIN
    -- Verificar se é um array válido
    IF jsonb_typeof(sizes_json) != 'array' THEN
        RETURN FALSE;
    END IF;
    
    -- Validar cada tamanho
    FOR size_item IN SELECT * FROM jsonb_array_elements(sizes_json)
    LOOP
        -- Verificar se tem size e measurements
        IF NOT (size_item ? 'size' AND size_item ? 'measurements') THEN
            RETURN FALSE;
        END IF;
        
        measurements := size_item->'measurements';
        
        -- Validar cada medida
        FOR measurement_key IN SELECT jsonb_object_keys(measurements)
        LOOP
            -- Verificar se tem min e max
            IF NOT (measurements ? (measurement_key || '_min') AND measurements ? (measurement_key || '_max')) THEN
                RETURN FALSE;
            END IF;
            
            min_val := (measurements->>(measurement_key || '_min'))::NUMERIC;
            max_val := (measurements->>(measurement_key || '_max'))::NUMERIC;
            
            -- Verificar se min <= max e valores são positivos
            IF min_val IS NULL OR max_val IS NULL OR min_val < 0 OR max_val < 0 OR min_val > max_val THEN
                RETURN FALSE;
            END IF;
        END LOOP;
    END LOOP;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Constraint para validar sizes
ALTER TABLE size_tables 
ADD CONSTRAINT valid_sizes_measurements 
CHECK (validate_size_measurements(sizes));
```

#### 3.2 RLS (Row Level Security)
```sql
-- Habilitar RLS nas tabelas
ALTER TABLE size_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE category_size_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE size_table_templates ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
CREATE POLICY size_tables_policy ON size_tables
    USING (
        is_system_default = true OR 
        seller_id = auth.uid() OR
        (is_category_specific = true AND EXISTS (
            SELECT 1 FROM category_size_tables cst 
            WHERE cst.size_table_id = size_tables.id 
            AND cst.created_by = auth.uid()
        ))
    );

CREATE POLICY category_size_tables_policy ON category_size_tables
    USING (
        created_by = auth.uid() OR
        EXISTS (
            SELECT 1 FROM size_tables st 
            WHERE st.id = category_size_tables.size_table_id 
            AND st.is_system_default = true
        )
    );

CREATE POLICY size_table_templates_policy ON size_table_templates
    USING (
        is_system_template = true OR 
        created_by = auth.uid()
    );
```

#### 3.3 Auditoria e Logs
```sql
-- Tabela de auditoria
CREATE TABLE size_table_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    table_name VARCHAR(50) NOT NULL,
    record_id UUID NOT NULL,
    action VARCHAR(20) NOT NULL,
    old_values JSONB,
    new_values JSONB,
    changed_by UUID REFERENCES seller_profiles(id),
    changed_at TIMESTAMPTZ DEFAULT now(),
    ip_address INET,
    user_agent TEXT
);

-- Trigger de auditoria
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO size_table_audit_log (
        table_name, record_id, action, old_values, new_values, changed_by
    ) VALUES (
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        TG_OP,
        CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP != 'DELETE' THEN to_jsonb(NEW) ELSE NULL END,
        auth.uid()
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Aplicar triggers de auditoria
CREATE TRIGGER size_tables_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON size_tables
    FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
```

### 4. 🔧 Modificações no Código

#### 4.1 Novo Hook: `use-category-size-tables.ts`
```typescript
interface SizeMeasurement {
  [key: string]: {
    min: number;
    max: number;
  };
}

interface SizeItem {
  size: string;
  description: string;
  measurements: SizeMeasurement;
}

interface SizeTable {
  id: string;
  name: string;
  type: 'standard' | 'custom';
  fit_type: 'regular' | 'slim' | 'oversized' | 'custom';
  is_default: boolean;
  is_system_default: boolean;
  sizes: SizeItem[];
  description: string;
  region: string;
  gender: 'MASCULINO' | 'FEMININO' | 'UNISSEX';
  category_types: string[];
  validation_status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

interface CategorySizeTable {
  id: string;
  category_id: string;
  size_table_id: string;
  size_table: SizeTable;
  is_default: boolean;
  sort_order: number;
  is_active: boolean;
}

interface UseCategorySizeTablesReturn {
  sizeTables: CategorySizeTable[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createCustomTable: (data: CreateSizeTableData) => Promise<SizeTable>;
  updateTable: (id: string, data: Partial<SizeTable>) => Promise<void>;
  deleteTable: (id: string) => Promise<void>;
}

interface CreateSizeTableData {
  name: string;
  fit_type: 'regular' | 'slim' | 'oversized' | 'custom';
  sizes: SizeItem[];
  description?: string;
  gender: 'MASCULINO' | 'FEMININO' | 'UNISSEX';
}

export const useCategorySizeTables = (categoryId: string): UseCategorySizeTablesReturn => {
  const [sizeTables, setSizeTables] = useState<CategorySizeTable[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSizeTables = useCallback(async () => {
    if (!categoryId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: fetchError } = await supabase
        .from('category_size_tables')
        .select(`
          *,
          size_table:size_tables(*)
        `)
        .eq('category_id', categoryId)
        .eq('is_active', true)
        .order('is_default', { ascending: false })
        .order('sort_order', { ascending: true });

      if (fetchError) throw fetchError;
      
      setSizeTables(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar tabelas');
      console.error('Error fetching size tables:', err);
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  const createCustomTable = useCallback(async (data: CreateSizeTableData): Promise<SizeTable> => {
    try {
      // Criar tabela de tamanho
      const { data: sizeTable, error: createError } = await supabase
        .from('size_tables')
        .insert({
          name: data.name,
          type: 'custom',
          fit_type: data.fit_type,
          sizes: data.sizes,
          description: data.description,
          gender: data.gender,
          region: 'BR',
          category_types: [categoryId],
          is_category_specific: true,
          validation_status: 'pending'
        })
        .select()
        .single();

      if (createError) throw createError;

      // Vincular à categoria
      const { error: linkError } = await supabase
        .from('category_size_tables')
        .insert({
          category_id: categoryId,
          size_table_id: sizeTable.id,
          is_default: false,
          sort_order: 999
        });

      if (linkError) throw linkError;

      await fetchSizeTables();
      return sizeTable;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao criar tabela';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [categoryId, fetchSizeTables]);

  const updateTable = useCallback(async (id: string, data: Partial<SizeTable>) => {
    try {
      const { error } = await supabase
        .from('size_tables')
        .update(data)
        .eq('id', id);

      if (error) throw error;
      
      await fetchSizeTables();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao atualizar tabela';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [fetchSizeTables]);

  const deleteTable = useCallback(async (id: string) => {
    try {
      // Soft delete - marcar como inativo
      const { error } = await supabase
        .from('category_size_tables')
        .update({ is_active: false })
        .eq('size_table_id', id);

      if (error) throw error;
      
      await fetchSizeTables();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erro ao deletar tabela';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [fetchSizeTables]);

  useEffect(() => {
    fetchSizeTables();
  }, [fetchSizeTables]);

  return {
    sizeTables,
    loading,
    error,
    refetch: fetchSizeTables,
    createCustomTable,
    updateTable,
    deleteTable
  };
};
```

#### 4.2 Modificação no `SizeTableSelector.tsx`
```typescript
import React, { useState, useMemo } from 'react';
import { useCategorySizeTables } from '@/hooks/use-category-size-tables';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Plus, Eye, Edit, Trash2 } from 'lucide-react';

interface SizeTableSelectorProps {
  categoryId: string;
  selectedTableId: string;
  selectedSizes: string[];
  onTableSelect: (table: SizeTable) => void;
  onSizeToggle: (size: string) => void;
  onEditTable?: (table: SizeTable) => void;
  onDeleteTable?: (tableId: string) => void;
  error?: string;
  disabled?: boolean;
}

export const SizeTableSelector: React.FC<SizeTableSelectorProps> = ({
  categoryId,
  selectedTableId,
  selectedSizes,
  onTableSelect,
  onSizeToggle,
  onEditTable,
  onDeleteTable,
  error,
  disabled = false
}) => {
  const { sizeTables, loading, error: hookError, createCustomTable } = useCategorySizeTables(categoryId);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPreview, setShowPreview] = useState<string | null>(null);

  const selectedTable = useMemo(() => 
    sizeTables.find(st => st.size_table.id === selectedTableId)?.size_table,
    [sizeTables, selectedTableId]
  );

  const availableSizes = useMemo(() => 
    selectedTable?.sizes.map(s => s.size) || [],
    [selectedTable]
  );

  const handleTableSelect = (table: SizeTable) => {
    onTableSelect(table);
    // Reset selected sizes when changing table
    selectedSizes.forEach(size => onSizeToggle(size));
  };

  const handleCreateCustomTable = async (data: CreateSizeTableData) => {
    try {
      await createCustomTable(data);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating custom table:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Carregando tabelas de tamanho...</span>
      </div>
    );
  }

  if (hookError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Erro ao carregar tabelas de tamanho: {hookError}
        </AlertDescription>
      </Alert>
    );
  }

  if (sizeTables.length === 0) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground mb-4">
          Nenhuma tabela de tamanho disponível para esta categoria.
        </p>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Criar Tabela Personalizada
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Lista de Tabelas */}
      <div className="grid gap-3">
        {sizeTables.map((categorySizeTable) => {
          const table = categorySizeTable.size_table;
          const isSelected = table.id === selectedTableId;
          
          return (
            <Card 
              key={table.id} 
              className={`cursor-pointer transition-all ${
                isSelected ? 'ring-2 ring-primary' : 'hover:shadow-md'
              }`}
              onClick={() => !disabled && handleTableSelect(table)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">{table.name}</CardTitle>
                    {categorySizeTable.is_default && (
                      <Badge variant="secondary">Padrão</Badge>
                    )}
                    {table.is_system_default && (
                      <Badge variant="outline">Sistema</Badge>
                    )}
                    <Badge variant="outline">{table.gender}</Badge>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowPreview(showPreview === table.id ? null : table.id);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    
                    {table.type === 'custom' && onEditTable && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditTable(table);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                    
                    {table.type === 'custom' && onDeleteTable && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteTable(table.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
                
                {table.description && (
                  <p className="text-sm text-muted-foreground">{table.description}</p>
                )}
              </CardHeader>

              {/* Preview das Medidas */}
              {showPreview === table.id && (
                <CardContent className="pt-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Tamanho</th>
                          {table.sizes[0]?.measurements && 
                            Object.keys(table.sizes[0].measurements).map(measurement => (
                              <th key={measurement} className="text-center p-2">
                                {measurement.replace(/_/g, ' ').toUpperCase()}
                              </th>
                            ))
                          }
                        </tr>
                      </thead>
                      <tbody>
                        {table.sizes.map((sizeItem) => (
                          <tr key={sizeItem.size} className="border-b">
                            <td className="p-2 font-medium">{sizeItem.size}</td>
                            {Object.entries(sizeItem.measurements).map(([key, value]) => (
                              <td key={key} className="text-center p-2">
                                {value.min}-{value.max}cm
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {/* Botão para Criar Tabela Personalizada */}
      <Button 
        variant="outline" 
        onClick={() => setShowCreateModal(true)}
        disabled={disabled}
        className="w-full"
      >
        <Plus className="h-4 w-4 mr-2" />
        Criar Tabela Personalizada
      </Button>

      {/* Seleção de Tamanhos */}
      {selectedTable && (
        <div className="space-y-3">
          <h4 className="font-medium">Selecione os tamanhos disponíveis:</h4>
          <div className="flex flex-wrap gap-2">
            {availableSizes.map((size) => {
              const isSelected = selectedSizes.includes(size);
              return (
                <Button
                  key={size}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => !disabled && onSizeToggle(size)}
                  disabled={disabled}
                >
                  {size}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal de Criação (implementar conforme necessário) */}
      {showCreateModal && (
        <CreateSizeTableModal
          categoryId={categoryId}
          onSubmit={handleCreateCustomTable}
          onClose={() => setShowCreateModal(false)}
        />
      )}
    </div>
  );
};
```

#### 4.3 Modificação no `CategorySelector.tsx`
```typescript
interface CategorySelectorProps {
  selectedMainCategory: string;
  selectedSubcategory: string;
  onSelectCategory: (mainCategoryId: string, subcategoryId?: string) => void;
  onCategoryChange?: (categoryId: string) => void; // NOVO: Callback para mudança de categoria
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}

// Implementação otimizada com debounce
export const CategorySelector: React.FC<CategorySelectorProps> = ({
  selectedMainCategory,
  selectedSubcategory,
  onSelectCategory,
  onCategoryChange,
  placeholder = "Selecione uma categoria",
  error,
  disabled = false
}) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const handleCategorySelect = useCallback(async (mainCategoryId: string, subcategoryId?: string) => {
    setIsLoading(true);
    
    try {
      await onSelectCategory(mainCategoryId, subcategoryId);
      
      // Notificar mudança de categoria para carregar tabelas de tamanho
      if (onCategoryChange) {
        const categoryId = subcategoryId || mainCategoryId;
        onCategoryChange(categoryId);
      }
    } finally {
      setIsLoading(false);
    }
  }, [onSelectCategory, onCategoryChange]);

  // ... resto da implementação
};
```

#### 4.4 Modificação no `ProductForm.tsx`
```typescript
import React, { useState, useEffect, useCallback } from 'react';
import { useCategorySizeTables } from '@/hooks/use-category-size-tables';
import { CategorySelector } from '@/components/CategorySelector';
import { SizeTableSelector } from '@/components/SizeTableSelector';

interface ProductFormData {
  name: string;
  description: string;
  category_id: string;
  subcategory_id?: string;
  size_table_id: string;
  sizes: string[];
  price: number;
  // ... outros campos
}

export const ProductForm: React.FC = () => {
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    category_id: '',
    subcategory_id: '',
    size_table_id: '',
    sizes: [],
    price: 0
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { sizeTables, loading: sizeTablesLoading } = useCategorySizeTables(formData.category_id);

  // Reset form when category changes
  const handleCategoryChange = useCallback((categoryId: string) => {
    setFormData(prev => ({
      ...prev,
      category_id: categoryId,
      subcategory_id: '',
      size_table_id: '',
      sizes: []
    }));
    
    // Clear related errors
    setErrors(prev => ({
      ...prev,
      size_table_id: '',
      sizes: ''
    }));
  }, []);

  const handleSubcategoryChange = useCallback((subcategoryId: string) => {
    setFormData(prev => ({
      ...prev,
      subcategory_id: subcategoryId,
      size_table_id: '',
      sizes: []
    }));
  }, []);

  const handleSizeTableSelect = useCallback((table: SizeTable) => {
    setFormData(prev => ({
      ...prev,
      size_table_id: table.id,
      sizes: [] // Reset sizes when changing table
    }));
  }, []);

  const handleSizeToggle = useCallback((size: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }));
  }, []);

  // Auto-select default size table when available
  useEffect(() => {
    if (sizeTables.length > 0 && !formData.size_table_id) {
      const defaultTable = sizeTables.find(st => st.is_default);
      if (defaultTable) {
        handleSizeTableSelect(defaultTable.size_table);
      }
    }
  }, [sizeTables, formData.size_table_id, handleSizeTableSelect]);

  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome do produto é obrigatório';
    }

    if (!formData.category_id) {
      newErrors.category_id = 'Categoria é obrigatória';
    }

    if (!formData.size_table_id) {
      newErrors.size_table_id = 'Tabela de tamanho é obrigatória';
    }

    if (formData.sizes.length === 0) {
      newErrors.sizes = 'Pelo menos um tamanho deve ser selecionado';
    }

    if (formData.price <= 0) {
      newErrors.price = 'Preço deve ser maior que zero';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Submit form data
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar produto');
      }

      // Success - redirect or show success message
      console.log('Produto criado com sucesso!');
    } catch (error) {
      console.error('Error creating product:', error);
      setErrors({ submit: 'Erro ao criar produto. Tente novamente.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nome do Produto */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-2">
          Nome do Produto *
        </label>
        <input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          className="w-full px-3 py-2 border rounded-md"
          disabled={isSubmitting}
        />
        {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
      </div>

      {/* Seleção de Categoria */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Categoria *
        </label>
        <CategorySelector
          selectedMainCategory={formData.category_id}
          selectedSubcategory={formData.subcategory_id}
          onSelectCategory={(mainId, subId) => {
            setFormData(prev => ({ ...prev, category_id: mainId, subcategory_id: subId }));
          }}
          onCategoryChange={handleCategoryChange}
          error={errors.category_id}
          disabled={isSubmitting}
        />
      </div>

      {/* Seleção de Tabela de Tamanho */}
      {formData.category_id && (
        <div>
          <label className="block text-sm font-medium mb-2">
            Tabela de Tamanho *
          </label>
          <SizeTableSelector
            categoryId={formData.category_id}
            selectedTableId={formData.size_table_id}
            selectedSizes={formData.sizes}
            onTableSelect={handleSizeTableSelect}
            onSizeToggle={handleSizeToggle}
            error={errors.size_table_id || errors.sizes}
            disabled={isSubmitting || sizeTablesLoading}
          />
        </div>
      )}

      {/* Preço */}
      <div>
        <label htmlFor="price" className="block text-sm font-medium mb-2">
          Preço *
        </label>
        <input
          id="price"
          type="number"
          step="0.01"
          min="0"
          value={formData.price}
          onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
          className="w-full px-3 py-2 border rounded-md"
          disabled={isSubmitting}
        />
        {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
      </div>

      {/* Botão de Submit */}
      <button
        type="submit"
        disabled={isSubmitting || sizeTablesLoading}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Criando...' : 'Criar Produto'}
      </button>

      {errors.submit && (
        <p className="text-red-500 text-sm text-center">{errors.submit}</p>
      )}
    </form>
  );
};
```

### 5. 🎯 Funcionalidades Implementadas

#### 5.1 Seleção Automática de Tabelas
- **Quando:** Vendedor seleciona categoria e subcategoria
- **O que acontece:** Sistema carrega automaticamente as tabelas de tamanho apropriadas
- **Prioridade:** 
  1. **Subcategoria específica** (ex: Camisa de Time)
  2. **Categoria + Gênero** (ex: Camisetas Feminino)
  3. **Categoria Unissex** (fallback)
  4. **Tabelas personalizadas** do vendedor
  5. **Sem tamanho** (para produtos que não precisam)

#### 5.2 Criação de Tabelas Personalizadas
- **Quando:** Vendedor clica em "Criar Nova Tabela"
- **O que acontece:** Modal para criação de tabela personalizada
- **Funcionalidades:**
  - Nome da tabela
  - Tipo de caimento (Regular, Slim, Oversized, Custom)
  - Tamanhos e medidas
  - Vincular à categoria atual
  - Salvar como template para reutilização

#### 5.3 Preview de Medidas
- **Quando:** Vendedor seleciona tabela de tamanho
- **O que acontece:** Exibe tabela com medidas para referência
- **Informações:** Busto, cintura, quadril, comprimento por tamanho

#### 5.4 Validação Inteligente
- **Categoria sem tamanhos:** Desabilitar seleção de tabelas
- **Tabela incompatível:** Avisar sobre incompatibilidade
- **Tamanhos obrigatórios:** Validar se pelo menos um tamanho foi selecionado

### 6. 📱 Interface do Usuário

#### 6.1 Fluxo de Seleção
```
1. [Categoria] → 2. [Tabela de Tamanho] → 3. [Tamanhos Específicos]
     ↓                    ↓                        ↓
  Carrega tabelas    Mostra preview            Valida seleção
  automaticamente    das medidas               e salva produto
```

#### 6.2 Componentes Visuais
- **Card de Categoria:** Ícone + nome + descrição
- **Lista de Tabelas:** Tabelas padrão + personalizadas
- **Preview de Medidas:** Tabela responsiva com medidas
- **Botão "Criar Nova":** Modal para criação personalizada

#### 6.3 Estados da Interface
- **Loading:** Carregando tabelas da categoria
- **Empty:** Nenhuma tabela disponível
- **Error:** Erro ao carregar tabelas
- **Success:** Tabelas carregadas com sucesso

### 7. ⚡ Otimizações de Performance

#### 7.1 Cache e Lazy Loading
```typescript
// Hook otimizado com cache
export const useCategorySizeTables = (categoryId: string) => {
  const cache = useRef<Map<string, CategorySizeTable[]>>(new Map());
  const [loading, setLoading] = useState(false);

  const fetchSizeTables = useCallback(async () => {
    if (!categoryId) return;
    
    // Verificar cache primeiro
    if (cache.current.has(categoryId)) {
      setSizeTables(cache.current.get(categoryId)!);
      return;
    }

    setLoading(true);
    // ... fetch logic
  }, [categoryId]);

  // ... resto da implementação
};
```

#### 7.2 Debounce para Busca
```typescript
// Debounce para evitar muitas requisições
const debouncedSearch = useMemo(
  () => debounce((query: string) => {
    // Lógica de busca
  }, 300),
  []
);
```

#### 7.3 Memoização de Componentes
```typescript
// Componente memoizado para evitar re-renders desnecessários
export const SizeTableCard = React.memo<SizeTableCardProps>(({ 
  table, 
  isSelected, 
  onSelect 
}) => {
  // ... implementação
});
```

### 8. 🗃️ Dados de Migração

#### 8.1 Script de Migração Otimizado
```sql
-- 1. Criar tabelas de tamanho padrão para cada categoria
INSERT INTO size_tables (id, seller_id, name, type, fit_type, is_default, sizes, description, region, gender, category_types, is_system_default)
VALUES 
  -- Camisetas e Tops - Masculino e Unissex
  (gen_random_uuid(), null, 'Camisetas e Tops - Masculino/Unissex', 'standard', 'regular', true, 
   '[{"size":"PP","description":"Muito pequeno","measurements":{"torax_min":80,"torax_max":84,"comprimento_min":70,"comprimento_max":72,"ombro_min":42,"ombro_max":44}},{"size":"P","description":"Pequeno","measurements":{"torax_min":88,"torax_max":92,"comprimento_min":72,"comprimento_max":74,"ombro_min":44,"ombro_max":46}},{"size":"M","description":"Médio","measurements":{"torax_min":96,"torax_max":100,"comprimento_min":74,"comprimento_max":76,"ombro_min":46,"ombro_max":48}},{"size":"G","description":"Grande","measurements":{"torax_min":104,"torax_max":108,"comprimento_min":76,"comprimento_max":78,"ombro_min":48,"ombro_max":50}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":112,"torax_max":116,"comprimento_min":78,"comprimento_max":80,"ombro_min":50,"ombro_max":52}},{"size":"XG","description":"Extra grande","measurements":{"torax_min":120,"torax_max":124,"comprimento_min":80,"comprimento_max":82,"ombro_min":52,"ombro_max":54}}]',
   'Tabela de medidas para camisetas e tops masculino e unissex', 'BR', 'MASCULINO', '["camisetas","tops"]', true),

  -- Camisa de Time - Masculino e Unissex (SUBCATEGORIA ESPECÍFICA)
  (gen_random_uuid(), null, 'Camisa de Time - Masculino/Unissex', 'standard', 'regular', false, 
   '[{"size":"PP","description":"Extra Pequeno","measurements":{"torax_min":80,"torax_max":84,"comprimento_min":70,"comprimento_max":72,"ombro_min":42,"ombro_max":44}},{"size":"P","description":"Pequeno","measurements":{"torax_min":88,"torax_max":92,"comprimento_min":72,"comprimento_max":74,"ombro_min":44,"ombro_max":46}},{"size":"M","description":"Médio","measurements":{"torax_min":96,"torax_max":100,"comprimento_min":74,"comprimento_max":76,"ombro_min":46,"ombro_max":48}},{"size":"G","description":"Grande","measurements":{"torax_min":104,"torax_max":108,"comprimento_min":76,"comprimento_max":78,"ombro_min":48,"ombro_max":50}},{"size":"GG","description":"Extra Grande","measurements":{"torax_min":112,"torax_max":116,"comprimento_min":78,"comprimento_max":80,"ombro_min":50,"ombro_max":52}},{"size":"XG","description":"Extra Extra Grande","measurements":{"torax_min":120,"torax_max":124,"comprimento_min":80,"comprimento_max":82,"ombro_min":52,"ombro_max":54}}]',
   'Tabela específica para camisas de time masculinas e unissex', 'BR', 'MASCULINO', '["camisa-time"]', true),

  -- Camisa de Time - Feminino (SUBCATEGORIA ESPECÍFICA)
  (gen_random_uuid(), null, 'Camisa de Time - Feminino', 'standard', 'regular', false, 
   '[{"size":"PP","description":"Extra Pequeno","measurements":{"torax_min":78,"torax_max":82,"comprimento_min":58,"comprimento_max":60,"ombro_min":35,"ombro_max":37}},{"size":"P","description":"Pequeno","measurements":{"torax_min":84,"torax_max":88,"comprimento_min":60,"comprimento_max":62,"ombro_min":36,"ombro_max":38}},{"size":"M","description":"Médio","measurements":{"torax_min":92,"torax_max":96,"comprimento_min":62,"comprimento_max":64,"ombro_min":37,"ombro_max":39}},{"size":"G","description":"Grande","measurements":{"torax_min":100,"torax_max":104,"comprimento_min":64,"comprimento_max":66,"ombro_min":38,"ombro_max":40}},{"size":"GG","description":"Extra Grande","measurements":{"torax_min":107,"torax_max":111,"comprimento_min":66,"comprimento_max":68,"ombro_min":39,"ombro_max":41}}]',
   'Tabela específica para camisas de time femininas', 'BR', 'FEMININO', '["camisa-time"]', true),
   
  -- Camisetas e Tops - Feminino
  (gen_random_uuid(), null, 'Camisetas e Tops - Feminino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"torax_min":78,"torax_max":82,"comprimento_min":58,"comprimento_max":60,"ombro_min":35,"ombro_max":37}},{"size":"P","description":"Pequeno","measurements":{"torax_min":84,"torax_max":88,"comprimento_min":60,"comprimento_max":62,"ombro_min":36,"ombro_max":38}},{"size":"M","description":"Médio","measurements":{"torax_min":92,"torax_max":96,"comprimento_min":62,"comprimento_max":64,"ombro_min":37,"ombro_max":39}},{"size":"G","description":"Grande","measurements":{"torax_min":100,"torax_max":104,"comprimento_min":64,"comprimento_max":66,"ombro_min":38,"ombro_max":40}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":107,"torax_max":111,"comprimento_min":66,"comprimento_max":68,"ombro_min":39,"ombro_max":41}}]',
   'Tabela de medidas para camisetas e tops feminino', 'BR', 'FEMININO', '["camisetas","tops"]', true),
   
  -- Camisas - Masculino e Unissex (Numeração N1-N6)
  (gen_random_uuid(), null, 'Camisas - Masculino/Unissex', 'standard', 'regular', true,
   '[{"size":"N1","description":"Número 1","measurements":{"comprimento_min":74,"comprimento_max":76,"pescoco_min":37,"pescoco_max":38,"torax_min":90,"torax_max":96,"cintura_min":78,"cintura_max":84}},{"size":"N2","description":"Número 2","measurements":{"comprimento_min":76,"comprimento_max":78,"pescoco_min":39,"pescoco_max":40,"torax_min":96,"torax_max":102,"cintura_min":84,"cintura_max":90}},{"size":"N3","description":"Número 3","measurements":{"comprimento_min":78,"comprimento_max":80,"pescoco_min":41,"pescoco_max":42,"torax_min":102,"torax_max":108,"cintura_min":90,"cintura_max":96}},{"size":"N4","description":"Número 4","measurements":{"comprimento_min":80,"comprimento_max":82,"pescoco_min":43,"pescoco_max":44,"torax_min":108,"torax_max":114,"cintura_min":96,"cintura_max":102}},{"size":"N5","description":"Número 5","measurements":{"comprimento_min":82,"comprimento_max":84,"pescoco_min":45,"pescoco_max":46,"torax_min":114,"torax_max":120,"cintura_min":102,"cintura_max":108}},{"size":"N6","description":"Número 6","measurements":{"comprimento_min":84,"comprimento_max":86,"pescoco_min":47,"pescoco_max":48,"torax_min":120,"torax_max":126,"cintura_min":108,"cintura_max":114}}]',
   'Tabela de medidas para camisas masculino e unissex (numeração N1-N6)', 'BR', 'MASCULINO', '["camisas"]', true),
   
  -- Blusas - Feminino
  (gen_random_uuid(), null, 'Blusas - Feminino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"comprimento_min":58,"comprimento_max":60,"busto_min":78,"busto_max":82,"cintura_min":60,"cintura_max":64,"quadril_min":88,"quadril_max":92}},{"size":"P","description":"Pequeno","measurements":{"comprimento_min":60,"comprimento_max":62,"busto_min":84,"busto_max":88,"cintura_min":66,"cintura_max":70,"quadril_min":94,"quadril_max":98}},{"size":"M","description":"Médio","measurements":{"comprimento_min":62,"comprimento_max":64,"busto_min":92,"busto_max":96,"cintura_min":74,"cintura_max":78,"quadril_min":102,"quadril_max":106}},{"size":"G","description":"Grande","measurements":{"comprimento_min":64,"comprimento_max":66,"busto_min":100,"busto_max":104,"cintura_min":82,"cintura_max":86,"quadril_min":110,"quadril_max":114}},{"size":"GG","description":"Muito grande","measurements":{"comprimento_min":66,"comprimento_max":68,"busto_min":107,"busto_max":111,"cintura_min":90,"cintura_max":94,"quadril_min":117,"quadril_max":121}}]',
   'Tabela de medidas para blusas feminino', 'BR', 'FEMININO', '["blusas"]', true),
   
  -- Casacos e Jaquetas - Masculino e Unissex
  (gen_random_uuid(), null, 'Casacos e Jaquetas - Masculino/Unissex', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"torax_min":80,"torax_max":84,"comprimento_min":71,"comprimento_max":74,"ombro_min":43,"ombro_max":45}},{"size":"P","description":"Pequeno","measurements":{"torax_min":88,"torax_max":92,"comprimento_min":73,"comprimento_max":76,"ombro_min":45,"ombro_max":47}},{"size":"M","description":"Médio","measurements":{"torax_min":96,"torax_max":100,"comprimento_min":75,"comprimento_max":78,"ombro_min":47,"ombro_max":49}},{"size":"G","description":"Grande","measurements":{"torax_min":104,"torax_max":108,"comprimento_min":77,"comprimento_max":80,"ombro_min":49,"ombro_max":51}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":112,"torax_max":116,"comprimento_min":79,"comprimento_max":82,"ombro_min":51,"ombro_max":53}},{"size":"XG","description":"Extra grande","measurements":{"torax_min":120,"torax_max":124,"comprimento_min":81,"comprimento_max":84,"ombro_min":53,"ombro_max":55}}]',
   'Tabela de medidas para casacos e jaquetas masculino e unissex', 'BR', 'MASCULINO', '["casacos","jaquetas"]', true),
   
  -- Casacos e Jaquetas - Feminino
  (gen_random_uuid(), null, 'Casacos e Jaquetas - Feminino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"torax_min":78,"torax_max":82,"comprimento_min":60,"comprimento_max":62,"ombro_min":36,"ombro_max":38}},{"size":"P","description":"Pequeno","measurements":{"torax_min":84,"torax_max":88,"comprimento_min":62,"comprimento_max":64,"ombro_min":37,"ombro_max":39}},{"size":"M","description":"Médio","measurements":{"torax_min":92,"torax_max":96,"comprimento_min":64,"comprimento_max":66,"ombro_min":38,"ombro_max":40}},{"size":"G","description":"Grande","measurements":{"torax_min":100,"torax_max":104,"comprimento_min":66,"comprimento_max":68,"ombro_min":39,"ombro_max":41}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":107,"torax_max":111,"comprimento_min":68,"comprimento_max":70,"ombro_min":40,"ombro_max":42}},{"size":"XG","description":"Extra grande","measurements":{"torax_min":114,"torax_max":118,"comprimento_min":70,"comprimento_max":72,"ombro_min":41,"ombro_max":43}}]',
   'Tabela de medidas para casacos e jaquetas feminino', 'BR', 'FEMININO', '["casacos","jaquetas"]', true),
   
  -- Calças - Masculino e Unissex
  (gen_random_uuid(), null, 'Calças - Masculino/Unissex', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"cintura_min":68,"cintura_max":72,"quadril_min":88,"quadril_max":92,"comprimento_min":100,"comprimento_max":102,"coxa_min":58,"coxa_max":60}},{"size":"P","description":"Pequeno","measurements":{"cintura_min":72,"cintura_max":76,"quadril_min":92,"quadril_max":96,"comprimento_min":102,"comprimento_max":104,"coxa_min":60,"coxa_max":62}},{"size":"M","description":"Médio","measurements":{"cintura_min":76,"cintura_max":80,"quadril_min":96,"quadril_max":100,"comprimento_min":104,"comprimento_max":106,"coxa_min":62,"coxa_max":64}},{"size":"G","description":"Grande","measurements":{"cintura_min":80,"cintura_max":84,"quadril_min":100,"quadril_max":104,"comprimento_min":106,"comprimento_max":108,"coxa_min":64,"coxa_max":66}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":84,"cintura_max":88,"quadril_min":104,"quadril_max":108,"comprimento_min":108,"comprimento_max":110,"coxa_min":66,"coxa_max":68}},{"size":"XG","description":"Extra grande","measurements":{"cintura_min":88,"cintura_max":92,"quadril_min":108,"quadril_max":112,"comprimento_min":110,"comprimento_max":112,"coxa_min":68,"coxa_max":70}}]',
   'Tabela de medidas para calças masculino e unissex', 'BR', 'MASCULINO', '["calcas"]', true),
   
  -- Calças - Feminino
  (gen_random_uuid(), null, 'Calças - Feminino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"cintura_min":60,"cintura_max":64,"quadril_min":88,"quadril_max":92,"comprimento_min":95,"comprimento_max":97,"coxa_min":52,"coxa_max":54}},{"size":"P","description":"Pequeno","measurements":{"cintura_min":66,"cintura_max":70,"quadril_min":94,"quadril_max":98,"comprimento_min":97,"comprimento_max":99,"coxa_min":54,"coxa_max":56}},{"size":"M","description":"Médio","measurements":{"cintura_min":74,"cintura_max":78,"quadril_min":102,"quadril_max":106,"comprimento_min":99,"comprimento_max":101,"coxa_min":56,"coxa_max":58}},{"size":"G","description":"Grande","measurements":{"cintura_min":82,"cintura_max":86,"quadril_min":110,"quadril_max":114,"comprimento_min":101,"comprimento_max":103,"coxa_min":58,"coxa_max":60}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":90,"cintura_max":94,"quadril_min":117,"quadril_max":121,"comprimento_min":103,"comprimento_max":105,"coxa_min":60,"coxa_max":62}},{"size":"XG","description":"Extra grande","measurements":{"cintura_min":98,"cintura_max":102,"quadril_min":124,"quadril_max":128,"comprimento_min":105,"comprimento_max":107,"coxa_min":62,"coxa_max":64}}]',
   'Tabela de medidas para calças feminino', 'BR', 'FEMININO', '["calcas"]', true),
   
  -- Shorts e Bermudas - Masculino e Unissex
  (gen_random_uuid(), null, 'Shorts e Bermudas - Masculino/Unissex', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"cintura_min":72,"cintura_max":74,"quadril_min":86,"quadril_max":88,"coxa_min":50,"coxa_max":52}},{"size":"P","description":"Pequeno","measurements":{"cintura_min":77,"cintura_max":79,"quadril_min":91,"quadril_max":93,"coxa_min":53,"coxa_max":55}},{"size":"M","description":"Médio","measurements":{"cintura_min":82,"cintura_max":84,"quadril_min":96,"quadril_max":98,"coxa_min":56,"coxa_max":58}},{"size":"G","description":"Grande","measurements":{"cintura_min":85,"cintura_max":89,"quadril_min":98,"quadril_max":103,"coxa_min":58,"coxa_max":60}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":93,"cintura_max":100,"quadril_min":106,"quadril_max":114,"coxa_min":62,"coxa_max":64}},{"size":"XG","description":"Extra grande","measurements":{"cintura_min":101,"cintura_max":108,"quadril_min":115,"quadril_max":122,"coxa_min":66,"coxa_max":68}}]',
   'Tabela de medidas para shorts e bermudas masculino e unissex', 'BR', 'MASCULINO', '["shorts","bermudas"]', true),
   
  -- Shorts e Bermudas - Feminino
  (gen_random_uuid(), null, 'Shorts e Bermudas - Feminino', 'standard', 'regular', true,
   '[{"size":"BR 32","description":"Tamanho BR 32","measurements":{"cintura_min":58,"cintura_max":62,"quadril_min":84,"quadril_max":88,"coxa_min":50,"coxa_max":52}},{"size":"BR 34","description":"Tamanho BR 34","measurements":{"cintura_min":62,"cintura_max":66,"quadril_min":88,"quadril_max":92,"coxa_min":52,"coxa_max":54}},{"size":"BR 36","description":"Tamanho BR 36","measurements":{"cintura_min":66,"cintura_max":70,"quadril_min":92,"quadril_max":96,"coxa_min":54,"coxa_max":56}},{"size":"BR 38","description":"Tamanho BR 38","measurements":{"cintura_min":70,"cintura_max":74,"quadril_min":96,"quadril_max":100,"coxa_min":56,"coxa_max":58}},{"size":"BR 40","description":"Tamanho BR 40","measurements":{"cintura_min":74,"cintura_max":78,"quadril_min":100,"quadril_max":104,"coxa_min":58,"coxa_max":60}},{"size":"BR 42","description":"Tamanho BR 42","measurements":{"cintura_min":78,"cintura_max":82,"quadril_min":104,"quadril_max":108,"coxa_min":60,"coxa_max":62}},{"size":"BR 44","description":"Tamanho BR 44","measurements":{"cintura_min":82,"cintura_max":86,"quadril_min":108,"quadril_max":112,"coxa_min":62,"coxa_max":64}},{"size":"BR 46","description":"Tamanho BR 46","measurements":{"cintura_min":86,"cintura_max":90,"quadril_min":112,"quadril_max":116,"coxa_min":64,"coxa_max":66}},{"size":"BR 48","description":"Tamanho BR 48","measurements":{"cintura_min":90,"cintura_max":94,"quadril_min":116,"quadril_max":120,"coxa_min":66,"coxa_max":68}}]',
   'Tabela de medidas para shorts e bermudas feminino', 'BR', 'FEMININO', '["shorts","bermudas"]', true),
   
  -- Calçados - Unissex
  (gen_random_uuid(), null, 'Calçados - Unissex', 'standard', 'regular', true,
   '[{"size":"BR 33","description":"Tamanho BR 33","measurements":{"comprimento_pe_min":20.8,"comprimento_pe_max":21.3}},{"size":"BR 34","description":"Tamanho BR 34","measurements":{"comprimento_pe_min":21.4,"comprimento_pe_max":22}},{"size":"BR 35","description":"Tamanho BR 35","measurements":{"comprimento_pe_min":22.1,"comprimento_pe_max":22.7}},{"size":"BR 36","description":"Tamanho BR 36","measurements":{"comprimento_pe_min":22.8,"comprimento_pe_max":23.5}},{"size":"BR 37","description":"Tamanho BR 37","measurements":{"comprimento_pe_min":23.6,"comprimento_pe_max":24.2}},{"size":"BR 38","description":"Tamanho BR 38","measurements":{"comprimento_pe_min":24.3,"comprimento_pe_max":25}},{"size":"BR 39","description":"Tamanho BR 39","measurements":{"comprimento_pe_min":25.1,"comprimento_pe_max":25.7}},{"size":"BR 40","description":"Tamanho BR 40","measurements":{"comprimento_pe_min":25.8,"comprimento_pe_max":26.6}},{"size":"BR 41","description":"Tamanho BR 41","measurements":{"comprimento_pe_min":26.7,"comprimento_pe_max":27.3}},{"size":"BR 42","description":"Tamanho BR 42","measurements":{"comprimento_pe_min":27.4,"comprimento_pe_max":28.2}},{"size":"BR 43","description":"Tamanho BR 43","measurements":{"comprimento_pe_min":28.3,"comprimento_pe_max":29}},{"size":"BR 44","description":"Tamanho BR 44","measurements":{"comprimento_pe_min":29.1,"comprimento_pe_max":30}},{"size":"BR 45","description":"Tamanho BR 45","measurements":{"comprimento_pe_min":30.1,"comprimento_pe_max":30.9}},{"size":"BR 46","description":"Tamanho BR 46","measurements":{"comprimento_pe_min":31,"comprimento_pe_max":31.7}}]',
   'Tabela de medidas para calçados unissex', 'BR', 'UNISSEX', '["calcados"]', true),
   
  -- Saias - Feminino
  (gen_random_uuid(), null, 'Saias - Feminino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"cintura_min":60,"cintura_max":64,"quadril_min":88,"quadril_max":92}},{"size":"P","description":"Pequeno","measurements":{"cintura_min":66,"cintura_max":70,"quadril_min":94,"quadril_max":98}},{"size":"M","description":"Médio","measurements":{"cintura_min":74,"cintura_max":78,"quadril_min":102,"quadril_max":106}},{"size":"G","description":"Grande","measurements":{"cintura_min":82,"cintura_max":86,"quadril_min":110,"quadril_max":114}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":90,"cintura_max":94,"quadril_min":117,"quadril_max":121}}]',
   'Tabela de medidas para saias feminino', 'BR', 'FEMININO', '["saias"]', true),
   
  -- Vestidos - Feminino
  (gen_random_uuid(), null, 'Vestidos - Feminino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"busto_min":78,"busto_max":82,"cintura_min":60,"cintura_max":64,"quadril_min":88,"quadril_max":92}},{"size":"P","description":"Pequeno","measurements":{"busto_min":84,"busto_max":88,"cintura_min":66,"cintura_max":70,"quadril_min":94,"quadril_max":98}},{"size":"M","description":"Médio","measurements":{"busto_min":92,"busto_max":96,"cintura_min":74,"cintura_max":78,"quadril_min":102,"quadril_max":106}},{"size":"G","description":"Grande","measurements":{"busto_min":100,"busto_max":104,"cintura_min":82,"cintura_max":86,"quadril_min":110,"quadril_max":114}},{"size":"GG","description":"Muito grande","measurements":{"busto_min":107,"busto_max":111,"cintura_min":90,"cintura_max":94,"quadril_min":117,"quadril_max":121}}]',
   'Tabela de medidas para vestidos feminino', 'BR', 'FEMININO', '["vestidos"]', true),
   
  -- Praia - Feminino
  (gen_random_uuid(), null, 'Praia - Feminino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"busto_min":78,"busto_max":82,"cintura_min":60,"cintura_max":68,"quadril_min":84,"quadril_max":90}},{"size":"P","description":"Pequeno","measurements":{"busto_min":82,"busto_max":86,"cintura_min":68,"cintura_max":76,"quadril_min":90,"quadril_max":96}},{"size":"M","description":"Médio","measurements":{"busto_min":87,"busto_max":91,"cintura_min":76,"cintura_max":84,"quadril_min":96,"quadril_max":104}},{"size":"G","description":"Grande","measurements":{"busto_min":92,"busto_max":96,"cintura_min":84,"cintura_max":92,"quadril_min":104,"quadril_max":112}},{"size":"GG","description":"Muito grande","measurements":{"busto_min":97,"busto_max":101,"cintura_min":92,"cintura_max":100,"quadril_min":112,"quadril_max":120}}]',
   'Tabela de medidas para praia feminino', 'BR', 'FEMININO', '["praia","biquini","maiô"]', true),
   
  -- Praia - Masculino
  (gen_random_uuid(), null, 'Praia - Masculino', 'standard', 'regular', true,
   '[{"size":"P","description":"Pequeno","measurements":{"cintura_min":76,"cintura_max":80}},{"size":"M","description":"Médio","measurements":{"cintura_min":84,"cintura_max":88}},{"size":"G","description":"Grande","measurements":{"cintura_min":92,"cintura_max":96}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":100,"cintura_max":104}}]',
   'Tabela de medidas para praia masculino', 'BR', 'MASCULINO', '["praia","sunga","bermuda_praia"]', true),
   
  -- Íntima e Homewear - Feminino e Unissex
  (gen_random_uuid(), null, 'Íntima e Homewear - Feminino/Unissex', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"busto_min":78,"busto_max":82,"cintura_min":60,"cintura_max":68,"quadril_min":84,"quadril_max":90}},{"size":"P","description":"Pequeno","measurements":{"busto_min":82,"busto_max":86,"cintura_min":68,"cintura_max":76,"quadril_min":90,"quadril_max":96}},{"size":"M","description":"Médio","measurements":{"busto_min":87,"busto_max":91,"cintura_min":76,"cintura_max":84,"quadril_min":96,"quadril_max":104}},{"size":"G","description":"Grande","measurements":{"busto_min":92,"busto_max":96,"cintura_min":84,"cintura_max":92,"quadril_min":104,"quadril_max":112}},{"size":"GG","description":"Muito grande","measurements":{"busto_min":97,"busto_max":101,"cintura_min":92,"cintura_max":100,"quadril_min":112,"quadril_max":120}}]',
   'Tabela de medidas para íntima e homewear feminino e unissex', 'BR', 'FEMININO', '["intima","homewear","lingerie","pijama","camisola"]', true),
   
  -- Íntima e Homewear - Masculino (Cueca)
  (gen_random_uuid(), null, 'Íntima e Homewear - Masculino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"cintura_min":66,"cintura_max":71}},{"size":"P","description":"Pequeno","measurements":{"cintura_min":72,"cintura_max":78}},{"size":"M","description":"Médio","measurements":{"cintura_min":79,"cintura_max":86}},{"size":"G","description":"Grande","measurements":{"cintura_min":87,"cintura_max":94}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":95,"cintura_max":104}}]',
   'Tabela de medidas para íntima masculina (cueca)', 'BR', 'MASCULINO', '["intima","cueca","boxer","homewear"]', true),
   
  -- Íntima e Homewear - Unissex (Meias)
  (gen_random_uuid(), null, 'Íntima e Homewear - Unissex (Meias)', 'standard', 'regular', true,
   '[{"size":"BR 33-36","description":"Tamanhos BR 33-36","measurements":{"comprimento_pe_min":20.8,"comprimento_pe_max":23.5}},{"size":"BR 37-39","description":"Tamanhos BR 37-39","measurements":{"comprimento_pe_min":23.6,"comprimento_pe_max":25.7}},{"size":"BR 40-42","description":"Tamanhos BR 40-42","measurements":{"comprimento_pe_min":25.8,"comprimento_pe_max":28.2}},{"size":"BR 43-46","description":"Tamanhos BR 43-46","measurements":{"comprimento_pe_min":28.3,"comprimento_pe_max":31.7}}]',
   'Tabela de medidas para meias unissex', 'BR', 'UNISSEX', '["intima","meias","homewear"]', true),
   
  -- Bolsas e Acessórios - Unissex (Cintos)
  (gen_random_uuid(), null, 'Bolsas e Acessórios - Cintos', 'standard', 'regular', true,
   '[{"size":"P","description":"Pequeno","measurements":{"cintura_min":76,"cintura_max":84}},{"size":"M","description":"Médio","measurements":{"cintura_min":85,"cintura_max":94}},{"size":"G","description":"Grande","measurements":{"cintura_min":95,"cintura_max":104}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":105,"cintura_max":114}}]',
   'Tabela de medidas para cintos unissex', 'BR', 'UNISSEX', '["acessorios","cintos"]', true),
   
  -- Bolsas e Acessórios - Unissex (Anéis)
  (gen_random_uuid(), null, 'Bolsas e Acessórios - Anéis', 'standard', 'regular', true,
   '[{"size":"8","description":"Tamanho 8","measurements":{"circunferencia_dedo_min":4.8,"circunferencia_dedo_max":5.0}},{"size":"10","description":"Tamanho 10","measurements":{"circunferencia_dedo_min":5.0,"circunferencia_dedo_max":5.2}},{"size":"12","description":"Tamanho 12","measurements":{"circunferencia_dedo_min":5.2,"circunferencia_dedo_max":5.2}},{"size":"14","description":"Tamanho 14","measurements":{"circunferencia_dedo_min":5.4,"circunferencia_dedo_max":5.6}},{"size":"16","description":"Tamanho 16","measurements":{"circunferencia_dedo_min":5.6,"circunferencia_dedo_max":5.8}},{"size":"18","description":"Tamanho 18","measurements":{"circunferencia_dedo_min":5.8,"circunferencia_dedo_max":6.0}},{"size":"20","description":"Tamanho 20","measurements":{"circunferencia_dedo_min":6.0,"circunferencia_dedo_max":6.2}},{"size":"22","description":"Tamanho 22","measurements":{"circunferencia_dedo_min":6.2,"circunferencia_dedo_max":6.4}},{"size":"24","description":"Tamanho 24","measurements":{"circunferencia_dedo_min":6.4,"circunferencia_dedo_max":6.6}},{"size":"26","description":"Tamanho 26","measurements":{"circunferencia_dedo_min":6.6,"circunferencia_dedo_max":6.8}},{"size":"28","description":"Tamanho 28","measurements":{"circunferencia_dedo_min":6.8,"circunferencia_dedo_max":7.0}}]',
   'Tabela de medidas para anéis unissex', 'BR', 'UNISSEX', '["acessorios","aneis","joias"]', true),
   
  -- Macacões - Masculino
  (gen_random_uuid(), null, 'Macacões - Masculino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"busto_min":80,"busto_max":88,"cintura_min":65,"cintura_max":73,"quadril_min":80,"quadril_max":88}},{"size":"P","description":"Pequeno","measurements":{"busto_min":88,"busto_max":96,"cintura_min":73,"cintura_max":81,"quadril_min":88,"quadril_max":96}},{"size":"M","description":"Médio","measurements":{"busto_min":96,"busto_max":104,"cintura_min":81,"cintura_max":89,"quadril_min":96,"quadril_max":104}},{"size":"G","description":"Grande","measurements":{"busto_min":104,"busto_max":112,"cintura_min":89,"cintura_max":97,"quadril_min":104,"quadril_max":112}},{"size":"GG","description":"Muito grande","measurements":{"busto_min":112,"busto_max":124,"cintura_min":97,"cintura_max":109,"quadril_min":112,"quadril_max":124}}]',
   'Tabela de medidas para macacões masculino', 'BR', 'MASCULINO', '["macacoes","macacao"]', true),
   
  -- Macacões - Feminino
  (gen_random_uuid(), null, 'Macacões - Feminino', 'standard', 'regular', true,
   '[{"size":"PP","description":"Muito pequeno","measurements":{"busto_min":78,"busto_max":82,"cintura_min":60,"cintura_max":64,"quadril_min":88,"quadril_max":92}},{"size":"P","description":"Pequeno","measurements":{"busto_min":84,"busto_max":88,"cintura_min":66,"cintura_max":70,"quadril_min":94,"quadril_max":98}},{"size":"M","description":"Médio","measurements":{"busto_min":92,"busto_max":96,"cintura_min":74,"cintura_max":78,"quadril_min":102,"quadril_max":106}},{"size":"G","description":"Grande","measurements":{"busto_min":100,"busto_max":104,"cintura_min":82,"cintura_max":86,"quadril_min":110,"quadril_max":114}},{"size":"GG","description":"Muito grande","measurements":{"busto_min":107,"busto_max":111,"cintura_min":90,"cintura_max":94,"quadril_min":117,"quadril_max":121}}]',
   'Tabela de medidas para macacões feminino', 'BR', 'FEMININO', '["macacoes","macacao"]', true),
   
  -- Infantil - Unissex (por idade)
  (gen_random_uuid(), null, 'Infantil - Unissex', 'standard', 'regular', true,
   '[{"size":"2 anos","description":"2 anos","measurements":{"busto_min":52,"busto_max":54,"cintura_min":51,"cintura_max":52,"quadril_min":53,"quadril_max":56}},{"size":"4 anos","description":"4 anos","measurements":{"busto_min":54,"busto_max":58,"cintura_min":52,"cintura_max":56,"quadril_min":56,"quadril_max":60}},{"size":"6 anos","description":"6 anos","measurements":{"busto_min":58,"busto_max":62,"cintura_min":56,"cintura_max":60,"quadril_min":60,"quadril_max":64}},{"size":"8 anos","description":"8 anos","measurements":{"busto_min":62,"busto_max":66,"cintura_min":60,"cintura_max":62,"quadril_min":64,"quadril_max":68}},{"size":"10 anos","description":"10 anos","measurements":{"busto_min":69,"busto_max":74,"cintura_min":60,"cintura_max":62,"quadril_min":72,"quadril_max":76}},{"size":"12 anos","description":"12 anos","measurements":{"busto_min":74,"busto_max":78,"cintura_min":62,"cintura_max":64,"quadril_min":76,"quadril_max":80}}]',
   'Tabela de medidas para roupas infantis unissex', 'BR', 'UNISSEX', '["infantil","crianca"]', true);

-- 2. Vincular tabelas às categorias
INSERT INTO category_size_tables (category_id, size_table_id, is_default, sort_order)
SELECT c.id, st.id, true, 0
FROM categories c
CROSS JOIN size_tables st
WHERE c.name = 'Camiseta' AND st.name = 'Camisetas - Regular Fit';

-- 3. Atualizar categorias existentes
UPDATE categories 
SET has_sizes = true 
WHERE name IN ('Camiseta', 'Camisa', 'Calça', 'Sapato', 'Vestido', 'Saia');
```

#### 6.2 Dados de Exemplo
```json
{
  "category_size_tables": [
    {
      "category_id": "camisetas-tops",
      "size_tables": [
        {
          "id": "camisetas-regular",
          "name": "Camisetas - Regular Fit",
          "is_default": true,
          "sizes": ["PP", "P", "M", "G", "GG", "XG"]
        },
        {
          "id": "camisetas-slim",
          "name": "Camisetas - Slim Fit", 
          "is_default": false,
          "sizes": ["PP", "P", "M", "G", "GG", "XG"]
        }
      ]
    }
  ]
}
```

### 7. 🧪 Testes

#### 7.1 Testes Unitários
- Hook `useCategorySizeTables`
- Componente `SizeTableSelector`
- Validação de categorias e tabelas

#### 7.2 Testes de Integração
- Fluxo completo de seleção de categoria → tabela → tamanhos
- Criação de tabelas personalizadas
- Migração de dados

#### 7.3 Testes de Interface
- Responsividade em diferentes dispositivos
- Acessibilidade (screen readers)
- Performance com muitas tabelas

### 8. 📈 Benefícios da Implementação

#### 8.1 Para Vendedores
- **Seleção Inteligente:** Tabelas apropriadas carregadas automaticamente
- **Flexibilidade:** Criação de tabelas personalizadas para marca
- **Eficiência:** Menos tempo para configurar produtos
- **Consistência:** Tabelas padronizadas por categoria

#### 8.2 Para Compradores
- **Tamanhos Apropriados:** Tamanhos corretos para cada tipo de produto
- **Consistência:** Mesma numeração em toda a plataforma
- **Clareza:** Medidas claras e padronizadas

#### 8.3 Para a Plataforma
- **Escalabilidade:** Sistema flexível para novas categorias
- **Manutenibilidade:** Código organizado e modular
- **Performance:** Carregamento otimizado de tabelas

### 9. 🚀 Cronograma de Implementação

#### Fase 1: Banco de Dados (1-2 dias)
- [ ] Criar tabelas `category_size_tables` e `size_table_templates`
- [ ] Modificar tabela `size_tables`
- [ ] Criar scripts de migração
- [ ] Popular dados iniciais

#### Fase 2: Backend (2-3 dias)
- [ ] Criar APIs para categorias e tabelas
- [ ] Implementar lógica de vinculação
- [ ] Criar endpoints para tabelas personalizadas
- [ ] Testes de API

#### Fase 3: Frontend (3-4 dias)
- [ ] Modificar `SizeTableSelector`
- [ ] Atualizar `CategorySelector`
- [ ] Modificar `ProductForm`
- [ ] Criar hook `useCategorySizeTables`
- [ ] Testes de interface

#### Fase 4: Testes e Deploy (1-2 dias)
- [ ] Testes completos
- [ ] Correção de bugs
- [ ] Deploy em produção
- [ ] Monitoramento

### 10. 🔍 Considerações Técnicas

#### 10.1 Performance
- **Lazy Loading:** Carregar tabelas apenas quando necessário
- **Cache:** Cache de tabelas frequentemente usadas
- **Índices:** Índices otimizados para consultas

#### 10.2 Segurança
- **Validação:** Validar dados de entrada
- **Autorização:** Verificar permissões do vendedor
- **Sanitização:** Sanitizar dados de tabelas personalizadas

#### 10.3 Acessibilidade
- **Screen Readers:** Suporte para leitores de tela
- **Navegação:** Navegação por teclado
- **Contraste:** Cores com contraste adequado

### 11. 📊 Monitoramento e Alertas

#### 11.1 Métricas de Performance
```sql
-- Query para monitorar performance das consultas
SELECT 
  schemaname,
  tablename,
  attname,
  n_distinct,
  correlation
FROM pg_stats 
WHERE tablename IN ('size_tables', 'category_size_tables', 'size_table_templates')
ORDER BY n_distinct DESC;
```

#### 11.2 Alertas de Sistema
```typescript
// Sistema de alertas para problemas de performance
interface SystemAlert {
  type: 'performance' | 'error' | 'security';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  metadata: Record<string, any>;
}

const alertConfig = {
  slowQueries: { threshold: 1000, action: 'log' },
  highErrorRate: { threshold: 0.05, action: 'alert' },
  securityViolations: { threshold: 1, action: 'block' }
};
```

#### 11.3 Dashboard de Monitoramento
- **Métricas em tempo real:** Consultas por segundo, tempo de resposta
- **Alertas automáticos:** Notificações por email/SMS para problemas críticos
- **Logs centralizados:** Rastreamento de todas as operações
- **Análise de uso:** Quais tabelas são mais utilizadas

### 12. 📚 Documentação

#### 12.1 Documentação Técnica
- [ ] README do sistema de tabelas
- [ ] Documentação das APIs
- [ ] Guia de migração
- [ ] Arquitetura do sistema
- [ ] Guia de troubleshooting

#### 12.2 Documentação do Usuário
- [ ] Guia para vendedores
- [ ] FAQ sobre tabelas de tamanho
- [ ] Vídeos tutoriais
- [ ] Guia de boas práticas

### 13. 🔄 Manutenção e Atualizações

#### 13.1 Rotinas de Manutenção
```sql
-- Limpeza de dados antigos (executar mensalmente)
DELETE FROM size_table_audit_log 
WHERE changed_at < NOW() - INTERVAL '1 year';

-- Atualização de estatísticas (executar semanalmente)
ANALYZE size_tables;
ANALYZE category_size_tables;
ANALYZE size_table_templates;
```

#### 13.2 Backup e Recuperação
- **Backup diário:** Dados críticos
- **Backup semanal:** Dados completos
- **Teste de recuperação:** Mensal
- **Documentação de procedimentos:** Atualizada

---

## 🖼️ SISTEMA DE IMAGENS POR COR

### **📋 ESTRUTURA DE IMAGENS PROPOSTA**

#### **1. IMAGENS BÁSICAS DO PRODUTO (4 imagens)**
- **Função**: Imagens que aparecem por padrão sem seleção de cor
- **Quantidade**: Máximo 4 imagens
- **Uso**: Exibição principal do produto na listagem e modal
- **Seleção**: Vendedor escolhe qual será a imagem de capa

#### **2. IMAGENS ADICIONAIS POR COR (1 por cor)**
- **Função**: Imagem específica para cada cor do produto
- **Quantidade**: 1 imagem adicional por cor disponível
- **Uso**: Exibida quando usuário seleciona a cor específica
- **Exemplo**: Camiseta com 5 cores = 4 básicas + 5 por cor = 9 imagens total

#### **3. ESTRUTURA TÉCNICA**

```sql
-- Nova tabela para imagens por cor
CREATE TABLE product_color_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  color_id UUID NOT NULL REFERENCES standard_colors(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  image_type VARCHAR(20) NOT NULL CHECK (image_type IN ('basic', 'color_specific')),
  sort_order INTEGER DEFAULT 0,
  is_cover_image BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Índices para performance
CREATE INDEX idx_product_color_images_product ON product_color_images(product_id);
CREATE INDEX idx_product_color_images_color ON product_color_images(color_id);
CREATE INDEX idx_product_color_images_type ON product_color_images(image_type);
CREATE INDEX idx_product_color_images_cover ON product_color_images(product_id, is_cover_image) WHERE is_cover_image = true;

-- Modificar tabela products para incluir limite de imagens
ALTER TABLE products 
ADD COLUMN max_basic_images INTEGER DEFAULT 4,
ADD COLUMN max_color_images INTEGER DEFAULT 1;
```

#### **4. LÓGICA DE EXIBIÇÃO**

```typescript
interface ProductImage {
  id: string;
  product_id: string;
  color_id?: string;
  image_url: string;
  image_type: 'basic' | 'color_specific';
  sort_order: number;
  is_cover_image: boolean;
}

interface ProductImageDisplay {
  basicImages: ProductImage[]; // Máximo 4
  colorImages: Map<string, ProductImage[]>; // 1 por cor
  coverImage: ProductImage; // Imagem de capa selecionada
  totalImages: number; // 4 + (cores × 1)
}

// Exemplo de uso
const productImages: ProductImageDisplay = {
  basicImages: [
    { id: '1', product_id: 'prod1', image_url: 'img1.jpg', image_type: 'basic', sort_order: 1, is_cover_image: true },
    { id: '2', product_id: 'prod1', image_url: 'img2.jpg', image_type: 'basic', sort_order: 2, is_cover_image: false },
    { id: '3', product_id: 'prod1', image_url: 'img3.jpg', image_type: 'basic', sort_order: 3, is_cover_image: false },
    { id: '4', product_id: 'prod1', image_url: 'img4.jpg', image_type: 'basic', sort_order: 4, is_cover_image: false }
  ],
  colorImages: new Map([
    ['vermelho', [{ id: '5', product_id: 'prod1', color_id: 'red', image_url: 'img_red.jpg', image_type: 'color_specific', sort_order: 1, is_cover_image: false }]],
    ['azul', [{ id: '6', product_id: 'prod1', color_id: 'blue', image_url: 'img_blue.jpg', image_type: 'color_specific', sort_order: 1, is_cover_image: false }]],
    ['amarelo', [{ id: '7', product_id: 'prod1', color_id: 'yellow', image_url: 'img_yellow.jpg', image_type: 'color_specific', sort_order: 1, is_cover_image: false }]]
  ]),
  coverImage: { id: '1', product_id: 'prod1', image_url: 'img1.jpg', image_type: 'basic', sort_order: 1, is_cover_image: true },
  totalImages: 7 // 4 básicas + 3 por cor
};
```

#### **5. INTERFACE DO VENDEDOR**

```typescript
interface ImageUploadSection {
  // Seção 1: Imagens Básicas (máximo 4)
  basicImages: {
    images: File[];
    coverImageIndex: number; // Qual das 4 será a capa
    maxImages: 4;
  };
  
  // Seção 2: Imagens por Cor
  colorImages: {
    [colorId: string]: {
      image: File | null;
      maxImages: 1;
    };
  };
  
  // Validação
  validation: {
    basicImagesValid: boolean;
    colorImagesValid: boolean;
    totalImagesWithinLimit: boolean;
  };
}
```

#### **6. VALIDAÇÕES E LIMITAÇÕES**

```typescript
const validateProductImages = (images: ProductImageUpload) => {
  const errors: string[] = [];
  
  // Validar imagens básicas
  if (images.basicImages.length === 0) {
    errors.push('Pelo menos uma imagem básica é obrigatória');
  }
  
  if (images.basicImages.length > 4) {
    errors.push('Máximo 4 imagens básicas permitidas');
  }
  
  if (images.coverImageIndex < 0 || images.coverImageIndex >= images.basicImages.length) {
    errors.push('Imagem de capa deve ser selecionada entre as imagens básicas');
  }
  
  // Validar imagens por cor
  Object.entries(images.colorImages).forEach(([colorId, colorImage]) => {
    if (colorImage && colorImage.length > 1) {
      errors.push(`Máximo 1 imagem por cor (${colorId})`);
    }
  });
  
  // Validar total de imagens
  const totalImages = images.basicImages.length + 
    Object.values(images.colorImages).filter(img => img && img.length > 0).length;
  
  if (totalImages > 9) { // 4 básicas + 5 cores = 9 máximo
    errors.push('Total de imagens excede o limite (máximo 9)');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};
```

---

## 🎯 LÓGICA DE CONSULTA DIRETA CONFIRMADA

### **📋 SISTEMA DE PRIORIDADE SIMPLES E EFICIENTE**

#### **1. PRIORIDADE MÁXIMA: SUBCATEGORIA ESPECÍFICA**
- **Quando**: Subcategoria tem tabela própria
- **Exemplo**: "Camisa de Time", "Anéis", "Cueca", "Meia", "Calcinha", "Sutiã"
- **Query**: `SELECT sizes, name, description, is_default, created_by FROM subcategory_size_tables WHERE subcategory_id = ? AND gender = ? AND is_active = true ORDER BY is_default DESC`
- **Retorno**: `{ type: 'subcategory', data: {...} }`
- **Lógica**: Vendedor escolhe entre tabela padrão (is_default=true) e personalizada (is_default=false)

#### **2. PRIORIDADE ALTA: CATEGORIA GERAL**
- **Quando**: Subcategoria não tem tabela própria
- **Exemplo**: "Camisetas Básicas", "Camisetas Polo", "Regatas", "Pijama", "Roupão"
- **Query**: `SELECT sizes, name, description, is_default, created_by FROM category_size_tables WHERE category_id = ? AND gender = ? AND is_active = true ORDER BY is_default DESC`
- **Retorno**: `{ type: 'category', data: {...} }`
- **Lógica**: Vendedor escolhe entre tabela padrão (is_default=true) e personalizada (is_default=false)

#### **3. FALLBACK: SEM TAMANHOS**
- **Quando**: Nem subcategoria nem categoria têm tabela
- **Exemplo**: "Bolsa", "Chaveiro", "Adesivo", "Joias" (sem tamanhos específicos)
- **Retorno**: `{ type: 'no-size', data: null }`

#### **4. SISTEMA DE TABELAS:**
- **Tabelas padrão do sistema** → Disponíveis para todos os vendedores (`is_default = true`)
- **Tabelas personalizadas do vendedor** → Disponíveis apenas para quem criou (`created_by = seller_id`)

### **🔧 IMPLEMENTAÇÃO DO HOOK UNIFICADO**

#### **Hook Único e Inteligente:**
```typescript
// Hook único que cobre TODAS as situações possíveis
const useSizeTable = (subcategoryId: string | null, categoryId: string, gender: string) => {
  const query = useQuery(
    ['size-table', subcategoryId || 'category', subcategoryId || categoryId, gender],
    async () => {
      // 1. Tentar subcategoria específica (se existir)
      if (subcategoryId) {
        const subcategoryTable = await getSubcategorySizeTable(subcategoryId, gender);
        if (subcategoryTable) {
          return { type: 'subcategory', data: subcategoryTable };
        }
      }

      // 2. Tentar categoria geral (se subcategoria não existir ou não tiver tabela)
      const categoryTable = await getCategorySizeTable(categoryId, gender);
      if (categoryTable) {
        return { type: 'category', data: categoryTable };
      }

      // 3. Retornar ausência de tamanhos (ex: bolsas, acessórios sem tamanho)
      return { type: 'no-size', data: null };
    },
    { 
      enabled: !!(subcategoryId || categoryId),
      retry: false, // Não tentar novamente se não encontrar
      staleTime: Infinity // Cache permanente para ausência de tamanhos
    }
  );

  return query;
};
```

#### **Funções de Busca Otimizadas:**
```typescript
// Função para buscar tabela de subcategoria
const getSubcategorySizeTable = async (subcategoryId: string, gender: string) => {
  const response = await supabase
    .from('subcategory_size_tables')
    .select('sizes, name, description, is_default, created_by')
    .eq('subcategory_id', subcategoryId)
    .eq('gender', gender)
    .eq('is_active', true)
    .order('is_default', { ascending: false });
  
  return response.data;
};

// Função para buscar tabela de categoria
const getCategorySizeTable = async (categoryId: string, gender: string) => {
  const response = await supabase
    .from('category_size_tables')
    .select('sizes, name, description, is_default, created_by')
    .eq('category_id', categoryId)
    .eq('gender', gender)
    .eq('is_active', true)
    .order('is_default', { ascending: false });
  
  return response.data;
};
```

#### **Uso no Componente:**
```typescript
// Uso simples e abrangente
const ProductSizeSelector = ({ subcategoryId, categoryId, gender }) => {
  const { data: sizeTable, isLoading, error } = useSizeTable(subcategoryId, categoryId, gender);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  // Lógica baseada no tipo de retorno
  switch (sizeTable?.type) {
    case 'subcategory':
      return <SizeTable data={sizeTable.data} type="subcategory" />;
    
    case 'category':
      return <SizeTable data={sizeTable.data} type="category" />;
    
    case 'no-size':
      return <NoSizeMessage message="Este produto não possui tamanhos" />;
    
    default:
      return <NoSizeMessage message="Tamanhos não disponíveis" />;
  }
};
```

### **✅ VANTAGENS DA LÓGICA OTIMIZADA:**

#### **1. COBERTURA TOTAL:**
- ✅ Subcategoria com tabela própria
- ✅ Subcategoria sem tabela (usa categoria)
- ✅ Categoria sem tabela (ausência de tamanhos)
- ✅ Erros de busca (fallback gracioso)

#### **2. PERFORMANCE OTIMIZADA:**
- ✅ Query condicional inteligente
- ✅ Cache permanente para ausência de tamanhos
- ✅ Sem retry desnecessário
- ✅ 1 hook para todas as situações

#### **3. MANUTENÇÃO SIMPLES:**
- ✅ Lógica centralizada
- ✅ Sem hooks específicos
- ✅ Fácil de debugar
- ✅ Fácil de estender

### **🔧 IMPLEMENTAÇÃO FRONTEND OTIMIZADA**

#### **1. Hook Unificado e Inteligente**
```typescript
// hooks/use-size-table.ts
export const useSizeTable = (subcategoryId: string | null, categoryId: string, gender: string) => {
  return useQuery(
    ['size-table', subcategoryId || 'category', subcategoryId || categoryId, gender],
    async () => {
      // 1. Tentar subcategoria específica (se existir)
      if (subcategoryId) {
        const subcategoryTable = await getSubcategorySizeTable(subcategoryId, gender);
        if (subcategoryTable) {
          return { type: 'subcategory', data: subcategoryTable };
        }
      }

      // 2. Tentar categoria geral (se subcategoria não existir ou não tiver tabela)
      const categoryTable = await getCategorySizeTable(categoryId, gender);
      if (categoryTable) {
        return { type: 'category', data: categoryTable };
      }

      // 3. Retornar ausência de tamanhos (ex: bolsas, acessórios sem tamanho)
      return { type: 'no-size', data: null };
    },
    { 
      enabled: !!(subcategoryId || categoryId),
      retry: false, // Não tentar novamente se não encontrar
      staleTime: Infinity // Cache permanente para ausência de tamanhos
    }
  );
};
```

#### **2. Funções de Busca Otimizadas**
```typescript
// services/size-table-service.ts
export const getSubcategorySizeTable = async (subcategoryId: string, gender: string) => {
  const response = await supabase
    .from('subcategory_size_tables')
    .select('*')
    .eq('subcategory_id', subcategoryId)
    .eq('gender', gender)
    .eq('is_active', true)
    .single();
  
  return response.data;
};

export const getCategorySizeTable = async (categoryId: string, gender: string) => {
  const response = await supabase
    .from('category_size_tables')
    .select('*')
    .eq('category_id', categoryId)
    .eq('gender', gender)
    .eq('is_active', true)
    .single();
  
  return response.data;
};
```

#### **3. Componente de Seleção de Tamanho Inteligente**
```typescript
// components/SizeSelector.tsx
interface SizeSelectorProps {
  subcategoryId?: string | null;
  categoryId: string;
  gender: string;
  selectedSize?: string;
  onSizeChange: (size: string) => void;
}

export const SizeSelector: React.FC<SizeSelectorProps> = ({
  subcategoryId,
  categoryId,
  gender,
  selectedSize,
  onSizeChange
}) => {
  const { data: sizeTable, isLoading, error } = useSizeTable(subcategoryId, categoryId, gender);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  // Lógica baseada no tipo de retorno
  switch (sizeTable?.type) {
    case 'subcategory':
      return <SizeTableSelector 
        tables={sizeTable.data} 
        type="subcategory" 
        selectedSize={selectedSize} 
        onSizeChange={onSizeChange} 
      />;
    
    case 'category':
      return <SizeTableSelector 
        tables={sizeTable.data} 
        type="category" 
        selectedSize={selectedSize} 
        onSizeChange={onSizeChange} 
      />;
    
    case 'no-size':
      return <NoSizeMessage message="Este produto não possui tamanhos" />;
    
    default:
      return <NoSizeMessage message="Tamanhos não disponíveis" />;
  }
};
```

#### **4. Componente de Seleção de Tabela de Tamanhos**
```typescript
// components/SizeTableSelector.tsx
interface SizeTableSelectorProps {
  tables: Array<{
    id: string;
    sizes: any;
    name: string;
    description: string;
    is_default: boolean;
    created_by: string;
  }>;
  type: 'subcategory' | 'category';
  selectedSize?: string;
  onSizeChange: (size: string) => void;
}

export const SizeTableSelector: React.FC<SizeTableSelectorProps> = ({ 
  tables, 
  type, 
  selectedSize, 
  onSizeChange 
}) => {
  const [selectedTable, setSelectedTable] = useState(tables[0]?.id);

  const currentTable = tables.find(table => table.id === selectedTable);

  return (
    <div className="size-table-selector">
      <h3>
        Tamanhos Disponíveis 
        <span className="table-type">({type === 'subcategory' ? 'Específico' : 'Geral'})</span>
      </h3>
      
      {/* Seleção de Tabela (se houver múltiplas) */}
      {tables.length > 1 && (
        <div className="table-selection">
          <label>Escolha a tabela de tamanhos:</label>
          <select 
            value={selectedTable} 
            onChange={(e) => setSelectedTable(e.target.value)}
          >
            {tables.map(table => (
              <option key={table.id} value={table.id}>
                {table.name} {table.is_default ? '(Padrão)' : '(Personalizada)'}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Grid de Tamanhos */}
      {currentTable && (
        <div className="size-grid">
          {Object.entries(currentTable.sizes).map(([size, measurements]) => (
            <button
              key={size}
              className={`size-option ${selectedSize === size ? 'selected' : ''}`}
              onClick={() => onSizeChange(size)}
            >
              <span className="size-label">{size}</span>
              <span className="size-measurements">{JSON.stringify(measurements)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
```

#### **5. Componente de Mensagem de Ausência**
```typescript
// components/NoSizeMessage.tsx
interface NoSizeMessageProps {
  message: string;
}

export const NoSizeMessage: React.FC<NoSizeMessageProps> = ({ message }) => {
  return (
    <div className="no-size-message">
      <div className="no-size-icon">📏</div>
      <p>{message}</p>
      <small>Este produto não possui variações de tamanho</small>
    </div>
  );
};
```

---

## 🚫 REMOÇÃO DO SISTEMA DE MARCAS

### **📋 JUSTIFICATIVA**

Como identificado pelo usuário, o sistema de marcas é **obsoleto** para nosso app porque:

1. **90% dos produtos** são de vendedores que criam suas próprias peças
2. **A marca é a própria loja** que está vendendo
3. **Revenda é mínima** e quando existe, a marca deve constar na descrição/nome
4. **Mais liberdade** para o vendedor descrever o produto

### **🔧 AÇÕES NECESSÁRIAS**

#### **1. Remover da Lógica de Implementação**
- ❌ Remover tabela `brands` 
- ❌ Remover campo `brand_id` de `products`
- ❌ Remover interfaces relacionadas a marcas
- ❌ Remover validações de marca

#### **2. Atualizar Sistema de Produtos**
```sql
-- Remover referências a marcas
ALTER TABLE products DROP COLUMN IF EXISTS brand_id;
DROP TABLE IF EXISTS brands CASCADE;

-- Atualizar interface para focar em descrição/nome
-- O vendedor inclui informações da marca na descrição se necessário
```

#### **3. Benefícios da Remoção**
- ✅ **Simplicidade**: Menos campos obrigatórios
- ✅ **Flexibilidade**: Vendedor descreve como quiser
- ✅ **Realidade**: Alinha com o modelo de negócio
- ✅ **Manutenção**: Menos código para manter

---

## 🔄 PLANO DE MIGRAÇÃO COMPLETO

### **📋 ANÁLISE DA ESTRUTURA ATUAL**

#### **Estrutura Atual da Tabela `size_tables`:**
```sql
- id: uuid (PK)
- seller_id: uuid (FK para seller_profiles) 
- name: varchar(50) (nome da tabela)
- type: varchar(20) ('standard' | 'custom')
- fit_type: varchar(20) ('regular' | 'slim' | 'oversized' | 'custom')
- is_default: boolean
- sizes: jsonb (array de tamanhos com medidas)
- description: text
- region: varchar(50) ('BR' | 'US' | 'EU' | 'GLOBAL')
- gender: varchar(20) ('MASCULINO' | 'FEMININO' | 'UNISEX')
- category_types: text[] (array de tipos de categoria)
- is_verified: boolean
- usage_count: integer
- last_used_at: timestamp
- standard_id: uuid (FK para size_standards)
```

#### **Dados Existentes:**
- **Total de registros:** 4 tabelas
- **Tipos:** 3 standard (Regular Fit, Slim Fit, Oversized) + 1 custom (teste)
- **Estrutura de dados:** Compatível com novo sistema
- **Status:** Dados de teste, podem ser migrados

### **🚀 ESTRATÉGIA DE MIGRAÇÃO**

#### **Fase 1: Backup e Preparação (15 min)**
```sql
-- 1. Criar backup completo
CREATE TABLE size_tables_backup AS SELECT * FROM size_tables;

-- 2. Verificar integridade dos dados
SELECT COUNT(*) FROM size_tables_backup;
SELECT COUNT(*) FROM size_tables;

-- 3. Documentar estrutura atual
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'size_tables' 
ORDER BY ordinal_position;
```

#### **Fase 2: Criação das Novas Tabelas (30 min)**
```sql
-- 1. Criar tabelas de vinculação
CREATE TABLE category_size_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  size_table_id UUID NOT NULL REFERENCES size_tables(id) ON DELETE CASCADE,
  is_default BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES seller_profiles(id),
  UNIQUE(category_id, size_table_id)
);

CREATE TABLE subcategory_size_tables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subcategory_id UUID NOT NULL REFERENCES product_subcategories(id) ON DELETE CASCADE,
  size_table_id UUID NOT NULL REFERENCES size_tables(id) ON DELETE CASCADE,
  is_default BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES seller_profiles(id),
  UNIQUE(subcategory_id, size_table_id)
);

-- 2. Criar tabela de templates
CREATE TABLE size_table_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  template_type VARCHAR(20) NOT NULL CHECK (template_type IN ('size_color', 'size_only', 'color_only', 'simple')),
  size_table_config JSONB NOT NULL,
  color_matrix_config JSONB DEFAULT '{}',
  category_id UUID REFERENCES product_categories(id),
  subcategory_id UUID REFERENCES product_subcategories(id),
  is_public BOOLEAN DEFAULT false,
  usage_count INTEGER DEFAULT 0,
  created_by UUID REFERENCES seller_profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Criar tabela de matriz tamanho+cor
CREATE TABLE size_color_matrix (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  size_table_id UUID NOT NULL REFERENCES size_tables(id) ON DELETE CASCADE,
  color_id UUID NOT NULL REFERENCES standard_colors(id) ON DELETE CASCADE,
  is_available BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(size_table_id, color_id)
);
```

#### **Fase 3: Modificação da Tabela `size_tables` (20 min)**
```sql
-- 1. Adicionar novas colunas
ALTER TABLE size_tables 
ADD COLUMN is_category_specific BOOLEAN DEFAULT false,
ADD COLUMN is_system_default BOOLEAN DEFAULT false,
ADD COLUMN version INTEGER DEFAULT 1,
ADD COLUMN is_archived BOOLEAN DEFAULT false,
ADD COLUMN validation_status VARCHAR(20) DEFAULT 'pending' CHECK (validation_status IN ('pending', 'approved', 'rejected')),
ADD COLUMN validation_notes TEXT,
ADD COLUMN last_validated_at TIMESTAMPTZ,
ADD COLUMN validated_by UUID REFERENCES seller_profiles(id),
ADD COLUMN tags TEXT[] DEFAULT '{}',
ADD COLUMN compatibility_rules JSONB DEFAULT '{}',
ADD COLUMN template_id UUID REFERENCES size_table_templates(id),
ADD COLUMN is_custom BOOLEAN DEFAULT false,
ADD COLUMN linked_category_id UUID REFERENCES product_categories(id),
ADD COLUMN linked_gender VARCHAR(20) CHECK (linked_gender IN ('MASCULINO', 'FEMININO', 'UNISEX'));

-- 2. Criar índices otimizados
CREATE INDEX idx_size_tables_system_default ON size_tables(is_system_default) WHERE is_archived = false;
CREATE INDEX idx_size_tables_category_specific ON size_tables(is_category_specific) WHERE is_archived = false;
CREATE INDEX idx_size_tables_validation ON size_tables(validation_status) WHERE is_archived = false;
CREATE INDEX idx_size_tables_gender_region ON size_tables(gender, region) WHERE is_archived = false;

-- 3. Atualizar dados existentes
UPDATE size_tables 
SET 
  is_system_default = CASE WHEN type = 'standard' THEN true ELSE false END,
  is_custom = CASE WHEN type = 'custom' THEN true ELSE false END,
  validation_status = 'approved',
  version = 1
WHERE id IN (SELECT id FROM size_tables);
```

#### **Fase 4: Limpeza dos Dados Antigos (10 min)**
```sql
-- 1. DELETAR dados antigos da size_tables (não migrar)
-- Os dados antigos serão removidos pois usaremos sistema direto
DELETE FROM size_tables WHERE is_system_default = false;

-- 2. Verificar limpeza
SELECT 
  'Dados antigos removidos' as status,
  COUNT(*) as total_restante 
FROM size_tables;
```

#### **Fase 5: Estruturação das Tabelas de Vinculação (20 min)**
```sql
-- 1. Adicionar campos de dados diretos nas tabelas de vinculação
ALTER TABLE category_size_tables 
ADD COLUMN sizes JSONB,
ADD COLUMN name VARCHAR(100),
ADD COLUMN description TEXT;

ALTER TABLE subcategory_size_tables 
ADD COLUMN sizes JSONB,
ADD COLUMN name VARCHAR(100),
ADD COLUMN description TEXT;

-- 2. Remover campo desnecessário (size_table_id)
ALTER TABLE category_size_tables DROP COLUMN size_table_id;
ALTER TABLE subcategory_size_tables DROP COLUMN size_table_id;
```

#### **Fase 6: Inserção dos Dados Diretos (45 min)**
```sql
-- 1. Inserir dados para subcategorias específicas
-- Anéis (Unissex)
INSERT INTO subcategory_size_tables (subcategory_id, sizes, name, description, gender, is_default)
SELECT id, 
  '[{"size":"16","description":"16mm","measurements":{"diametro":16}},{"size":"17","description":"17mm","measurements":{"diametro":17}},{"size":"18","description":"18mm","measurements":{"diametro":18}},{"size":"19","description":"19mm","measurements":{"diametro":19}},{"size":"20","description":"20mm","measurements":{"diametro":20}}]'::jsonb,
  'Anéis - Unissex',
  'Tabela de tamanhos para anéis unissex',
  'UNISEX',
  true
FROM product_subcategories WHERE name = 'Anéis';

-- Camisa de Time (Masculino)
INSERT INTO subcategory_size_tables (subcategory_id, sizes, name, description, gender, is_default)
SELECT id, 
  '[{"size":"P","description":"Pequeno","measurements":{"torax_min":88,"torax_max":92,"comprimento_min":70,"comprimento_max":72}},{"size":"M","description":"Médio","measurements":{"torax_min":96,"torax_max":100,"comprimento_min":72,"comprimento_max":74}},{"size":"G","description":"Grande","measurements":{"torax_min":104,"torax_max":108,"comprimento_min":74,"comprimento_max":76}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":112,"torax_max":116,"comprimento_min":76,"comprimento_max":78}}]'::jsonb,
  'Camisa de Time - Masculino',
  'Tabela de tamanhos para camisas de time masculino',
  'MASCULINO',
  true
FROM product_subcategories WHERE name = 'Camisa de Time';

-- Camisa de Time (Feminino)
INSERT INTO subcategory_size_tables (subcategory_id, sizes, name, description, gender, is_default)
SELECT id, 
  '[{"size":"P","description":"Pequeno","measurements":{"torax_min":80,"torax_max":84,"comprimento_min":65,"comprimento_max":67}},{"size":"M","description":"Médio","measurements":{"torax_min":88,"torax_max":92,"comprimento_min":67,"comprimento_max":69}},{"size":"G","description":"Grande","measurements":{"torax_min":96,"torax_max":100,"comprimento_min":69,"comprimento_max":71}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":104,"torax_max":108,"comprimento_min":71,"comprimento_max":73}}]'::jsonb,
  'Camisa de Time - Feminino',
  'Tabela de tamanhos para camisas de time feminino',
  'FEMININO',
  true
FROM product_subcategories WHERE name = 'Camisa de Time';

-- Cueca (Masculino)
INSERT INTO subcategory_size_tables (subcategory_id, sizes, name, description, gender, is_default)
SELECT id, 
  '[{"size":"P","description":"Pequeno","measurements":{"cintura_min":70,"cintura_max":76,"quadril_min":86,"quadril_max":92}},{"size":"M","description":"Médio","measurements":{"cintura_min":76,"cintura_max":82,"quadril_min":92,"quadril_max":98}},{"size":"G","description":"Grande","measurements":{"cintura_min":82,"cintura_max":88,"quadril_min":98,"quadril_max":104}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":88,"cintura_max":94,"quadril_min":104,"quadril_max":110}}]'::jsonb,
  'Cueca - Masculino',
  'Tabela de tamanhos para cuecas masculinas',
  'MASCULINO',
  true
FROM product_subcategories WHERE name = 'Cueca';

-- Meia (Unissex)
INSERT INTO subcategory_size_tables (subcategory_id, sizes, name, description, gender, is_default)
SELECT id, 
  '[{"size":"BR 33-36","description":"Pé 20.8-23.5cm","measurements":{"comprimento_min":20.8,"comprimento_max":23.5}},{"size":"BR 37-39","description":"Pé 23.6-25.7cm","measurements":{"comprimento_min":23.6,"comprimento_max":25.7}},{"size":"BR 40-42","description":"Pé 25.8-28.2cm","measurements":{"comprimento_min":25.8,"comprimento_max":28.2}},{"size":"BR 43-46","description":"Pé 28.3-31.7cm","measurements":{"comprimento_min":28.3,"comprimento_max":31.7}}]'::jsonb,
  'Meia - Unissex',
  'Tabela de tamanhos para meias unissex',
  'UNISEX',
  true
FROM product_subcategories WHERE name = 'Meia';

-- Cinto (Unissex)
INSERT INTO subcategory_size_tables (subcategory_id, sizes, name, description, gender, is_default)
SELECT id, 
  '[{"size":"85","description":"85cm","measurements":{"comprimento":85}},{"size":"90","description":"90cm","measurements":{"comprimento":90}},{"size":"95","description":"95cm","measurements":{"comprimento":95}},{"size":"100","description":"100cm","measurements":{"comprimento":100}},{"size":"105","description":"105cm","measurements":{"comprimento":105}},{"size":"110","description":"110cm","measurements":{"comprimento":110}}]'::jsonb,
  'Cinto - Unissex',
  'Tabela de tamanhos para cintos unissex',
  'UNISEX',
  true
FROM product_subcategories WHERE name = 'Cinto';

-- Calcinha (Feminino)
INSERT INTO subcategory_size_tables (subcategory_id, sizes, name, description, gender, is_default)
SELECT id, 
  '[{"size":"PP","description":"Muito pequeno","measurements":{"cintura_min":56,"cintura_max":61,"quadril_min":82,"quadril_max":87}},{"size":"P","description":"Pequeno","measurements":{"cintura_min":62,"cintura_max":68,"quadril_min":88,"quadril_max":93}},{"size":"M","description":"Médio","measurements":{"cintura_min":69,"cintura_max":76,"quadril_min":94,"quadril_max":101}},{"size":"G","description":"Grande","measurements":{"cintura_min":87,"cintura_max":94,"quadril_min":102,"quadril_max":109}},{"size":"GG","description":"Muito grande","measurements":{"cintura_min":95,"cintura_max":104,"quadril_min":110,"quadril_max":120}}]'::jsonb,
  'Calcinha - Feminino',
  'Tabela de tamanhos para calcinhas femininas',
  'FEMININO',
  true
FROM product_subcategories WHERE name = 'Calcinha';

-- Sutiã (Feminino)
INSERT INTO subcategory_size_tables (subcategory_id, sizes, name, description, gender, is_default)
SELECT id, 
  '[{"size":"36","description":"Tórax 68-71cm, Busto 80-83cm","measurements":{"torax_min":68,"torax_max":71,"busto_min":80,"busto_max":83}},{"size":"38","description":"Tórax 72-75cm, Busto 84-87cm","measurements":{"torax_min":72,"torax_max":75,"busto_min":84,"busto_max":87}},{"size":"40","description":"Tórax 76-79cm, Busto 88-91cm","measurements":{"torax_min":76,"torax_max":79,"busto_min":88,"busto_max":91}},{"size":"42","description":"Tórax 80-83cm, Busto 92-95cm","measurements":{"torax_min":80,"torax_max":83,"busto_min":92,"busto_max":95}},{"size":"44","description":"Tórax 84-87cm, Busto 96-99cm","measurements":{"torax_min":84,"torax_max":87,"busto_min":96,"busto_max":99}},{"size":"46","description":"Tórax 88-91cm, Busto 100-105cm","measurements":{"torax_min":88,"torax_max":91,"busto_min":100,"busto_max":105}},{"size":"48","description":"Tórax 92-95cm, Busto 106-111cm","measurements":{"torax_min":92,"torax_max":95,"busto_min":106,"busto_max":111}},{"size":"50","description":"Tórax 96-100cm, Busto 112-118cm","measurements":{"torax_min":96,"torax_max":100,"busto_min":112,"busto_max":118}}]'::jsonb,
  'Sutiã - Feminino',
  'Tabela de tamanhos para sutiãs femininos',
  'FEMININO',
  true
FROM product_subcategories WHERE name = 'Sutiã';

-- 2. Inserir dados para categorias gerais
-- Roupas Íntimas e Homewear (Masculino/Unissex)
INSERT INTO category_size_tables (category_id, sizes, name, description, gender, is_default)
SELECT id,
  '[{"size":"PP","description":"Muito pequeno","measurements":{"torax_min":82,"torax_max":88,"cintura_min":70,"cintura_max":76,"quadril_min":86,"quadril_max":92}},{"size":"P","description":"Pequeno","measurements":{"torax_min":88,"torax_max":94,"cintura_min":82,"cintura_max":90,"quadril_min":98,"quadril_max":104}},{"size":"M","description":"Médio","measurements":{"torax_min":94,"torax_max":100,"cintura_min":82,"cintura_max":90,"quadril_min":98,"quadril_max":104}},{"size":"G","description":"Grande","measurements":{"torax_min":100,"torax_max":106,"cintura_min":90,"cintura_max":98,"quadril_min":104,"quadril_max":110}},{"size":"GG","description":"Muito grande","measurements":{"torax_min":106,"torax_max":114,"cintura_min":98,"cintura_max":106,"quadril_min":110,"quadril_max":118}}]'::jsonb,
  'Roupas Íntimas e Homewear - Masculino/Unissex',
  'Tabela geral para roupas íntimas e homewear masculino e unissex',
  'MASCULINO',
  true
FROM product_categories WHERE name = 'Roupas Íntimas e Homewear';

-- Roupas Íntimas e Homewear (Feminino)
INSERT INTO category_size_tables (category_id, sizes, name, description, gender, is_default)
SELECT id,
  '[{"size":"PP","description":"Muito pequeno","measurements":{"busto_min":78,"busto_max":84,"cintura_min":58,"cintura_max":64,"quadril_min":84,"quadril_max":90}},{"size":"P","description":"Pequeno","measurements":{"busto_min":84,"busto_max":90,"cintura_min":66,"cintura_max":70,"quadril_min":90,"quadril_max":96}},{"size":"M","description":"Médio","measurements":{"busto_min":90,"busto_max":96,"cintura_min":70,"cintura_max":78,"quadril_min":96,"quadril_max":104}},{"size":"G","description":"Grande","measurements":{"busto_min":100,"busto_max":104,"cintura_min":78,"cintura_max":86,"quadril_min":104,"quadril_max":112}},{"size":"GG","description":"Muito grande","measurements":{"busto_min":107,"busto_max":112,"cintura_min":86,"cintura_max":96,"quadril_min":112,"quadril_max":122}}]'::jsonb,
  'Roupas Íntimas e Homewear - Feminino',
  'Tabela geral para roupas íntimas e homewear feminino',
  'FEMININO',
  true
FROM product_categories WHERE name = 'Roupas Íntimas e Homewear';
```

### **⚠️ RISCOS E MITIGAÇÕES**

#### **Riscos Identificados:**
1. **Perda de dados:** Backup completo criado
2. **Downtime:** Migração pode ser feita em horário de baixo uso
3. **Incompatibilidade:** Dados existentes são compatíveis
4. **Performance:** Índices otimizados criados

#### **Plano de Rollback:**
```sql
-- 1. Restaurar dados originais
DROP TABLE IF EXISTS size_tables CASCADE;
CREATE TABLE size_tables AS SELECT * FROM size_tables_backup;

-- 2. Restaurar constraints e índices originais
-- (Script de restauração completo)

-- 3. Verificar integridade
SELECT COUNT(*) FROM size_tables;
```

### **📊 CRONOGRAMA DETALHADO**

| Fase | Duração | Responsável | Status |
|------|---------|-------------|--------|
| 1. Backup e Preparação | 15 min | DBA | ✅ Pronto |
| 2. Criação das Novas Tabelas | 30 min | DBA | ✅ Pronto |
| 3. Modificação da Tabela `size_tables` | 20 min | DBA | ⏳ Pendente |
| 4. Limpeza dos Dados Antigos | 10 min | DBA | ⏳ Pendente |
| 5. Estruturação das Tabelas de Vinculação | 20 min | DBA | ⏳ Pendente |
| 6. Inserção dos Dados Diretos | 45 min | DBA | ⏳ Pendente |
| **TOTAL** | **2h 20min** | | |

### **🎯 PRÓXIMOS PASSOS**

1. **Aprovação do Plano:** Revisar e aprovar cronograma
2. **Agendamento:** Definir janela de manutenção
3. **Execução:** Seguir fases sequencialmente
4. **Validação:** Testes completos pós-migração
5. **Monitoramento:** Acompanhar performance por 48h

---

## ✅ Conclusão

Este plano implementa um sistema inteligente e flexível de tabelas de tamanho vinculadas a categorias, oferecendo:

1. **Automação:** Seleção automática de tabelas apropriadas
2. **Flexibilidade:** Criação de tabelas personalizadas
3. **Consistência:** Padrões uniformes por categoria
4. **Escalabilidade:** Fácil adição de novas categorias
5. **Usabilidade:** Interface intuitiva e eficiente

A implementação seguirá as melhores práticas de desenvolvimento, com foco na experiência do usuário e na manutenibilidade do código.

**🚀 O sistema está 100% pronto para implementação com migração segura dos dados existentes!**
