-- MIGRAÇÃO SIMPLIFICADA - TABELAS GLOBAIS + PERSONALIZADAS
-- Abordagem: Tabelas padrão sempre disponíveis + customs por vendedor

-- 1. CRIAR TABELA DE TAMANHOS GLOBAL
CREATE TABLE IF NOT EXISTS global_size_tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(50) NOT NULL UNIQUE,
  fit_type VARCHAR(20) NOT NULL CHECK (fit_type IN ('regular', 'slim', 'oversized')),
  sizes JSONB NOT NULL DEFAULT '[]',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. ATUALIZAR TABELA DE TAMANHOS PERSONALIZADAS
CREATE TABLE IF NOT EXISTS custom_size_tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  sizes JSONB NOT NULL DEFAULT '[]',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(seller_id, name)
);

-- 3. ATUALIZAR PRODUCTS PARA REFERENCIAR AMBAS
DO $$
BEGIN
  -- Remover coluna antiga se existir
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'size_table_id'
  ) THEN
    ALTER TABLE products DROP COLUMN size_table_id;
  END IF;
  
  -- Adicionar novas colunas
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'global_size_table_id'
  ) THEN
    ALTER TABLE products ADD COLUMN global_size_table_id UUID REFERENCES global_size_tables(id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'custom_size_table_id'
  ) THEN
    ALTER TABLE products ADD COLUMN custom_size_table_id UUID REFERENCES custom_size_tables(id);
  END IF;
  
  -- Constraint: um produto deve usar OU global OU custom, não ambos
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'products_size_table_check'
  ) THEN
    ALTER TABLE products ADD CONSTRAINT products_size_table_check 
    CHECK (
      (global_size_table_id IS NOT NULL AND custom_size_table_id IS NULL) OR
      (global_size_table_id IS NULL AND custom_size_table_id IS NOT NULL)
    );
  END IF;
END $$;

-- 4. INSERIR TABELAS GLOBAIS PADRÃO (SE NÃO EXISTIREM)
INSERT INTO global_size_tables (name, fit_type, sizes, description) VALUES
(
  'Regular Fit', 
  'regular',
  '[
     {"size":"PP","bust_min":78,"bust_max":82,"waist_min":60,"waist_max":64,"hips_min":84,"hips_max":88,"length_min":60,"length_max":65,"description":"Muito pequeno"},
     {"size":"P","bust_min":82,"bust_max":86,"waist_min":64,"waist_max":68,"hips_min":88,"hips_max":92,"length_min":62,"length_max":67,"description":"Pequeno"},
     {"size":"M","bust_min":86,"bust_max":90,"waist_min":68,"waist_max":72,"hips_min":92,"hips_max":96,"length_min":64,"length_max":69,"description":"Médio"},
     {"size":"G","bust_min":90,"bust_max":94,"waist_min":72,"waist_max":76,"hips_min":96,"hips_max":100,"length_min":66,"length_max":71,"description":"Grande"},
     {"size":"GG","bust_min":94,"bust_max":98,"waist_min":76,"waist_max":80,"hips_min":100,"hips_max":104,"length_min":68,"length_max":73,"description":"Muito grande"},
     {"size":"XG","bust_min":98,"bust_max":102,"waist_min":80,"waist_max":84,"hips_min":104,"hips_max":108,"length_min":70,"length_max":75,"description":"Extra grande"}
   ]'::jsonb,
  'Corte regular - mais comum e versátil'
),
(
  'Slim Fit', 
  'slim',
  '[
     {"size":"PP","bust_min":76,"bust_max":80,"waist_min":58,"waist_max":62,"hips_min":82,"hips_max":86,"length_min":60,"length_max":65,"description":"Muito pequeno - ajustado"},
     {"size":"P","bust_min":80,"bust_max":84,"waist_min":62,"waist_max":66,"hips_min":86,"hips_max":90,"length_min":62,"length_max":67,"description":"Pequeno - ajustado"},
     {"size":"M","bust_min":84,"bust_max":88,"waist_min":66,"waist_max":70,"hips_min":90,"hips_max":94,"length_min":64,"length_max":69,"description":"Médio - ajustado"},
     {"size":"G","bust_min":88,"bust_max":92,"waist_min":70,"waist_max":74,"hips_min":94,"hips_max":98,"length_min":66,"length_max":71,"description":"Grande - ajustado"},
     {"size":"GG","bust_min":92,"bust_max":96,"waist_min":74,"waist_max":78,"hips_min":98,"hips_max":102,"length_min":68,"length_max":73,"description":"Muito grande - ajustado"},
     {"size":"XG","bust_min":96,"bust_max":100,"waist_min":78,"waist_max":82,"hips_min":102,"hips_max":106,"length_min":70,"length_max":75,"description":"Extra grande - ajustado"}
   ]'::jsonb,
  'Corte slim - mais ajustado ao corpo'
),
(
  'Oversized', 
  'oversized',
  '[
     {"size":"PP","bust_min":82,"bust_max":86,"waist_min":64,"waist_max":68,"hips_min":88,"hips_max":92,"length_min":58,"length_max":63,"description":"Muito pequeno - amplo"},
     {"size":"P","bust_min":86,"bust_max":90,"waist_min":68,"waist_max":72,"hips_min":92,"hips_max":96,"length_min":60,"length_max":65,"description":"Pequeno - amplo"},
     {"size":"M","bust_min":90,"bust_max":94,"waist_min":72,"waist_max":76,"hips_min":96,"hips_max":100,"length_min":62,"length_max":67,"description":"Médio - amplo"},
     {"size":"G","bust_min":94,"bust_max":98,"waist_min":76,"waist_max":80,"hips_min":100,"hips_max":104,"length_min":64,"length_max":69,"description":"Grande - amplo"},
     {"size":"GG","bust_min":98,"bust_max":102,"waist_min":80,"waist_max":84,"hips_min":104,"hips_max":108,"length_min":66,"length_max":71,"description":"Muito grande - amplo"},
     {"size":"XG","bust_min":102,"bust_max":106,"waist_min":84,"waist_max":88,"hips_min":108,"hips_max":112,"length_min":68,"length_max":73,"description":"Extra grande - amplo"}
   ]'::jsonb,
  'Corte oversized - mais amplo e confortável'
)
ON CONFLICT (name) DO NOTHING;

-- 5. RLS PARA TABELAS PERSONALIZADAS
ALTER TABLE custom_size_tables ENABLE ROW LEVEL SECURITY;

CREATE POLICY "seller_custom_tables_all" ON custom_size_tables
  USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()))
  WITH CHECK (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- 6. ÍNDICES OTIMIZADOS
CREATE INDEX IF NOT EXISTS idx_custom_size_tables_seller ON custom_size_tables(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_global_size_table ON products(global_size_table_id) WHERE global_size_table_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_products_custom_size_table ON products(custom_size_table_id) WHERE custom_size_table_id IS NOT NULL;

-- 7. FUNÇÃO PARA ATUALIZAR TIMESTAMP EM CUSTOM TABLES
CREATE OR REPLACE FUNCTION update_custom_size_tables_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_custom_size_tables_updated_at_trigger
  BEFORE UPDATE ON custom_size_tables
  FOR EACH ROW
  EXECUTE FUNCTION update_custom_size_tables_updated_at();

-- 8. LIMPEZA - REMOVER TABELAS ANTIGAS SE EXISTIREM
DO $$
BEGIN
  -- Remover tabela antiga se estiver vazia
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'size_tables') THEN
    IF NOT EXISTS (SELECT 1 FROM size_tables LIMIT 1) THEN
      DROP TABLE size_tables CASCADE;
      RAISE NOTICE '🧹 Tabela size_tables antiga removida (estava vazia)';
    ELSE
      RAISE NOTICE '⚠️ Tabela size_tables antiga mantida (contém dados)';
    END IF;
  END IF;
END $$;

-- 9. VERIFICAÇÕES FINAIS
DO $$
DECLARE
  global_count INTEGER;
  custom_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO global_count FROM global_size_tables;
  SELECT COUNT(*) INTO custom_count FROM custom_size_tables;
  
  RAISE NOTICE '✅ Migração simplificada concluída!';
  RAISE NOTICE '📊 Tabelas globais: %', global_count;
  RAISE NOTICE '📊 Tabelas personalizadas: %', custom_count;
  RAISE NOTICE '';
  RAISE NOTICE '🎯 Nova estrutura:';
  RAISE NOTICE '   ✅ 3 tabelas globais sempre disponíveis';
  RAISE NOTICE '   ✅ Vendedores podem criar tabelas personalizadas';
  RAISE NOTICE '   ✅ Produtos usam OU global OU custom (não ambos)';
  RAISE NOTICE '   ✅ UX simplificada no app';
END $$;
