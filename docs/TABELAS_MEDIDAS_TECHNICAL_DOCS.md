# 📚 DOCUMENTAÇÃO TÉCNICA - TABELAS DE MEDIDAS MODIFY

**Data:** 15/01/2025  
**Versão:** 1.0  
**Audience:** Desenvolvedores Backend/Frontend  
**Status:** Implementação Pronta

---

## 🎯 VISÃO GERAL

Este documento fornece informações técnicas detalhadas sobre as tabelas de medidas do sistema Modify, incluindo estruturas, relacionamentos, APIs e exemplos de uso.

### **Tabelas Principais:**

- `size_tables` - Tabelas de tamanhos dos vendedores
- `body_measurements` - Medidas corporais dos usuários
- `size_standards` - Padrões internacionais de tamanhos

---

## 🗄️ ESTRUTURA DAS TABELAS

### **1. TABELA `size_tables`**

#### **Propósito:**

Armazena tabelas de tamanhos criadas pelos vendedores, incluindo medidas específicas para cada tamanho.

#### **Estrutura Completa:**

```sql
CREATE TABLE size_tables (
    -- Identificação
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES seller_profiles(id),

    -- Informações básicas
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) DEFAULT 'standard' CHECK (type IN ('standard', 'custom')),
    fit_type VARCHAR(50) DEFAULT 'regular' CHECK (fit_type IN ('regular', 'slim', 'oversized', 'custom')),
    is_default BOOLEAN DEFAULT false,

    -- Metadados
    region VARCHAR(50) DEFAULT 'BR' CHECK (region IN ('BR', 'US', 'EU', 'GLOBAL')),
    gender VARCHAR(20) DEFAULT 'UNISEX' CHECK (gender IN ('MASCULINO', 'FEMININO', 'UNISEX')),
    category_types TEXT[] DEFAULT '{}',
    is_verified BOOLEAN DEFAULT false,

    -- Estatísticas
    usage_count INTEGER DEFAULT 0 CHECK (usage_count >= 0),
    last_used_at TIMESTAMPTZ,

    -- Relacionamentos
    standard_id UUID REFERENCES size_standards(id),

    -- Dados
    sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
    description TEXT,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);
```

#### **Estrutura do Campo `sizes` (JSONB):**

```json
[
  {
    "size": "M",
    "measurements": {
      "bust": { "min": 86, "max": 90 },
      "waist": { "min": 68, "max": 72 },
      "hips": { "min": 92, "max": 96 },
      "length": { "min": 64, "max": 69 }
    },
    "description": "Médio",
    "is_available": true
  }
]
```

#### **Índices:**

```sql
CREATE INDEX idx_size_tables_seller_id ON size_tables(seller_id);
CREATE INDEX idx_size_tables_region_gender ON size_tables(region, gender);
CREATE INDEX idx_size_tables_type ON size_tables(type);
CREATE INDEX idx_size_tables_verified ON size_tables(is_verified);
CREATE INDEX idx_size_tables_usage ON size_tables(usage_count DESC);
CREATE INDEX idx_size_tables_standard_id ON size_tables(standard_id);
```

### **2. TABELA `body_measurements`**

#### **Propósito:**

Armazena medidas corporais dos usuários, permitindo histórico e múltiplas fontes de medição.

#### **Estrutura Completa:**

```sql
CREATE TABLE body_measurements (
    -- Identificação
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),

    -- Informações da medição
    source VARCHAR(50) DEFAULT 'MANUAL' CHECK (source IN ('MANUAL', 'AIMIRR', 'PHOTO_SCAN', 'PROFESSIONAL')),
    measurement_set_name VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    confidence_score DECIMAL(5,2) CHECK (confidence_score >= 0 AND confidence_score <= 100),

    -- Contexto da medição
    measurement_date DATE DEFAULT CURRENT_DATE CHECK (measurement_date <= CURRENT_DATE),
    measurement_location VARCHAR(100),
    measurement_device VARCHAR(100),
    body_type VARCHAR(50) CHECK (body_type IN ('MESOMORFO', 'ECTOMORFO', 'ENDOMORFO')),
    preferred_fit VARCHAR(50) CHECK (preferred_fit IN ('AJUSTADO', 'REGULAR', 'AMPLO')),

    -- Medidas corporais
    height DECIMAL(5,2),
    weight DECIMAL(5,2),
    chest DECIMAL(5,2),
    waist DECIMAL(5,2),
    hips DECIMAL(5,2),
    bust DECIMAL(5,2),
    underbust DECIMAL(5,2),
    shoulder_width DECIMAL(5,2),
    arm_length DECIMAL(5,2),
    bicep DECIMAL(5,2),
    forearm DECIMAL(5,2),
    wrist DECIMAL(5,2),
    inseam DECIMAL(5,2),
    outseam DECIMAL(5,2),
    thigh DECIMAL(5,2),
    knee DECIMAL(5,2),
    calf DECIMAL(5,2),
    ankle DECIMAL(5,2),
    neck DECIMAL(5,2),
    back_width DECIMAL(5,2),
    front_chest_width DECIMAL(5,2),
    sleeve_length DECIMAL(5,2),
    torso_length DECIMAL(5,2),

    -- Integração externa
    external_id VARCHAR(100),
    raw_api_response JSON,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);
```

#### **Índices:**

```sql
CREATE INDEX idx_body_measurements_user_active ON body_measurements(user_id, is_active);
CREATE INDEX idx_body_measurements_source ON body_measurements(source);
CREATE INDEX idx_body_measurements_date ON body_measurements(measurement_date);
CREATE INDEX idx_body_measurements_confidence ON body_measurements(confidence_score);
```

### **3. TABELA `size_standards`**

#### **Propósito:**

Padroniza tabelas de tamanhos com base em normas internacionais.

#### **Estrutura Completa:**

```sql
CREATE TABLE size_standards (
    -- Identificação
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Informações do padrão
    name VARCHAR(100) NOT NULL,
    region VARCHAR(50) NOT NULL,
    category_type VARCHAR(50) NOT NULL,
    gender VARCHAR(20) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),

    -- Constraints
    UNIQUE(name, region, category_type, gender)
);
```

#### **Dados Padrão:**

```sql
INSERT INTO size_standards (name, region, category_type, gender, description) VALUES
('ISO 8559', 'GLOBAL', 'CLOTHING', 'FEMININO', 'Padrão internacional para medidas femininas'),
('ISO 8559', 'GLOBAL', 'CLOTHING', 'MASCULINO', 'Padrão internacional para medidas masculinas'),
('EN 13402', 'EU', 'CLOTHING', 'UNISEX', 'Sistema europeu de tamanhos'),
('ASTM D5585', 'US', 'CLOTHING', 'FEMININO', 'Padrão americano para medidas femininas'),
('ABNT NBR 13377', 'BR', 'CLOTHING', 'UNISEX', 'Padrão brasileiro de tamanhos');
```

---

## 🔗 RELACIONAMENTOS

### **Diagrama de Relacionamentos:**

```
users (1) ──────── (N) body_measurements
  │
  └── (1) ──────── (N) orders
                    │
                    └── (N) order_items
                          │
                          └── (1) products
                                │
                                └── (N) size_tables (via size_table_id)

seller_profiles (1) ──── (N) size_tables
  │
  └── (1) ──────── (N) products

size_standards (1) ──── (N) size_tables
```

### **Relacionamentos Detalhados:**

#### **1. `users` ↔ `body_measurements`**

- **Tipo:** 1:N
- **Chave:** `users.id` → `body_measurements.user_id`
- **Uso:** Histórico de medidas corporais
- **Constraints:** Usuário deve existir

#### **2. `seller_profiles` ↔ `size_tables`**

- **Tipo:** 1:N
- **Chave:** `seller_profiles.id` → `size_tables.seller_id`
- **Uso:** Tabelas específicas do vendedor
- **Constraints:** Vendedor deve existir

#### **3. `products` ↔ `size_tables`**

- **Tipo:** N:1
- **Chave:** `products.size_table_id` → `size_tables.id`
- **Uso:** Produto referencia tabela de tamanhos
- **Constraints:** Tabela deve existir

#### **4. `size_standards` ↔ `size_tables`**

- **Tipo:** 1:N
- **Chave:** `size_standards.id` → `size_tables.standard_id`
- **Uso:** Padronização das tabelas
- **Constraints:** Padrão deve existir

---

## 🚀 APIs E ENDPOINTS

### **1. Tabelas de Tamanhos**

#### **GET /api/size-tables**

```typescript
// Buscar tabelas de um vendedor
GET /api/size-tables?seller_id=uuid&region=BR&gender=UNISEX

Response: {
  data: [
    {
      id: "uuid",
      name: "Regular Fit",
      type: "standard",
      fit_type: "regular",
      region: "BR",
      gender: "UNISEX",
      category_types: ["CLOTHING"],
      is_verified: true,
      usage_count: 15,
      sizes: [...],
      standard_name: "ABNT NBR 13377"
    }
  ]
}
```

#### **POST /api/size-tables**

```typescript
// Criar nova tabela
POST /api/size-tables

Body: {
  seller_id: "uuid",
  name: "Minha Tabela",
  type: "custom",
  fit_type: "regular",
  region: "BR",
  gender: "UNISEX",
  category_types: ["CLOTHING"],
  sizes: [
    {
      size: "M",
      measurements: {
        bust: { min: 86, max: 90 },
        waist: { min: 68, max: 72 },
        hips: { min: 92, max: 96 }
      },
      description: "Médio"
    }
  ]
}
```

#### **PUT /api/size-tables/:id**

```typescript
// Atualizar tabela
PUT /api/size-tables/uuid

Body: {
  name: "Nome Atualizado",
  sizes: [...],
  is_verified: true
}
```

### **2. Medidas Corporais**

#### **GET /api/body-measurements**

```typescript
// Buscar medidas de um usuário
GET /api/body-measurements?user_id=uuid&active_only=true

Response: {
  data: [
    {
      id: "uuid",
      measurement_set_name: "Medidas Iniciais",
      source: "MANUAL",
      confidence_score: 95.0,
      measurement_date: "2025-01-15",
      body_type: "MESOMORFO",
      preferred_fit: "REGULAR",
      height: 170.0,
      weight: 65.0,
      chest: 90.0,
      waist: 70.0,
      hips: 95.0
    }
  ]
}
```

#### **POST /api/body-measurements**

```typescript
// Criar novas medidas
POST /api/body-measurements

Body: {
  user_id: "uuid",
  source: "MANUAL",
  measurement_set_name: "Medidas Atualizadas",
  confidence_score: 95.0,
  body_type: "MESOMORFO",
  preferred_fit: "REGULAR",
  height: 170.0,
  weight: 65.0,
  chest: 90.0,
  waist: 70.0,
  hips: 95.0
}
```

### **3. Padrões de Tamanhos**

#### **GET /api/size-standards**

```typescript
// Buscar padrões disponíveis
GET /api/size-standards?region=BR&category_type=CLOTHING

Response: {
  data: [
    {
      id: "uuid",
      name: "ABNT NBR 13377",
      region: "BR",
      category_type: "CLOTHING",
      gender: "UNISEX",
      description: "Padrão brasileiro de tamanhos"
    }
  ]
}
```

---

## 💻 EXEMPLOS DE USO

### **1. Backend (Node.js/TypeScript)**

#### **Modelo de Tabela de Tamanhos:**

```typescript
interface SizeTable {
  id: string;
  seller_id: string;
  name: string;
  type: "standard" | "custom";
  fit_type: "regular" | "slim" | "oversized" | "custom";
  region: "BR" | "US" | "EU" | "GLOBAL";
  gender: "MASCULINO" | "FEMININO" | "UNISEX";
  category_types: string[];
  is_verified: boolean;
  usage_count: number;
  last_used_at?: Date;
  standard_id?: string;
  sizes: SizeMeasurement[];
  description?: string;
  created_at: Date;
  updated_at: Date;
}

interface SizeMeasurement {
  size: string;
  measurements: {
    bust: { min: number; max: number };
    waist: { min: number; max: number };
    hips: { min: number; max: number };
    length: { min: number; max: number };
  };
  description: string;
  is_available: boolean;
}
```

#### **Service para Tabelas de Tamanhos:**

```typescript
class SizeTableService {
  async createSizeTable(data: CreateSizeTableData): Promise<SizeTable> {
    const sizeTable = await supabase
      .from("size_tables")
      .insert(data)
      .select()
      .single();

    return sizeTable.data;
  }

  async getSizeTablesBySeller(sellerId: string): Promise<SizeTable[]> {
    const { data } = await supabase
      .from("size_tables")
      .select(
        `
        *,
        size_standards!standard_id (
          name,
          description
        )
      `
      )
      .eq("seller_id", sellerId)
      .order("is_default", { ascending: false })
      .order("usage_count", { ascending: false });

    return data || [];
  }

  async incrementUsage(sizeTableId: string): Promise<void> {
    await supabase.rpc("increment_size_table_usage", {
      table_id: sizeTableId,
    });
  }
}
```

### **2. Frontend (React/TypeScript)**

#### **Hook para Tabelas de Tamanhos:**

```typescript
export const useSizeTables = (sellerId: string) => {
  const [sizeTables, setSizeTables] = useState<SizeTable[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSizeTables = async () => {
      try {
        const response = await fetch(`/api/size-tables?seller_id=${sellerId}`);
        const data = await response.json();
        setSizeTables(data.data);
      } catch (error) {
        console.error("Erro ao buscar tabelas:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSizeTables();
  }, [sellerId]);

  return { sizeTables, loading };
};
```

#### **Componente de Tabela de Tamanhos:**

```typescript
interface SizeTableProps {
  sizeTable: SizeTable;
  onSelect: (size: string) => void;
}

export const SizeTableComponent: React.FC<SizeTableProps> = ({
  sizeTable,
  onSelect
}) => {
  return (
    <div className="size-table">
      <h3>{sizeTable.name}</h3>
      <p>Tipo: {sizeTable.fit_type}</p>
      <p>Região: {sizeTable.region}</p>

      <table>
        <thead>
          <tr>
            <th>Tamanho</th>
            <th>Busto</th>
            <th>Cintura</th>
            <th>Quadril</th>
            <th>Comprimento</th>
          </tr>
        </thead>
        <tbody>
          {sizeTable.sizes.map((size) => (
            <tr key={size.size}>
              <td>{size.size}</td>
              <td>{size.measurements.bust.min}-{size.measurements.bust.max}cm</td>
              <td>{size.measurements.waist.min}-{size.measurements.waist.max}cm</td>
              <td>{size.measurements.hips.min}-{size.measurements.hips.max}cm</td>
              <td>{size.measurements.length.min}-{size.measurements.length.max}cm</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
```

### **3. Queries Supabase**

#### **Buscar Tabelas com Informações Completas:**

```typescript
const { data, error } = await supabase
  .from("size_tables")
  .select(
    `
    *,
    size_standards!standard_id (
      name,
      description
    ),
    seller_profiles!seller_id (
      brand_name
    )
  `
  )
  .eq("seller_id", sellerId)
  .eq("is_verified", true);
```

#### **Buscar Medidas Ativas do Usuário:**

```typescript
const { data, error } = await supabase
  .from("body_measurements")
  .select("*")
  .eq("user_id", userId)
  .eq("is_active", true)
  .order("measurement_date", { ascending: false })
  .limit(1)
  .single();
```

---

## 🔧 FUNÇÕES AUXILIARES

### **1. Funções SQL**

#### **Incrementar Contador de Uso:**

```sql
CREATE OR REPLACE FUNCTION increment_size_table_usage(table_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE size_tables
    SET
        usage_count = usage_count + 1,
        last_used_at = now()
    WHERE id = table_id;
END;
$$ LANGUAGE plpgsql;
```

#### **Desativar Medidas Antigas:**

```sql
CREATE OR REPLACE FUNCTION deactivate_old_measurements(user_id UUID, keep_measurement_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE body_measurements
    SET is_active = false
    WHERE body_measurements.user_id = deactivate_old_measurements.user_id
    AND id != keep_measurement_id
    AND is_active = true;
END;
$$ LANGUAGE plpgsql;
```

### **2. Views Úteis**

#### **View Completa de Tabelas de Tamanhos:**

```sql
CREATE OR REPLACE VIEW v_size_tables_complete AS
SELECT
    st.id,
    st.name,
    st.type,
    st.fit_type,
    st.region,
    st.gender,
    st.category_types,
    st.is_verified,
    st.usage_count,
    st.last_used_at,
    st.is_default,
    ss.name as standard_name,
    ss.description as standard_description,
    sp.brand_name as seller_name,
    jsonb_array_length(st.sizes) as total_sizes,
    st.created_at,
    st.updated_at
FROM size_tables st
LEFT JOIN size_standards ss ON st.standard_id = ss.id
LEFT JOIN seller_profiles sp ON st.seller_id = sp.id;
```

---

## 📊 MONITORAMENTO E MÉTRICAS

### **1. Queries de Monitoramento**

#### **Tabelas Mais Utilizadas:**

```sql
SELECT
    st.name,
    st.usage_count,
    COUNT(p.id) as products_count,
    st.last_used_at
FROM size_tables st
LEFT JOIN products p ON p.size_table_id = st.id
GROUP BY st.id, st.name, st.usage_count, st.last_used_at
ORDER BY st.usage_count DESC
LIMIT 10;
```

#### **Estatísticas de Medidas:**

```sql
SELECT
    source,
    COUNT(*) as total_measurements,
    AVG(confidence_score) as avg_confidence,
    COUNT(DISTINCT user_id) as unique_users
FROM body_measurements
WHERE is_active = true
GROUP BY source
ORDER BY total_measurements DESC;
```

### **2. Alertas Recomendados**

- **Tabelas não utilizadas:** `usage_count = 0` por mais de 30 dias
- **Medidas com baixa confiança:** `confidence_score < 70`
- **Tabelas não verificadas:** `is_verified = false` por mais de 7 dias

---

## 🚨 TROUBLESHOOTING

### **1. Problemas Comuns**

#### **Erro: "Tabela de tamanhos não encontrada"**

```sql
-- Verificar se a tabela existe
SELECT * FROM size_tables WHERE id = 'uuid';

-- Verificar se o vendedor tem tabelas
SELECT * FROM size_tables WHERE seller_id = 'uuid';
```

#### **Erro: "Medidas não encontradas"**

```sql
-- Verificar medidas do usuário
SELECT * FROM body_measurements WHERE user_id = 'uuid' AND is_active = true;

-- Verificar se há medidas inativas
SELECT * FROM body_measurements WHERE user_id = 'uuid';
```

#### **Erro: "JSON inválido"**

```sql
-- Verificar estrutura do JSON
SELECT id, name, jsonb_pretty(sizes) FROM size_tables WHERE id = 'uuid';

-- Validar estrutura
SELECT id, name FROM size_tables WHERE sizes = '[]'::jsonb;
```

### **2. Queries de Diagnóstico**

#### **Verificar Integridade:**

```sql
-- Produtos sem tabela de tamanhos
SELECT COUNT(*) FROM products WHERE size_table_id IS NULL AND status = 'ACTIVE';

-- Tabelas sem vendedor
SELECT COUNT(*) FROM size_tables WHERE seller_id IS NULL;

-- Medidas sem usuário
SELECT COUNT(*) FROM body_measurements WHERE user_id IS NULL;
```

#### **Verificar Performance:**

```sql
-- Verificar uso de índices
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM body_measurements
WHERE user_id = 'uuid' AND is_active = true;

-- Verificar tamanho das tabelas
SELECT
    tablename,
    pg_size_pretty(pg_total_relation_size(tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
AND tablename IN ('size_tables', 'body_measurements', 'size_standards');
```

---

## 📚 REFERÊNCIAS

### **1. Documentação Supabase**

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL JSONB](https://www.postgresql.org/docs/current/datatype-json.html)
- [PostgreSQL Indexes](https://www.postgresql.org/docs/current/indexes.html)

### **2. Padrões de Tamanhos**

- [ISO 8559](https://www.iso.org/standard/36380.html)
- [EN 13402](https://www.en-standard.eu/bs-en-13402-1-2001-size-designation-of-clothes-primary-and-secondary-dimensions/)
- [ASTM D5585](https://www.astm.org/d5585-11r17.html)

### **3. Boas Práticas**

- [Database Design Best Practices](https://www.postgresql.org/docs/current/ddl.html)
- [JSON in PostgreSQL](https://www.postgresql.org/docs/current/functions-json.html)
- [Performance Tuning](https://www.postgresql.org/docs/current/performance-tips.html)

---

**Documento criado por:** Sistema de Análise Modify  
**Última atualização:** 15/01/2025  
**Versão:** 1.0  
**Status:** Implementação Pronta
