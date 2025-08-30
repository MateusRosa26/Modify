-- ================================================================
-- MIGRAÇÃO SEGURA PARA SISTEMA DE TABELAS DE TAMANHOS
-- ================================================================
-- Este script adiciona o sistema de tabelas de tamanhos SEM quebrar nada existente
-- Pode ser executado com segurança no Supabase SQL Editor

-- ================================================================
-- VERIFICAÇÕES DE SEGURANÇA ANTES DE EXECUTAR
-- ================================================================

-- Verificar se já existe alguma tabela size_tables
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'size_tables') THEN
    RAISE NOTICE 'ATENÇÃO: Tabela size_tables já existe. Este script pode ser executado com segurança.';
  ELSE
    RAISE NOTICE 'OK: Tabela size_tables não existe. Prosseguindo com a criação.';
  END IF;
END $$;

-- ================================================================
-- 1. CRIAR TABELA DE TABELAS DE TAMANHOS (SE NÃO EXISTIR)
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

-- Verificar se coluna já existe antes de adicionar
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
-- 3. CRIAR ÍNDICES PARA PERFORMANCE (SE NÃO EXISTIREM)
-- ================================================================

CREATE INDEX IF NOT EXISTS idx_size_tables_seller_id ON size_tables(seller_id);
CREATE INDEX IF NOT EXISTS idx_size_tables_is_default ON size_tables(seller_id, is_default);
CREATE INDEX IF NOT EXISTS idx_products_size_table_id ON products(size_table_id);

-- ================================================================
-- 4. CONFIGURAR RLS (Row Level Security)
-- ================================================================

-- Enable RLS na tabela
ALTER TABLE size_tables ENABLE ROW LEVEL SECURITY;

-- Criar policies se não existirem
DO $$
BEGIN
  -- Policy para SELECT
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'size_tables' AND policyname = 'Sellers can view own size tables'
  ) THEN
    CREATE POLICY "Sellers can view own size tables" ON size_tables
      FOR SELECT USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));
  END IF;

  -- Policy para INSERT
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'size_tables' AND policyname = 'Sellers can create own size tables'
  ) THEN
    CREATE POLICY "Sellers can create own size tables" ON size_tables
      FOR INSERT WITH CHECK (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));
  END IF;

  -- Policy para UPDATE
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'size_tables' AND policyname = 'Sellers can update own size tables'
  ) THEN
    CREATE POLICY "Sellers can update own size tables" ON size_tables
      FOR UPDATE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));
  END IF;

  -- Policy para DELETE
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'size_tables' AND policyname = 'Sellers can delete own size tables'
  ) THEN
    CREATE POLICY "Sellers can delete own size tables" ON size_tables
      FOR DELETE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));
  END IF;
END $$;

-- ================================================================
-- 5. FUNÇÃO PARA CRIAR TABELAS PADRÃO (NOVA INSTALAÇÃO)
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
-- 6. TRIGGER PARA CRIAR TABELAS PADRÃO AUTOMATICAMENTE
-- ================================================================

-- Remover trigger se já existir e recriar
DROP TRIGGER IF EXISTS create_default_size_tables_trigger ON seller_profiles;

CREATE TRIGGER create_default_size_tables_trigger
  AFTER INSERT ON seller_profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_default_size_tables();

-- ================================================================
-- 7. FUNÇÃO PARA GARANTIR APENAS UMA TABELA PADRÃO POR VENDEDOR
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

-- Remover trigger se já existir e recriar
DROP TRIGGER IF EXISTS ensure_single_default_trigger ON size_tables;

CREATE TRIGGER ensure_single_default_trigger
  BEFORE INSERT OR UPDATE ON size_tables
  FOR EACH ROW
  EXECUTE FUNCTION ensure_single_default_size_table();

-- ================================================================
-- 8. FUNÇÃO PARA ATUALIZAR TIMESTAMP
-- ================================================================

CREATE OR REPLACE FUNCTION update_size_tables_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Remover trigger se já existir e recriar
DROP TRIGGER IF EXISTS update_size_tables_updated_at_trigger ON size_tables;

CREATE TRIGGER update_size_tables_updated_at_trigger
  BEFORE UPDATE ON size_tables
  FOR EACH ROW
  EXECUTE FUNCTION update_size_tables_updated_at();

-- ================================================================
-- 9. CRIAR TABELAS PADRÃO PARA VENDEDORES EXISTENTES (OPCIONAL)
-- ================================================================

-- Esta seção é OPCIONAL - só execute se quiser criar tabelas para vendedores que já existem
-- DESCOMENTE AS LINHAS ABAIXO APENAS SE QUISER APLICAR PARA VENDEDORES EXISTENTES:

/*
DO $$
DECLARE
  seller_record RECORD;
BEGIN
  -- Iterar sobre todos os seller_profiles que não têm tabelas de tamanho
  FOR seller_record IN 
    SELECT sp.id, sp.user_id 
    FROM seller_profiles sp 
    WHERE NOT EXISTS (
      SELECT 1 FROM size_tables st WHERE st.seller_id = sp.id
    )
  LOOP
    -- Criar tabelas padrão para cada vendedor existente
    PERFORM create_default_size_tables_for_existing_seller(seller_record.id);
    RAISE NOTICE 'Tabelas criadas para seller_id: %', seller_record.id;
  END LOOP;
END $$;

-- Função auxiliar para criar tabelas para vendedores existentes
CREATE OR REPLACE FUNCTION create_default_size_tables_for_existing_seller(seller_id_param UUID)
RETURNS void AS $$
DECLARE
  regular_sizes JSONB;
  slim_sizes JSONB;
  oversized_sizes JSONB;
BEGIN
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

  INSERT INTO size_tables (seller_id, name, type, fit_type, is_default, sizes, description) VALUES
    (seller_id_param, 'Regular Fit', 'standard', 'regular', TRUE, regular_sizes, 'Tabela de medidas com corte regular - mais comum e versátil'),
    (seller_id_param, 'Slim Fit', 'standard', 'slim', FALSE, slim_sizes, 'Tabela de medidas com corte slim - mais ajustado ao corpo'),
    (seller_id_param, 'Oversized', 'standard', 'oversized', FALSE, oversized_sizes, 'Tabela de medidas com corte oversized - mais amplo e confortável');
END;
$$ LANGUAGE plpgsql;
*/

-- ================================================================
-- 10. VERIFICAÇÕES FINAIS
-- ================================================================

-- Verificar se tudo foi criado corretamente
DO $$
BEGIN
  RAISE NOTICE '✅ Verificando instalação...';
  
  -- Verificar tabela size_tables
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'size_tables') THEN
    RAISE NOTICE '✅ Tabela size_tables criada com sucesso';
  ELSE
    RAISE EXCEPTION '❌ Erro: Tabela size_tables não foi criada';
  END IF;
  
  -- Verificar coluna size_table_id em products
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'size_table_id'
  ) THEN
    RAISE NOTICE '✅ Coluna size_table_id adicionada à tabela products';
  ELSE
    RAISE EXCEPTION '❌ Erro: Coluna size_table_id não foi adicionada';
  END IF;
  
  -- Verificar triggers
  IF EXISTS (
    SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'create_default_size_tables_trigger'
  ) THEN
    RAISE NOTICE '✅ Trigger para criar tabelas padrão configurado';
  ELSE
    RAISE EXCEPTION '❌ Erro: Trigger não foi criado';
  END IF;
  
  RAISE NOTICE '🎉 Instalação do sistema de tabelas de tamanhos concluída com sucesso!';
  RAISE NOTICE '📋 Próximos passos:';
  RAISE NOTICE '   1. Testar criação de vendedor (deve criar tabelas automaticamente)';
  RAISE NOTICE '   2. Acessar /seller-dashboard/size-tables/ no app';
  RAISE NOTICE '   3. Se tiver vendedores existentes, descomente a seção 9 e execute novamente';
END $$;
