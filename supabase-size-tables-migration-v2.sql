-- ================================================================
-- MIGRAÇÃO APRIMORADA PARA SISTEMA DE TABELAS DE TAMANHOS
-- ================================================================
-- Esta versão usa campos MIN/MAX para melhor padronização e UX

-- ================================================================
-- VERIFICAÇÕES DE SEGURANÇA ANTES DE EXECUTAR
-- ================================================================

DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'size_tables') THEN
    RAISE NOTICE 'ATENÇÃO: Tabela size_tables já existe. Este script pode ser executado com segurança.';
  ELSE
    RAISE NOTICE 'OK: Tabela size_tables não existe. Prosseguindo com a criação.';
  END IF;
END $$;

-- ================================================================
-- 1. CRIAR TABELA DE TABELAS DE TAMANHOS (VERSÃO APRIMORADA)
-- ================================================================

CREATE TABLE IF NOT EXISTS size_tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  name VARCHAR(50) NOT NULL,
  type VARCHAR(20) DEFAULT 'standard' CHECK (type IN ('standard', 'custom')),
  fit_type VARCHAR(20) DEFAULT 'regular' CHECK (fit_type IN ('regular', 'slim', 'oversized', 'custom')),
  is_default BOOLEAN DEFAULT FALSE,
  sizes JSONB NOT NULL DEFAULT '[]',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ================================================================
-- 2. ADICIONAR COLUNA size_table_id À TABELA PRODUCTS (SE NÃO EXISTIR)
-- ================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'size_table_id'
  ) THEN
    ALTER TABLE products 
    ADD COLUMN size_table_id UUID REFERENCES size_tables(id) ON DELETE SET NULL;
    RAISE NOTICE 'Coluna size_table_id adicionada à tabela products';
  ELSE
    RAISE NOTICE 'Coluna size_table_id já existe na tabela products';
  END IF;
END $$;

-- ================================================================
-- 3. CRIAR ÍNDICES PARA PERFORMANCE
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_size_tables_seller_id ON size_tables(seller_id);
CREATE INDEX IF NOT EXISTS idx_size_tables_is_default ON size_tables(seller_id, is_default);
CREATE INDEX IF NOT EXISTS idx_products_size_table_id ON products(size_table_id);

-- ================================================================
-- 4. CONFIGURAR RLS (Row Level Security)
-- ================================================================

ALTER TABLE size_tables ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'size_tables' AND policyname = 'Sellers can view own size tables'
  ) THEN
    CREATE POLICY "Sellers can view own size tables" ON size_tables
      FOR SELECT USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'size_tables' AND policyname = 'Sellers can create own size tables'
  ) THEN
    CREATE POLICY "Sellers can create own size tables" ON size_tables
      FOR INSERT WITH CHECK (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'size_tables' AND policyname = 'Sellers can update own size tables'
  ) THEN
    CREATE POLICY "Sellers can update own size tables" ON size_tables
      FOR UPDATE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'size_tables' AND policyname = 'Sellers can delete own size tables'
  ) THEN
    CREATE POLICY "Sellers can delete own size tables" ON size_tables
      FOR DELETE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));
  END IF;
END $$;

-- ================================================================
-- 5. FUNÇÃO PARA CRIAR TABELAS PADRÃO (VERSÃO COM MIN/MAX)
-- ================================================================

CREATE OR REPLACE FUNCTION create_default_size_tables()
RETURNS TRIGGER AS $$
DECLARE
  new_seller_id UUID;
  regular_sizes JSONB;
  slim_sizes JSONB;
  oversized_sizes JSONB;
BEGIN
  new_seller_id := NEW.id;
  
  -- Verificar se já existem tabelas para este vendedor
  IF EXISTS (SELECT 1 FROM size_tables WHERE seller_id = new_seller_id) THEN
    RETURN NEW;
  END IF;
  
  -- Definir tamanhos padrão com campos min/max separados
  regular_sizes := '[
    {
      "size": "PP", 
      "bust_min": 78, "bust_max": 82,
      "waist_min": 60, "waist_max": 64,
      "hips_min": 84, "hips_max": 88,
      "length_min": 60, "length_max": 65,
      "description": "Muito pequeno - ideal para pessoas com medidas pequenas"
    },
    {
      "size": "P", 
      "bust_min": 82, "bust_max": 86,
      "waist_min": 64, "waist_max": 68,
      "hips_min": 88, "hips_max": 92,
      "length_min": 62, "length_max": 67,
      "description": "Pequeno - tamanho padrão para pessoas com medidas menores"
    },
    {
      "size": "M", 
      "bust_min": 86, "bust_max": 90,
      "waist_min": 68, "waist_max": 72,
      "hips_min": 92, "hips_max": 96,
      "length_min": 64, "length_max": 69,
      "description": "Médio - tamanho mais comum e versátil"
    },
    {
      "size": "G", 
      "bust_min": 90, "bust_max": 94,
      "waist_min": 72, "waist_max": 76,
      "hips_min": 96, "hips_max": 100,
      "length_min": 66, "length_max": 71,
      "description": "Grande - para pessoas com medidas maiores"
    },
    {
      "size": "GG", 
      "bust_min": 94, "bust_max": 98,
      "waist_min": 76, "waist_max": 80,
      "hips_min": 100, "hips_max": 104,
      "length_min": 68, "length_max": 73,
      "description": "Muito grande - tamanho plus size"
    },
    {
      "size": "XG", 
      "bust_min": 98, "bust_max": 102,
      "waist_min": 80, "waist_max": 84,
      "hips_min": 104, "hips_max": 108,
      "length_min": 70, "length_max": 75,
      "description": "Extra grande - tamanho plus size maior"
    }
  ]'::jsonb;
  
  slim_sizes := '[
    {
      "size": "PP", 
      "bust_min": 76, "bust_max": 80,
      "waist_min": 58, "waist_max": 62,
      "hips_min": 82, "hips_max": 86,
      "length_min": 60, "length_max": 65,
      "description": "Muito pequeno - corte ajustado"
    },
    {
      "size": "P", 
      "bust_min": 80, "bust_max": 84,
      "waist_min": 62, "waist_max": 66,
      "hips_min": 86, "hips_max": 90,
      "length_min": 62, "length_max": 67,
      "description": "Pequeno - corte ajustado"
    },
    {
      "size": "M", 
      "bust_min": 84, "bust_max": 88,
      "waist_min": 66, "waist_max": 70,
      "hips_min": 90, "hips_max": 94,
      "length_min": 64, "length_max": 69,
      "description": "Médio - corte ajustado"
    },
    {
      "size": "G", 
      "bust_min": 88, "bust_max": 92,
      "waist_min": 70, "waist_max": 74,
      "hips_min": 94, "hips_max": 98,
      "length_min": 66, "length_max": 71,
      "description": "Grande - corte ajustado"
    },
    {
      "size": "GG", 
      "bust_min": 92, "bust_max": 96,
      "waist_min": 74, "waist_max": 78,
      "hips_min": 98, "hips_max": 102,
      "length_min": 68, "length_max": 73,
      "description": "Muito grande - corte ajustado"
    },
    {
      "size": "XG", 
      "bust_min": 96, "bust_max": 100,
      "waist_min": 78, "waist_max": 82,
      "hips_min": 102, "hips_max": 106,
      "length_min": 70, "length_max": 75,
      "description": "Extra grande - corte ajustado"
    }
  ]'::jsonb;
  
  oversized_sizes := '[
    {
      "size": "PP", 
      "bust_min": 82, "bust_max": 86,
      "waist_min": 64, "waist_max": 68,
      "hips_min": 88, "hips_max": 92,
      "length_min": 58, "length_max": 63,
      "description": "Muito pequeno - corte amplo"
    },
    {
      "size": "P", 
      "bust_min": 86, "bust_max": 90,
      "waist_min": 68, "waist_max": 72,
      "hips_min": 92, "hips_max": 96,
      "length_min": 60, "length_max": 65,
      "description": "Pequeno - corte amplo"
    },
    {
      "size": "M", 
      "bust_min": 90, "bust_max": 94,
      "waist_min": 72, "waist_max": 76,
      "hips_min": 96, "hips_max": 100,
      "length_min": 62, "length_max": 67,
      "description": "Médio - corte amplo"
    },
    {
      "size": "G", 
      "bust_min": 94, "bust_max": 98,
      "waist_min": 76, "waist_max": 80,
      "hips_min": 100, "hips_max": 104,
      "length_min": 64, "length_max": 69,
      "description": "Grande - corte amplo"
    },
    {
      "size": "GG", 
      "bust_min": 98, "bust_max": 102,
      "waist_min": 80, "waist_max": 84,
      "hips_min": 104, "hips_max": 108,
      "length_min": 66, "length_max": 71,
      "description": "Muito grande - corte amplo"
    },
    {
      "size": "XG", 
      "bust_min": 102, "bust_max": 106,
      "waist_min": 84, "waist_max": 88,
      "hips_min": 108, "hips_max": 112,
      "length_min": 68, "length_max": 73,
      "description": "Extra grande - corte amplo"
    }
  ]'::jsonb;

  -- Inserir tabelas padrão
  INSERT INTO size_tables (seller_id, name, type, fit_type, is_default, sizes, description) VALUES
    (new_seller_id, 'Regular Fit', 'standard', 'regular', TRUE, regular_sizes, 'Tabela de medidas com corte regular - mais comum e versátil'),
    (new_seller_id, 'Slim Fit', 'standard', 'slim', FALSE, slim_sizes, 'Tabela de medidas com corte slim - mais ajustado ao corpo'),
    (new_seller_id, 'Oversized', 'standard', 'oversized', FALSE, oversized_sizes, 'Tabela de medidas com corte oversized - mais amplo e confortável');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- 6. TRIGGERS E FUNÇÕES AUXILIARES
-- ================================================================

DROP TRIGGER IF EXISTS create_default_size_tables_trigger ON seller_profiles;
CREATE TRIGGER create_default_size_tables_trigger
  AFTER INSERT ON seller_profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_default_size_tables();

CREATE OR REPLACE FUNCTION ensure_single_default_size_table()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_default = TRUE THEN
    UPDATE size_tables 
    SET is_default = FALSE 
    WHERE seller_id = NEW.seller_id 
    AND id != NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS ensure_single_default_trigger ON size_tables;
CREATE TRIGGER ensure_single_default_trigger
  BEFORE INSERT OR UPDATE ON size_tables
  FOR EACH ROW
  EXECUTE FUNCTION ensure_single_default_size_table();

CREATE OR REPLACE FUNCTION update_size_tables_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_size_tables_updated_at_trigger ON size_tables;
CREATE TRIGGER update_size_tables_updated_at_trigger
  BEFORE UPDATE ON size_tables
  FOR EACH ROW
  EXECUTE FUNCTION update_size_tables_updated_at();

-- ================================================================
-- 7. VERIFICAÇÕES FINAIS
-- ================================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Verificando instalação...';
  
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'size_tables') THEN
    RAISE NOTICE '✅ Tabela size_tables criada com sucesso';
  ELSE
    RAISE EXCEPTION '❌ Erro: Tabela size_tables não foi criada';
  END IF;
  
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'size_table_id'
  ) THEN
    RAISE NOTICE '✅ Coluna size_table_id adicionada à tabela products';
  ELSE
    RAISE EXCEPTION '❌ Erro: Coluna size_table_id não foi adicionada';
  END IF;
  
  RAISE NOTICE '🎉 Sistema de tabelas de tamanhos (v2 - MIN/MAX) instalado com sucesso!';
  RAISE NOTICE '📋 Melhorias desta versão:';
  RAISE NOTICE '   ✅ Campos separados para MIN e MAX';
  RAISE NOTICE '   ✅ Validação numérica estruturada';
  RAISE NOTICE '   ✅ Melhor padronização e UX';
END $$;
