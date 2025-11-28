-- =====================================================
-- SISTEMA DE CUPONS - MODIFY
-- Data: 28/11/2025
-- Versão: 1.0
-- =====================================================

-- =====================================================
-- 1. CRIAR TABELA DE CUPONS
-- =====================================================

CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  
  -- Tipo de desconto
  discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount')),
  discount_value NUMERIC(10,2) NOT NULL CHECK (discount_value > 0),
  
  -- Quem subsidia o desconto
  subsidy_type VARCHAR(20) NOT NULL DEFAULT 'platform' CHECK (subsidy_type IN ('platform', 'seller', 'shared')),
  
  -- Limites de uso (QUANTIDADE LIMITADA)
  max_uses INTEGER, -- NULL = ilimitado
  max_uses_per_user INTEGER DEFAULT 1,
  current_uses INTEGER DEFAULT 0,
  
  -- Restrições de valor
  min_purchase_amount NUMERIC(10,2) DEFAULT 0,
  max_discount_amount NUMERIC(10,2),
  
  -- Vinculação a usuários
  applicable_to VARCHAR(20) DEFAULT 'all' CHECK (applicable_to IN (
    'all', 
    'specific_users', 
    'first_order_only', 
    'specific_sellers', 
    'specific_products'
  )),
  applicable_user_ids JSONB DEFAULT '[]'::jsonb,
  applicable_user_cpfs JSONB DEFAULT '[]'::jsonb,
  applicable_user_emails JSONB DEFAULT '[]'::jsonb,
  applicable_seller_ids JSONB DEFAULT '[]'::jsonb,
  applicable_product_ids JSONB DEFAULT '[]'::jsonb,
  
  -- Restrições de plano
  applicable_plans JSONB DEFAULT '["FREE", "PLUS", "PRO"]'::jsonb,
  
  -- Validade temporal
  valid_from TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  valid_until TIMESTAMP WITH TIME ZONE,
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  is_public BOOLEAN DEFAULT true,
  
  -- Metadata
  campaign_name VARCHAR(100),
  internal_notes TEXT,
  
  -- Auditoria
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_coupons_valid ON coupons(valid_from, valid_until) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_coupons_applicable_to ON coupons(applicable_to) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_coupons_current_uses ON coupons(current_uses, max_uses) WHERE is_active = true;

-- Índices GIN para buscas em JSONB
CREATE INDEX IF NOT EXISTS idx_coupons_user_ids ON coupons USING GIN (applicable_user_ids);
CREATE INDEX IF NOT EXISTS idx_coupons_user_cpfs ON coupons USING GIN (applicable_user_cpfs);
CREATE INDEX IF NOT EXISTS idx_coupons_user_emails ON coupons USING GIN (applicable_user_emails);

-- =====================================================
-- 2. CRIAR TABELA DE USO DE CUPONS
-- =====================================================

CREATE TABLE IF NOT EXISTS coupon_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id),
  order_id UUID NOT NULL REFERENCES orders(id),
  
  -- Valores
  original_amount NUMERIC(10,2) NOT NULL,
  discount_amount NUMERIC(10,2) NOT NULL,
  final_amount NUMERIC(10,2) NOT NULL,
  
  -- Subsídio
  platform_subsidy NUMERIC(10,2) DEFAULT 0,
  seller_subsidy NUMERIC(10,2) DEFAULT 0,
  
  -- Metadata do uso
  user_cpf VARCHAR(14),
  user_email VARCHAR(255),
  is_first_order BOOLEAN DEFAULT false,
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  
  -- Auditoria
  used_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  confirmed_at TIMESTAMP WITH TIME ZONE,
  
  CONSTRAINT unique_order_coupon UNIQUE(order_id)
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_coupon_usage_coupon ON coupon_usage(coupon_id);
CREATE INDEX IF NOT EXISTS idx_coupon_usage_user ON coupon_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_coupon_usage_order ON coupon_usage(order_id);
CREATE INDEX IF NOT EXISTS idx_coupon_usage_status ON coupon_usage(status);
CREATE INDEX IF NOT EXISTS idx_coupon_usage_first_order ON coupon_usage(is_first_order) WHERE is_first_order = true;

-- =====================================================
-- 3. ADICIONAR CAMPOS NA TABELA ORDERS
-- =====================================================

ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(50),
ADD COLUMN IF NOT EXISTS coupon_discount_amount NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS platform_subsidy NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS seller_subsidy NUMERIC(10,2) DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_orders_coupon ON orders(coupon_code) WHERE coupon_code IS NOT NULL;

-- =====================================================
-- 4. FUNÇÕES AUXILIARES
-- =====================================================

-- 4.1 Incrementar uso de cupom
CREATE OR REPLACE FUNCTION increment_coupon_usage(coupon_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE coupons
  SET 
    current_uses = current_uses + 1,
    updated_at = NOW()
  WHERE id = coupon_id;
END;
$$;

-- 4.2 Verificar se é primeiro pedido do usuário
CREATE OR REPLACE FUNCTION is_user_first_order(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  order_count INTEGER;
BEGIN
  SELECT COUNT(*)
  INTO order_count
  FROM orders
  WHERE user_id = p_user_id
    AND status NOT IN ('CANCELLED', 'PENDING_PAYMENT');
  
  RETURN order_count = 0;
END;
$$;

-- 4.3 Verificar elegibilidade do usuário para cupom
CREATE OR REPLACE FUNCTION check_user_coupon_eligibility(
  p_coupon_id UUID,
  p_user_id UUID,
  p_user_cpf VARCHAR,
  p_user_email VARCHAR
)
RETURNS TABLE(
  is_eligible BOOLEAN,
  reason TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_coupon RECORD;
  v_usage_count INTEGER;
  v_is_first_order BOOLEAN;
BEGIN
  -- Buscar cupom
  SELECT * INTO v_coupon
  FROM coupons
  WHERE id = p_coupon_id;
  
  -- Verificar se cupom existe e está ativo
  IF v_coupon IS NULL OR NOT v_coupon.is_active THEN
    RETURN QUERY SELECT false, 'Cupom inválido ou inativo';
    RETURN;
  END IF;
  
  -- Verificar limite total de usos
  IF v_coupon.max_uses IS NOT NULL AND v_coupon.current_uses >= v_coupon.max_uses THEN
    RETURN QUERY SELECT false, 'Cupom esgotado';
    RETURN;
  END IF;
  
  -- Verificar limite de usos por usuário
  IF v_coupon.max_uses_per_user IS NOT NULL THEN
    SELECT COUNT(*) INTO v_usage_count
    FROM coupon_usage
    WHERE coupon_id = p_coupon_id
      AND user_id = p_user_id
      AND status = 'confirmed';
    
    IF v_usage_count >= v_coupon.max_uses_per_user THEN
      RETURN QUERY SELECT false, 'Você já utilizou este cupom o máximo de vezes permitido';
      RETURN;
    END IF;
  END IF;
  
  -- Verificar aplicabilidade
  CASE v_coupon.applicable_to
    WHEN 'first_order_only' THEN
      SELECT is_user_first_order(p_user_id) INTO v_is_first_order;
      IF NOT v_is_first_order THEN
        RETURN QUERY SELECT false, 'Este cupom é válido apenas para o primeiro pedido';
        RETURN;
      END IF;
      
    WHEN 'specific_users' THEN
      IF NOT (
        v_coupon.applicable_user_ids @> to_jsonb(p_user_id::text) OR
        v_coupon.applicable_user_cpfs @> to_jsonb(p_user_cpf) OR
        v_coupon.applicable_user_emails @> to_jsonb(p_user_email)
      ) THEN
        RETURN QUERY SELECT false, 'Este cupom não está disponível para você';
        RETURN;
      END IF;
  END CASE;
  
  RETURN QUERY SELECT true, 'Cupom válido';
END;
$$;

-- =====================================================
-- 5. INSERIR CUPONS DE EXEMPLO
-- =====================================================

-- 5.1 BEMVINDO10 - Cupom de primeiro pedido (10%)
INSERT INTO coupons (
  code,
  description,
  discount_type,
  discount_value,
  subsidy_type,
  max_uses,
  max_uses_per_user,
  applicable_to,
  min_purchase_amount,
  max_discount_amount,
  campaign_name,
  is_public,
  valid_from,
  valid_until
) VALUES (
  'BEMVINDO10',
  'Cupom de boas-vindas: 10% de desconto no primeiro pedido',
  'percentage',
  10.00,
  'platform',
  NULL,
  1,
  'first_order_only',
  50.00,
  50.00,
  'Campanha Boas-Vindas 2025',
  true,
  NOW(),
  NOW() + INTERVAL '1 year'
)
ON CONFLICT (code) DO NOTHING;

-- 5.2 PROMO10 - Cupom de quantidade limitada (10%)
INSERT INTO coupons (
  code,
  description,
  discount_type,
  discount_value,
  subsidy_type,
  max_uses,
  max_uses_per_user,
  applicable_to,
  min_purchase_amount,
  max_discount_amount,
  campaign_name,
  is_public,
  valid_from,
  valid_until
) VALUES (
  'PROMO10',
  'Promoção: 10% de desconto (apenas 1000 usos!)',
  'percentage',
  10.00,
  'platform',
  1000,
  1,
  'all',
  50.00,
  50.00,
  'Campanha Promocional',
  true,
  NOW(),
  NOW() + INTERVAL '30 days'
)
ON CONFLICT (code) DO NOTHING;

-- 5.3 VIP10 - Cupom para usuários específicos (10%)
INSERT INTO coupons (
  code,
  description,
  discount_type,
  discount_value,
  subsidy_type,
  max_uses,
  max_uses_per_user,
  applicable_to,
  min_purchase_amount,
  max_discount_amount,
  campaign_name,
  is_public,
  valid_from,
  valid_until
) VALUES (
  'VIP10',
  'Cupom VIP: 10% de desconto exclusivo',
  'percentage',
  10.00,
  'platform',
  100,
  2,
  'all',
  50.00,
  50.00,
  'Campanha VIP',
  false,
  NOW(),
  NOW() + INTERVAL '60 days'
)
ON CONFLICT (code) DO NOTHING;

-- =====================================================
-- 6. COMENTÁRIOS E DOCUMENTAÇÃO
-- =====================================================

COMMENT ON TABLE coupons IS 'Tabela de cupons de desconto com suporte a quantidade limitada e vinculação a usuários';
COMMENT ON TABLE coupon_usage IS 'Histórico de uso de cupons pelos usuários';

COMMENT ON COLUMN coupons.max_uses IS 'Quantidade máxima de usos do cupom (NULL = ilimitado)';
COMMENT ON COLUMN coupons.max_uses_per_user IS 'Quantidade máxima de usos por usuário (padrão: 1)';
COMMENT ON COLUMN coupons.current_uses IS 'Contador atual de usos do cupom';
COMMENT ON COLUMN coupons.applicable_to IS 'Tipo de aplicabilidade: all, specific_users, first_order_only, specific_sellers, specific_products';
COMMENT ON COLUMN coupons.applicable_user_ids IS 'Lista de user_ids permitidos (JSONB array)';
COMMENT ON COLUMN coupons.applicable_user_cpfs IS 'Lista de CPFs permitidos (JSONB array)';
COMMENT ON COLUMN coupons.applicable_user_emails IS 'Lista de emails permitidos (JSONB array)';

COMMENT ON COLUMN coupon_usage.is_first_order IS 'Indica se era o primeiro pedido do usuário quando usou o cupom';
COMMENT ON COLUMN coupon_usage.status IS 'Status do uso: pending (aguardando confirmação), confirmed (confirmado), cancelled (cancelado)';

-- =====================================================
-- 7. GRANTS E PERMISSÕES (RLS)
-- =====================================================

-- Habilitar RLS
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupon_usage ENABLE ROW LEVEL SECURITY;

-- Política: Qualquer usuário autenticado pode ler cupons públicos ativos
CREATE POLICY "Usuários podem ler cupons públicos"
  ON coupons
  FOR SELECT
  TO authenticated
  USING (is_active = true AND is_public = true);

-- Política: Usuários podem ver seus próprios usos de cupom
CREATE POLICY "Usuários podem ver seus próprios usos"
  ON coupon_usage
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Política: Admins podem fazer tudo
CREATE POLICY "Admins têm acesso total a cupons"
  ON coupons
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND user_type = 'ADMIN'
    )
  );

CREATE POLICY "Admins têm acesso total a usos"
  ON coupon_usage
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() 
      AND user_type = 'ADMIN'
    )
  );

-- =====================================================
-- FIM DO SCRIPT
-- =====================================================

-- Verificar criação
SELECT 
  'Tabelas criadas:' as info,
  COUNT(*) FILTER (WHERE table_name = 'coupons') as coupons,
  COUNT(*) FILTER (WHERE table_name = 'coupon_usage') as coupon_usage
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('coupons', 'coupon_usage');

SELECT 
  'Cupons de exemplo inseridos:' as info,
  COUNT(*) as total_cupons
FROM coupons;

