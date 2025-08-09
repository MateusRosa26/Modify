-- ================================================================
-- SCHEMA PARA SISTEMA DE TABELAS DE TAMANHOS PERSISTENTES
-- ================================================================

-- Tabela principal para armazenar tabelas de medidas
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

-- Atualizar tabela products para referenciar tabela de tamanhos
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS size_table_id UUID REFERENCES size_tables(id) ON DELETE SET NULL;

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_size_tables_seller_id ON size_tables(seller_id);
CREATE INDEX IF NOT EXISTS idx_size_tables_is_default ON size_tables(seller_id, is_default);
CREATE INDEX IF NOT EXISTS idx_products_size_table_id ON products(size_table_id);

-- ================================================================
-- RLS (Row Level Security) POLICIES
-- ================================================================

-- Enable RLS
ALTER TABLE size_tables ENABLE ROW LEVEL SECURITY;

-- Sellers can view their own size tables
CREATE POLICY "Sellers can view own size tables" ON size_tables
  FOR SELECT USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- Sellers can insert their own size tables
CREATE POLICY "Sellers can create own size tables" ON size_tables
  FOR INSERT WITH CHECK (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- Sellers can update their own size tables
CREATE POLICY "Sellers can update own size tables" ON size_tables
  FOR UPDATE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- Sellers can delete their own size tables
CREATE POLICY "Sellers can delete own size tables" ON size_tables
  FOR DELETE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- ================================================================
-- FUNÇÃO PARA CRIAR TABELAS PADRÃO PARA NOVOS VENDEDORES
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
  
  -- Definir tamanhos padrão para cada tipo de corte
  regular_sizes := '[
    {"size": "PP", "bust": "78-82", "waist": "60-64", "hips": "84-88", "length": "60-65", "description": "Muito pequeno - ideal para pessoas com medidas pequenas"},
    {"size": "P", "bust": "82-86", "waist": "64-68", "hips": "88-92", "length": "62-67", "description": "Pequeno - tamanho padrão para pessoas com medidas menores"},
    {"size": "M", "bust": "86-90", "waist": "68-72", "hips": "92-96", "length": "64-69", "description": "Médio - tamanho mais comum e versátil"},
    {"size": "G", "bust": "90-94", "waist": "72-76", "hips": "96-100", "length": "66-71", "description": "Grande - para pessoas com medidas maiores"},
    {"size": "GG", "bust": "94-98", "waist": "76-80", "hips": "100-104", "length": "68-73", "description": "Muito grande - tamanho plus size"},
    {"size": "XG", "bust": "98-102", "waist": "80-84", "hips": "104-108", "length": "70-75", "description": "Extra grande - tamanho plus size maior"}
  ]'::jsonb;
  
  slim_sizes := '[
    {"size": "PP", "bust": "76-80", "waist": "58-62", "hips": "82-86", "length": "60-65", "description": "Muito pequeno - corte ajustado"},
    {"size": "P", "bust": "80-84", "waist": "62-66", "hips": "86-90", "length": "62-67", "description": "Pequeno - corte ajustado"},
    {"size": "M", "bust": "84-88", "waist": "66-70", "hips": "90-94", "length": "64-69", "description": "Médio - corte ajustado"},
    {"size": "G", "bust": "88-92", "waist": "70-74", "hips": "94-98", "length": "66-71", "description": "Grande - corte ajustado"},
    {"size": "GG", "bust": "92-96", "waist": "74-78", "hips": "98-102", "length": "68-73", "description": "Muito grande - corte ajustado"},
    {"size": "XG", "bust": "96-100", "waist": "78-82", "hips": "102-106", "length": "70-75", "description": "Extra grande - corte ajustado"}
  ]'::jsonb;
  
  oversized_sizes := '[
    {"size": "PP", "bust": "82-86", "waist": "64-68", "hips": "88-92", "length": "58-63", "description": "Muito pequeno - corte amplo"},
    {"size": "P", "bust": "86-90", "waist": "68-72", "hips": "92-96", "length": "60-65", "description": "Pequeno - corte amplo"},
    {"size": "M", "bust": "90-94", "waist": "72-76", "hips": "96-100", "length": "62-67", "description": "Médio - corte amplo"},
    {"size": "G", "bust": "94-98", "waist": "76-80", "hips": "100-104", "length": "64-69", "description": "Grande - corte amplo"},
    {"size": "GG", "bust": "98-102", "waist": "80-84", "hips": "104-108", "length": "66-71", "description": "Muito grande - corte amplo"},
    {"size": "XG", "bust": "102-106", "waist": "84-88", "hips": "108-112", "length": "68-73", "description": "Extra grande - corte amplo"}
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
-- TRIGGER PARA CRIAR TABELAS PADRÃO AUTOMATICAMENTE
-- ================================================================

CREATE OR REPLACE TRIGGER create_default_size_tables_trigger
  AFTER INSERT ON seller_profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_default_size_tables();

-- ================================================================
-- FUNÇÃO PARA GARANTIR APENAS UMA TABELA PADRÃO POR VENDEDOR
-- ================================================================

CREATE OR REPLACE FUNCTION ensure_single_default_size_table()
RETURNS TRIGGER AS $$
BEGIN
  -- Se estamos definindo esta tabela como padrão
  IF NEW.is_default = TRUE THEN
    -- Remover padrão de todas as outras tabelas do mesmo vendedor
    UPDATE size_tables 
    SET is_default = FALSE 
    WHERE seller_id = NEW.seller_id 
    AND id != NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER ensure_single_default_trigger
  BEFORE INSERT OR UPDATE ON size_tables
  FOR EACH ROW
  EXECUTE FUNCTION ensure_single_default_size_table();

-- ================================================================
-- FUNÇÃO HELPER PARA BUSCAR TABELA PADRÃO DO VENDEDOR
-- ================================================================

CREATE OR REPLACE FUNCTION get_seller_default_size_table(seller_uuid UUID)
RETURNS TABLE (
  id UUID,
  name VARCHAR(50),
  type VARCHAR(20),
  fit_type VARCHAR(20),
  sizes JSONB,
  description TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT st.id, st.name, st.type, st.fit_type, st.sizes, st.description
  FROM size_tables st
  WHERE st.seller_id = seller_uuid AND st.is_default = TRUE
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;

-- ================================================================
-- FUNÇÃO PARA ATUALIZAR TIMESTAMP
-- ================================================================

CREATE OR REPLACE FUNCTION update_size_tables_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER update_size_tables_updated_at_trigger
  BEFORE UPDATE ON size_tables
  FOR EACH ROW
  EXECUTE FUNCTION update_size_tables_updated_at();
