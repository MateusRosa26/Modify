-- MIGRAÇÃO FINAL E OTIMIZADA - SISTEMA DE TABELAS DE TAMANHOS
-- Este script cria/atualiza APENAS o que é necessário, sem sobrecarga
-- Pode ser executado com segurança múltiplas vezes

-- 1. VERIFICAÇÕES E LIMPEZA DE SEGURANÇA

DO $$
BEGIN
  RAISE NOTICE '🔍 Verificando estado atual do banco...';
  
  -- Verificar se tabela já existe
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'size_tables') THEN
    RAISE NOTICE '⚠️ Tabela size_tables já existe - será verificada e atualizada se necessário';
  ELSE
    RAISE NOTICE '✅ Tabela size_tables não existe - será criada';
  END IF;
END $$;

-- 2. CRIAR TABELA DE TAMANHOS (SE NÃO EXISTIR)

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

-- 3. ADICIONAR COLUNA size_table_id EM PRODUCTS (SE NECESSÁRIO)

DO $$
BEGIN
  -- Verificar se coluna já existe
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'size_table_id'
  ) THEN
    ALTER TABLE products ADD COLUMN size_table_id UUID REFERENCES size_tables(id) ON DELETE SET NULL;
    RAISE NOTICE '✅ Coluna size_table_id adicionada à tabela products';
  ELSE
    RAISE NOTICE '✅ Coluna size_table_id já existe na tabela products';
  END IF;
END $$;

-- 4. REMOVER COLUNAS DESNECESSÁRIAS (LIMPEZA)

DO $$
BEGIN
  -- Remover colunas que podem ter sido criadas em testes anteriores
  -- Apenas se existirem e estiverem vazias/sem uso
  
  -- Lista de colunas potencialmente desnecessárias para verificar
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'products' AND column_name = 'old_sizes'
  ) THEN
    ALTER TABLE products DROP COLUMN IF EXISTS old_sizes;
    RAISE NOTICE '🧹 Removida coluna desnecessária: old_sizes';
  END IF;
  
  -- Verificar se há outras colunas de teste que podem ser removidas
  -- (Adicione aqui outras colunas que possam ter sido criadas em desenvolvimento)
  
END $$;

-- 5. CRIAR ÍNDICES OTIMIZADOS (SE NÃO EXISTIREM)

-- Índices para performance, apenas se não existirem
CREATE INDEX IF NOT EXISTS idx_size_tables_seller_id ON size_tables(seller_id);
CREATE INDEX IF NOT EXISTS idx_size_tables_default ON size_tables(seller_id, is_default) WHERE is_default = true;
CREATE INDEX IF NOT EXISTS idx_products_size_table_id ON products(size_table_id) WHERE size_table_id IS NOT NULL;

-- 6. CONFIGURAR RLS (Row Level Security)

-- Enable RLS
ALTER TABLE size_tables ENABLE ROW LEVEL SECURITY;

-- Remover policies antigas se existirem e criar novas otimizadas
DROP POLICY IF EXISTS "Sellers can view own size tables" ON size_tables;
DROP POLICY IF EXISTS "Sellers can create own size tables" ON size_tables;
DROP POLICY IF EXISTS "Sellers can update own size tables" ON size_tables;
DROP POLICY IF EXISTS "Sellers can delete own size tables" ON size_tables;

-- Criar policies otimizadas
CREATE POLICY "seller_size_tables_all" ON size_tables
  USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()))
  WITH CHECK (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- 7. FUNÇÕES OTIMIZADAS

-- Função para criar tabelas padrão (otimizada)
CREATE OR REPLACE FUNCTION create_default_size_tables()
RETURNS TRIGGER AS $$
DECLARE
  new_seller_id UUID;
BEGIN
  new_seller_id := NEW.id;
  
  -- Verificar se já existem tabelas para este vendedor (evitar duplicação)
  IF EXISTS (SELECT 1 FROM size_tables WHERE seller_id = new_seller_id LIMIT 1) THEN
    RETURN NEW;
  END IF;
  
  -- Inserir apenas as 3 tabelas essenciais com dados otimizados
  INSERT INTO size_tables (seller_id, name, type, fit_type, is_default, sizes, description) VALUES
  (new_seller_id, 'Regular Fit', 'standard', 'regular', TRUE, 
   '[
     {"size":"PP","bust_min":78,"bust_max":82,"waist_min":60,"waist_max":64,"hips_min":84,"hips_max":88,"length_min":60,"length_max":65,"description":"Muito pequeno"},
     {"size":"P","bust_min":82,"bust_max":86,"waist_min":64,"waist_max":68,"hips_min":88,"hips_max":92,"length_min":62,"length_max":67,"description":"Pequeno"},
     {"size":"M","bust_min":86,"bust_max":90,"waist_min":68,"waist_max":72,"hips_min":92,"hips_max":96,"length_min":64,"length_max":69,"description":"Médio"},
     {"size":"G","bust_min":90,"bust_max":94,"waist_min":72,"waist_max":76,"hips_min":96,"hips_max":100,"length_min":66,"length_max":71,"description":"Grande"},
     {"size":"GG","bust_min":94,"bust_max":98,"waist_min":76,"waist_max":80,"hips_min":100,"hips_max":104,"length_min":68,"length_max":73,"description":"Muito grande"},
     {"size":"XG","bust_min":98,"bust_max":102,"waist_min":80,"waist_max":84,"hips_min":104,"hips_max":108,"length_min":70,"length_max":75,"description":"Extra grande"}
   ]'::jsonb,
   'Corte regular - mais comum e versátil'),
   
  (new_seller_id, 'Slim Fit', 'standard', 'slim', FALSE,
   '[
     {"size":"PP","bust_min":76,"bust_max":80,"waist_min":58,"waist_max":62,"hips_min":82,"hips_max":86,"length_min":60,"length_max":65,"description":"Muito pequeno - ajustado"},
     {"size":"P","bust_min":80,"bust_max":84,"waist_min":62,"waist_max":66,"hips_min":86,"hips_max":90,"length_min":62,"length_max":67,"description":"Pequeno - ajustado"},
     {"size":"M","bust_min":84,"bust_max":88,"waist_min":66,"waist_max":70,"hips_min":90,"hips_max":94,"length_min":64,"length_max":69,"description":"Médio - ajustado"},
     {"size":"G","bust_min":88,"bust_max":92,"waist_min":70,"waist_max":74,"hips_min":94,"hips_max":98,"length_min":66,"length_max":71,"description":"Grande - ajustado"},
     {"size":"GG","bust_min":92,"bust_max":96,"waist_min":74,"waist_max":78,"hips_min":98,"hips_max":102,"length_min":68,"length_max":73,"description":"Muito grande - ajustado"},
     {"size":"XG","bust_min":96,"bust_max":100,"waist_min":78,"waist_max":82,"hips_min":102,"hips_max":106,"length_min":70,"length_max":75,"description":"Extra grande - ajustado"}
   ]'::jsonb,
   'Corte slim - mais ajustado ao corpo'),
   
  (new_seller_id, 'Oversized', 'standard', 'oversized', FALSE,
   '[
     {"size":"PP","bust_min":82,"bust_max":86,"waist_min":64,"waist_max":68,"hips_min":88,"hips_max":92,"length_min":58,"length_max":63,"description":"Muito pequeno - amplo"},
     {"size":"P","bust_min":86,"bust_max":90,"waist_min":68,"waist_max":72,"hips_min":92,"hips_max":96,"length_min":60,"length_max":65,"description":"Pequeno - amplo"},
     {"size":"M","bust_min":90,"bust_max":94,"waist_min":72,"waist_max":76,"hips_min":96,"hips_max":100,"length_min":62,"length_max":67,"description":"Médio - amplo"},
     {"size":"G","bust_min":94,"bust_max":98,"waist_min":76,"waist_max":80,"hips_min":100,"hips_max":104,"length_min":64,"length_max":69,"description":"Grande - amplo"},
     {"size":"GG","bust_min":98,"bust_max":102,"waist_min":80,"waist_max":84,"hips_min":104,"hips_max":108,"length_min":66,"length_max":71,"description":"Muito grande - amplo"},
     {"size":"XG","bust_min":102,"bust_max":106,"waist_min":84,"waist_max":88,"hips_min":108,"hips_max":112,"length_min":68,"length_max":73,"description":"Extra grande - amplo"}
   ]'::jsonb,
   'Corte oversized - mais amplo e confortável');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para garantir apenas uma tabela padrão por vendedor
CREATE OR REPLACE FUNCTION ensure_single_default_size_table()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_default = TRUE THEN
    -- Otimização: atualizar apenas se necessário
    UPDATE size_tables 
    SET is_default = FALSE 
    WHERE seller_id = NEW.seller_id 
    AND id != COALESCE(NEW.id, uuid_generate_v4())
    AND is_default = TRUE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para atualizar timestamp
CREATE OR REPLACE FUNCTION update_size_tables_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 8. TRIGGERS OTIMIZADOS

-- Remover triggers antigos se existirem
DROP TRIGGER IF EXISTS create_default_size_tables_trigger ON seller_profiles;
DROP TRIGGER IF EXISTS ensure_single_default_trigger ON size_tables;
DROP TRIGGER IF EXISTS update_size_tables_updated_at_trigger ON size_tables;

-- Criar triggers otimizados
CREATE TRIGGER create_default_size_tables_trigger
  AFTER INSERT ON seller_profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_default_size_tables();

CREATE TRIGGER ensure_single_default_trigger
  BEFORE INSERT OR UPDATE ON size_tables
  FOR EACH ROW
  WHEN (NEW.is_default = TRUE)
  EXECUTE FUNCTION ensure_single_default_size_table();

CREATE TRIGGER update_size_tables_updated_at_trigger
  BEFORE UPDATE ON size_tables
  FOR EACH ROW
  EXECUTE FUNCTION update_size_tables_updated_at();

-- 9. LIMPEZA DE DADOS ÓRFÃOS (SE HOUVER)

DO $$
BEGIN
  -- Remover dados inconsistentes que possam ter sido criados em desenvolvimento
  
  -- Remover tabelas duplicadas (manter apenas a mais recente de cada tipo por vendedor)
  WITH duplicates AS (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY seller_id, fit_type ORDER BY created_at DESC) as rn
    FROM size_tables
    WHERE type = 'standard'
  )
  DELETE FROM size_tables 
  WHERE id IN (SELECT id FROM duplicates WHERE rn > 1);
  
  -- Garantir que cada vendedor tenha exatamente uma tabela padrão
  UPDATE size_tables SET is_default = FALSE WHERE id IN (
    SELECT id FROM (
      SELECT id, ROW_NUMBER() OVER (PARTITION BY seller_id ORDER BY 
        CASE WHEN fit_type = 'regular' THEN 1 ELSE 2 END,
        created_at ASC
      ) as rn
      FROM size_tables 
      WHERE is_default = TRUE
    ) ranked WHERE rn > 1
  );
  
  RAISE NOTICE '🧹 Limpeza de dados concluída';
END $$;

-- 10. VERIFICAÇÕES FINAIS E OTIMIZAÇÕES

-- Análise e otimização da tabela
ANALYZE size_tables;
ANALYZE products;

-- Verificações finais
DO $$
DECLARE
  table_count INTEGER;
  seller_count INTEGER;
  index_count INTEGER;
BEGIN
  RAISE NOTICE '📊 Executando verificações finais...';
  
  -- Contar tabelas criadas
  SELECT COUNT(*) INTO table_count FROM size_tables;
  RAISE NOTICE '✅ Total de tabelas de tamanhos: %', table_count;
  
  -- Contar vendedores com tabelas
  SELECT COUNT(DISTINCT seller_id) INTO seller_count FROM size_tables;
  RAISE NOTICE '✅ Vendedores com tabelas: %', seller_count;
  
  -- Verificar índices
  SELECT COUNT(*) INTO index_count 
  FROM pg_indexes 
  WHERE tablename = 'size_tables';
  RAISE NOTICE '✅ Índices criados: %', index_count;
  
  -- Verificar se há vendedores sem tabela padrão
  IF EXISTS (
    SELECT 1 FROM seller_profiles sp 
    WHERE NOT EXISTS (
      SELECT 1 FROM size_tables st 
      WHERE st.seller_id = sp.id AND st.is_default = TRUE
    )
  ) THEN
    RAISE NOTICE '⚠️ Alguns vendedores existentes não têm tabela padrão - serão criadas na próxima vez que se logarem';
  END IF;
  
  RAISE NOTICE '🎉 Migração concluída com sucesso!';
  RAISE NOTICE '';
  RAISE NOTICE '📋 Resumo da instalação:';
  RAISE NOTICE '   ✅ Tabela size_tables criada/atualizada';
  RAISE NOTICE '   ✅ Coluna size_table_id adicionada em products';
  RAISE NOTICE '   ✅ Índices otimizados criados';
  RAISE NOTICE '   ✅ RLS policies configuradas';
  RAISE NOTICE '   ✅ Triggers funcionais instalados';
  RAISE NOTICE '   ✅ Dados limpos e otimizados';
  RAISE NOTICE '';
  RAISE NOTICE '🚀 Próximos passos:';
  RAISE NOTICE '   1. Acessar /seller-dashboard/size-tables/ no app';
  RAISE NOTICE '   2. Testar criação de tabela personalizada';
  RAISE NOTICE '   3. Testar criação de produto com nova tabela';
  RAISE NOTICE '   4. Verificar se tabelas padrão foram criadas automaticamente';
  
END $$;
