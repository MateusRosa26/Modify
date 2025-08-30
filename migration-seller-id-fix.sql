-- Migration Script: Corrigir inconsistência seller_id vs designer_id
-- Execute este script no Supabase SQL Editor para corrigir a estrutura existente

-- 1. Primeiro, verificar se designer_profiles existe e migrar para seller_profiles
DO $$
BEGIN
  -- Verificar se a tabela designer_profiles existe
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'designer_profiles') THEN
    -- Renomear designer_profiles para seller_profiles
    ALTER TABLE designer_profiles RENAME TO seller_profiles;
    
    -- Atualizar comentários da tabela
    COMMENT ON TABLE seller_profiles IS 'Perfis dos vendedores (migrado de designer_profiles)';
  END IF;
END $$;

-- 2. Verificar se a coluna designer_id existe em products e renomear para seller_id
DO $$
BEGIN
  -- Verificar se a coluna designer_id existe na tabela products
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_name = 'products' AND column_name = 'designer_id') THEN
    -- Renomear designer_id para seller_id
    ALTER TABLE products RENAME COLUMN designer_id TO seller_id;
  END IF;
END $$;

-- 3. Verificar se a coluna designer_id existe em orders e renomear para seller_id
DO $$
BEGIN
  -- Verificar se a coluna designer_id existe na tabela orders
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_name = 'orders' AND column_name = 'designer_id') THEN
    -- Renomear designer_id para seller_id
    ALTER TABLE orders RENAME COLUMN designer_id TO seller_id;
  END IF;
END $$;

-- 4. Atualizar foreign keys para referenciar seller_profiles
DO $$
BEGIN
  -- Verificar se a constraint existe e atualizá-la
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
             WHERE constraint_name LIKE '%products_designer_id_fkey%') THEN
    -- Dropar constraint antiga
    ALTER TABLE products DROP CONSTRAINT IF EXISTS products_designer_id_fkey;
    -- Adicionar nova constraint
    ALTER TABLE products ADD CONSTRAINT products_seller_id_fkey 
      FOREIGN KEY (seller_id) REFERENCES seller_profiles(id) ON DELETE CASCADE;
  END IF;
  
  -- Mesma coisa para orders
  IF EXISTS (SELECT 1 FROM information_schema.table_constraints 
             WHERE constraint_name LIKE '%orders_designer_id_fkey%') THEN
    -- Dropar constraint antiga
    ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_designer_id_fkey;
    -- Adicionar nova constraint
    ALTER TABLE orders ADD CONSTRAINT orders_seller_id_fkey 
      FOREIGN KEY (seller_id) REFERENCES seller_profiles(id) ON DELETE CASCADE;
  END IF;
END $$;

-- 5. Atualizar RLS policies existentes
-- Dropar policies antigas se existirem
DROP POLICY IF EXISTS "Designers can view own products" ON products;
DROP POLICY IF EXISTS "Designers can insert own products" ON products;
DROP POLICY IF EXISTS "Designers can update own products" ON products;
DROP POLICY IF EXISTS "Designers can delete own products" ON products;

-- Criar policies corretas para products
CREATE POLICY "Sellers can view own products" ON products
  FOR SELECT USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Sellers can insert own products" ON products
  FOR INSERT WITH CHECK (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Sellers can update own products" ON products
  FOR UPDATE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Sellers can delete own products" ON products
  FOR DELETE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- Mesma coisa para orders
DROP POLICY IF EXISTS "Designers can view own orders" ON orders;
DROP POLICY IF EXISTS "Designers can update own orders" ON orders;

CREATE POLICY "Sellers can view own orders" ON orders
  FOR SELECT USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Sellers can update own orders" ON orders
  FOR UPDATE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- 6. Atualizar indexes se existirem
DROP INDEX IF EXISTS idx_products_designer_id;
DROP INDEX IF EXISTS idx_orders_designer_id;

CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON orders(seller_id);

-- 7. Comentários finais
COMMENT ON COLUMN products.seller_id IS 'ID do perfil do vendedor (migrado de designer_id)';
COMMENT ON COLUMN orders.seller_id IS 'ID do perfil do vendedor (migrado de designer_id)';

-- Verificação final
SELECT 
  'Migration completed successfully. Tables updated:' as status,
  COUNT(*) as seller_profiles_count
FROM seller_profiles;

