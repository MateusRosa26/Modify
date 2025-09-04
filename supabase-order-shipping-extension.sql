-- ============================================
-- MIGRAÇÃO: CAMPOS DE FRETE + FEE EM order_headers
-- ============================================

BEGIN;

-- 1. Garantir existência da tabela order_headers (criação mínima caso outro dev ainda não tenha)
CREATE TABLE IF NOT EXISTS order_headers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  total_amount NUMERIC(10,2) NOT NULL,
  currency CHAR(3) DEFAULT 'BRL',
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Adicionar colunas de frete e fee, se ainda não existirem
ALTER TABLE order_headers
  ADD COLUMN IF NOT EXISTS shipping_amount NUMERIC(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping_receiver_id TEXT,
  ADD COLUMN IF NOT EXISTS platform_fee_percent NUMERIC(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS shipping_service TEXT,
  ADD COLUMN IF NOT EXISTS tracking_code TEXT,
  ADD COLUMN IF NOT EXISTS shipping_status TEXT DEFAULT 'pending';

-- 3. Trigger updated_at
CREATE OR REPLACE FUNCTION trg_touch_order_headers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_order_headers_updated_at ON order_headers;
CREATE TRIGGER trg_order_headers_updated_at
  BEFORE UPDATE ON order_headers
  FOR EACH ROW EXECUTE FUNCTION trg_touch_order_headers_updated_at();

COMMIT;

-- ============================================
-- MIGRAÇÃO CONCLUÍDA
-- ============================================
SELECT '✅ order_headers atualizado com campos de frete e fee' AS status;
