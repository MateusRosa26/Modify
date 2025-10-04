-- Adicionar campos de controle de desconto na tabela products
-- Verificar se os campos já existem antes de adicionar
DO $$ 
BEGIN
    -- Adicionar discount_type se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'discount_type') THEN
        ALTER TABLE products ADD COLUMN discount_type VARCHAR(20) DEFAULT NULL;
    END IF;
    
    -- Adicionar discount_value se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'discount_value') THEN
        ALTER TABLE products ADD COLUMN discount_value NUMERIC(10,2) DEFAULT NULL;
    END IF;
    
    -- Adicionar discount_valid_until se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'discount_valid_until') THEN
        ALTER TABLE products ADD COLUMN discount_valid_until TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    END IF;
    
    -- Adicionar discount_created_at se não existir
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'discount_created_at') THEN
        ALTER TABLE products ADD COLUMN discount_created_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;
    END IF;
END $$;

-- Constraints para validação
ALTER TABLE products ADD CONSTRAINT valid_discount_type 
  CHECK (discount_type IS NULL OR discount_type IN ('percentage', 'fixed_amount'));

ALTER TABLE products ADD CONSTRAINT valid_discount_value 
  CHECK (discount_value IS NULL OR discount_value > 0);

ALTER TABLE products ADD CONSTRAINT valid_sale_price 
  CHECK (sale_price IS NULL OR (sale_price > 0 AND sale_price < price));

ALTER TABLE products ADD CONSTRAINT valid_discount_dates
  CHECK (discount_valid_until IS NULL OR discount_valid_until > discount_created_at);

-- Índices para performance
CREATE INDEX idx_products_discount_valid_until ON products(discount_valid_until) 
  WHERE discount_valid_until IS NOT NULL;

CREATE INDEX idx_products_sale_price ON products(sale_price) 
  WHERE sale_price IS NOT NULL;

CREATE INDEX idx_products_seller_discounts ON products(seller_id, discount_valid_until)
  WHERE discount_valid_until IS NOT NULL;

CREATE INDEX idx_products_expired_discounts ON products(discount_valid_until)
  WHERE discount_valid_until < NOW();