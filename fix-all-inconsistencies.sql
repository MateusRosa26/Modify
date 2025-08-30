-- Script completo para corrigir todas as inconsistências seller_id vs designer_id
-- Execute este script no Supabase SQL Editor

-- 1. VERIFICAR ESTRUTURA ATUAL
SELECT '=== ESTRUTURA ATUAL ===' as info;

-- Verificar tabelas existentes
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name IN ('products', 'orders', 'seller_profiles', 'designer_profiles')
ORDER BY table_name, ordinal_position;

-- 2. CORRIGIR TABELA PRODUCTS
SELECT '=== CORRIGINDO PRODUCTS ===' as info;

-- Verificar se designer_id existe em products
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_name = 'products' AND column_name = 'designer_id') THEN
    -- Renomear designer_id para seller_id
    ALTER TABLE products RENAME COLUMN designer_id TO seller_id;
    RAISE NOTICE 'Coluna designer_id renomeada para seller_id em products';
  ELSE
    RAISE NOTICE 'Coluna designer_id não encontrada em products';
  END IF;
END $$;

-- 3. CORRIGIR TABELA ORDERS
SELECT '=== CORRIGINDO ORDERS ===' as info;

-- Verificar se designer_id existe em orders
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_name = 'orders' AND column_name = 'designer_id') THEN
    -- Renomear designer_id para seller_id
    ALTER TABLE orders RENAME COLUMN designer_id TO seller_id;
    RAISE NOTICE 'Coluna designer_id renomeada para seller_id em orders';
  ELSE
    RAISE NOTICE 'Coluna designer_id não encontrada em orders';
  END IF;
END $$;

-- 4. VERIFICAR SE SELLER_PROFILES EXISTE
SELECT '=== VERIFICANDO SELLER_PROFILES ===' as info;

DO $$
BEGIN
  -- Se designer_profiles existe, renomear para seller_profiles
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'designer_profiles') THEN
    ALTER TABLE designer_profiles RENAME TO seller_profiles;
    RAISE NOTICE 'Tabela designer_profiles renomeada para seller_profiles';
  END IF;
  
  -- Se seller_profiles não existe, criar
  IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'seller_profiles') THEN
    CREATE TABLE seller_profiles (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
      store_name VARCHAR(200),
      bio TEXT,
      avatar_url TEXT,
      rating DECIMAL(3,2) DEFAULT 0,
      total_sales INTEGER DEFAULT 0,
      response_time_minutes INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
    RAISE NOTICE 'Tabela seller_profiles criada';
  END IF;
END $$;

-- 5. ATUALIZAR FOREIGN KEYS
SELECT '=== ATUALIZANDO FOREIGN KEYS ===' as info;

-- Products foreign key
DO $$
BEGIN
  -- Dropar constraint antiga se existir
  ALTER TABLE products DROP CONSTRAINT IF EXISTS products_designer_id_fkey;
  ALTER TABLE products DROP CONSTRAINT IF EXISTS products_seller_id_fkey;
  
  -- Adicionar nova constraint
  ALTER TABLE products ADD CONSTRAINT products_seller_id_fkey 
    FOREIGN KEY (seller_id) REFERENCES seller_profiles(id) ON DELETE CASCADE;
  
  RAISE NOTICE 'Foreign key de products atualizada';
END $$;

-- Orders foreign key
DO $$
BEGIN
  -- Dropar constraint antiga se existir
  ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_designer_id_fkey;
  ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_seller_id_fkey;
  
  -- Adicionar nova constraint
  ALTER TABLE orders ADD CONSTRAINT orders_seller_id_fkey 
    FOREIGN KEY (seller_id) REFERENCES seller_profiles(id) ON DELETE CASCADE;
  
  RAISE NOTICE 'Foreign key de orders atualizada';
END $$;

-- 6. ATUALIZAR RLS POLICIES
SELECT '=== ATUALIZANDO RLS POLICIES ===' as info;

-- Dropar policies antigas
DROP POLICY IF EXISTS "Designers can view own products" ON products;
DROP POLICY IF EXISTS "Designers can insert own products" ON products;
DROP POLICY IF EXISTS "Designers can update own products" ON products;
DROP POLICY IF EXISTS "Designers can delete own products" ON products;
DROP POLICY IF EXISTS "Designers can view own orders" ON orders;
DROP POLICY IF EXISTS "Designers can update own orders" ON orders;

-- Criar policies corretas para products
CREATE POLICY "Sellers can view own products" ON products
  FOR SELECT USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Sellers can insert own products" ON products
  FOR INSERT WITH CHECK (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Sellers can update own products" ON products
  FOR UPDATE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Sellers can delete own products" ON products
  FOR DELETE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- Criar policies corretas para orders
CREATE POLICY "Sellers can view own orders" ON orders
  FOR SELECT USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

CREATE POLICY "Sellers can update own orders" ON orders
  FOR UPDATE USING (seller_id IN (SELECT id FROM seller_profiles WHERE user_id = auth.uid()));

-- 7. ATUALIZAR INDEXES
SELECT '=== ATUALIZANDO INDEXES ===' as info;

DROP INDEX IF EXISTS idx_products_designer_id;
DROP INDEX IF EXISTS idx_orders_designer_id;

CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller_id ON orders(seller_id);

-- 8. VERIFICAÇÃO FINAL
SELECT '=== VERIFICAÇÃO FINAL ===' as info;

-- Verificar estrutura final
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name IN ('products', 'orders', 'seller_profiles')
  AND column_name LIKE '%seller%' OR column_name LIKE '%designer%'
ORDER BY table_name, column_name;

-- Contar registros
SELECT 
  'seller_profiles' as table_name,
  COUNT(*) as record_count
FROM seller_profiles
UNION ALL
SELECT 
  'products' as table_name,
  COUNT(*) as record_count
FROM products
UNION ALL
SELECT 
  'orders' as table_name,
  COUNT(*) as record_count
FROM orders;

SELECT '=== MIGRAÇÃO CONCLUÍDA ===' as status;
