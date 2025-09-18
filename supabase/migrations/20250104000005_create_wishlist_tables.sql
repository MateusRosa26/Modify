-- =====================================================
-- MIGRAÇÃO: WISHLIST COM SUPABASE
-- Tabela unificada para produtos e lojas favoritadas
-- =====================================================

-- 1. Criar tabela wishlist_items
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  item_type TEXT NOT NULL CHECK (item_type IN ('product', 'store')),
  item_id TEXT NOT NULL,
  item_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Constraint para evitar duplicatas
  UNIQUE(user_id, item_type, item_id)
);

-- 2. RLS (Row Level Security)
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;

-- Política para usuários gerenciarem apenas sua própria wishlist
CREATE POLICY "users_manage_own_wishlist" ON public.wishlist_items
  FOR ALL USING (
    auth.uid() = user_id AND
    auth.uid() IS NOT NULL
  );

-- 3. Índices para performance otimizada
CREATE INDEX IF NOT EXISTS idx_wishlist_user_type ON public.wishlist_items(user_id, item_type);
CREATE INDEX IF NOT EXISTS idx_wishlist_created_at ON public.wishlist_items(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wishlist_item_id ON public.wishlist_items(item_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user_type_created ON public.wishlist_items(user_id, item_type, created_at DESC);

-- 4. Comentários para documentação
COMMENT ON TABLE public.wishlist_items IS 'Lista de desejos unificada para produtos e lojas';
COMMENT ON COLUMN public.wishlist_items.item_type IS 'Tipo do item: product ou store';
COMMENT ON COLUMN public.wishlist_items.item_id IS 'ID do produto ou loja';
COMMENT ON COLUMN public.wishlist_items.item_data IS 'Dados completos do item em JSON';

-- 5. Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_wishlist_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_wishlist_updated_at
  BEFORE UPDATE ON public.wishlist_items
  FOR EACH ROW
  EXECUTE FUNCTION update_wishlist_updated_at();

-- 6. Verificar se a tabela foi criada corretamente
SELECT 
  table_name,
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'wishlist_items'
AND table_schema = 'public'
ORDER BY ordinal_position;

-- 7. Verificar se os índices foram criados
SELECT 
  indexname,
  indexdef
FROM pg_indexes
WHERE tablename = 'wishlist_items'
AND schemaname = 'public'
ORDER BY indexname;
