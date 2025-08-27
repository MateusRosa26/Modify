-- Script de migração para adicionar sistema de categorias e tags dos sellers
-- Execute este script no SQL Editor do Supabase Dashboard

-- 1. Criar tabela de categorias dos sellers
CREATE TABLE IF NOT EXISTS seller_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key VARCHAR(50) UNIQUE NOT NULL,
  label VARCHAR(100) NOT NULL,
  icon VARCHAR(10) NOT NULL,
  description TEXT,
  color VARCHAR(50) NOT NULL,
  background_color VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Criar tabela de tags dos sellers
CREATE TABLE IF NOT EXISTS seller_tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  value VARCHAR(100) UNIQUE NOT NULL,
  label VARCHAR(100) NOT NULL,
  color VARCHAR(50) NOT NULL,
  background_color VARCHAR(100) NOT NULL,
  category_keys TEXT[] NOT NULL, -- Array de chaves das categorias
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Atualizar tabela seller_profiles para incluir categoria
ALTER TABLE seller_profiles 
ADD COLUMN IF NOT EXISTS category_key VARCHAR(50) REFERENCES seller_categories(key);

-- 4. Criar tabela de relacionamento seller_tags (para tags customizadas)
CREATE TABLE IF NOT EXISTS seller_profile_tags (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  seller_profile_id UUID REFERENCES seller_profiles(id) ON DELETE CASCADE,
  tag_value VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(seller_profile_id, tag_value)
);

-- 5. Inserir categorias padrão
INSERT INTO seller_categories (key, label, icon, description, color, background_color) VALUES
  ('sustentavel', 'Sustentável', '🌱', 'Lojas focadas em moda eco-friendly e sustentável', 'text-green-700', 'bg-green-50 border-green-200'),
  ('exclusivo', 'Exclusivo', '✨', 'Peças únicas e sob medida', 'text-pink-700', 'bg-pink-50 border-pink-200'),
  ('casual', 'Casual', '👕', 'Estilo descontraído e confortável', 'text-blue-700', 'bg-blue-50 border-blue-200'),
  ('premium', 'Premium', '💎', 'Luxo e sofisticação', 'text-purple-700', 'bg-purple-50 border-purple-200'),
  ('vintage', 'Vintage', '🕰️', 'Estilo retrô e clássico', 'text-amber-700', 'bg-amber-50 border-amber-200'),
  ('streetwear', 'Street', '🏙️', 'Moda urbana e contemporânea', 'text-gray-700', 'bg-gray-50 border-gray-200'),
  ('formal', 'Formal', '👔', 'Roupas para trabalho e ocasiões especiais', 'text-slate-700', 'bg-slate-50 border-slate-200'),
  ('esportivo', 'Esportivo', '🏃', 'Moda fitness e funcional', 'text-orange-700', 'bg-orange-50 border-orange-200')
ON CONFLICT (key) DO UPDATE SET
  label = EXCLUDED.label,
  icon = EXCLUDED.icon,
  description = EXCLUDED.description,
  color = EXCLUDED.color,
  background_color = EXCLUDED.background_color,
  updated_at = NOW();

-- 6. Inserir tags padrão
INSERT INTO seller_tags (value, label, color, background_color, category_keys) VALUES
  -- Tags Sustentáveis
  ('sustentável', 'Sustentável', 'text-green-700', 'bg-green-50 border-green-200', ARRAY['sustentavel']),
  ('eco-friendly', 'Eco-friendly', 'text-green-700', 'bg-green-50 border-green-200', ARRAY['sustentavel']),
  ('upcycling', 'Upcycling', 'text-green-700', 'bg-green-50 border-green-200', ARRAY['sustentavel']),
  ('orgânico', 'Orgânico', 'text-green-700', 'bg-green-50 border-green-200', ARRAY['sustentavel']),
  ('zero waste', 'Zero Waste', 'text-green-700', 'bg-green-50 border-green-200', ARRAY['sustentavel']),
  ('consciente', 'Consciente', 'text-green-700', 'bg-green-50 border-green-200', ARRAY['sustentavel']),
  
  -- Tags Premium/Luxo
  ('luxo', 'Luxo', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['premium', 'exclusivo']),
  ('premium', 'Premium', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['premium']),
  ('sofisticado', 'Sofisticado', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['premium']),
  ('alta costura', 'Alta Costura', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['premium', 'exclusivo']),
  ('elegante', 'Elegante', 'text-purple-700', 'bg-purple-50 border-purple-200', ARRAY['premium', 'formal']),
  
  -- Tags Exclusivas/Artesanais
  ('exclusivo', 'Exclusivo', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['exclusivo']),
  ('artesanal', 'Artesanal', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['exclusivo', 'sustentavel']),
  ('sob medida', 'Sob Medida', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['exclusivo']),
  ('peças únicas', 'Peças Únicas', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['exclusivo']),
  ('custom', 'Custom', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['exclusivo']),
  ('criativo', 'Criativo', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['exclusivo']),
  ('experimental', 'Experimental', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['exclusivo']),
  ('inovador', 'Inovador', 'text-pink-700', 'bg-pink-50 border-pink-200', ARRAY['exclusivo']),
  
  -- Tags Casuais
  ('casual', 'Casual', 'text-blue-700', 'bg-blue-50 border-blue-200', ARRAY['casual']),
  ('jovem', 'Jovem', 'text-blue-700', 'bg-blue-50 border-blue-200', ARRAY['casual', 'streetwear']),
  ('tendências', 'Tendências', 'text-blue-700', 'bg-blue-50 border-blue-200', ARRAY['casual', 'streetwear']),
  ('contemporâneo', 'Contemporâneo', 'text-blue-700', 'bg-blue-50 border-blue-200', ARRAY['casual']),
  ('acessível', 'Acessível', 'text-blue-700', 'bg-blue-50 border-blue-200', ARRAY['casual']),
  
  -- Tags Vintage
  ('vintage', 'Vintage', 'text-amber-700', 'bg-amber-50 border-amber-200', ARRAY['vintage']),
  ('retrô', 'Retrô', 'text-amber-700', 'bg-amber-50 border-amber-200', ARRAY['vintage']),
  ('clássico', 'Clássico', 'text-amber-700', 'bg-amber-50 border-amber-200', ARRAY['vintage', 'premium']),
  ('timeless', 'Timeless', 'text-amber-700', 'bg-amber-50 border-amber-200', ARRAY['vintage']),
  
  -- Tags Streetwear
  ('streetwear', 'Streetwear', 'text-gray-700', 'bg-gray-50 border-gray-200', ARRAY['streetwear']),
  ('urbano', 'Urbano', 'text-gray-700', 'bg-gray-50 border-gray-200', ARRAY['streetwear']),
  
  -- Tags Formais
  ('formal', 'Formal', 'text-slate-700', 'bg-slate-50 border-slate-200', ARRAY['formal']),
  ('business', 'Business', 'text-slate-700', 'bg-slate-50 border-slate-200', ARRAY['formal']),
  ('profissional', 'Profissional', 'text-slate-700', 'bg-slate-50 border-slate-200', ARRAY['formal']),
  
  -- Tags Esportivas
  ('esportivo', 'Esportivo', 'text-orange-700', 'bg-orange-50 border-orange-200', ARRAY['esportivo']),
  ('fitness', 'Fitness', 'text-orange-700', 'bg-orange-50 border-orange-200', ARRAY['esportivo']),
  ('confortável', 'Confortável', 'text-orange-700', 'bg-orange-50 border-orange-200', ARRAY['esportivo', 'casual']),
  ('funcional', 'Funcional', 'text-orange-700', 'bg-orange-50 border-orange-200', ARRAY['esportivo'])
ON CONFLICT (value) DO UPDATE SET
  label = EXCLUDED.label,
  color = EXCLUDED.color,
  background_color = EXCLUDED.background_color,
  category_keys = EXCLUDED.category_keys;

-- 7. Inserir dados de exemplo para sellers (apenas para desenvolvimento)
INSERT INTO seller_profiles (user_id, store_name, bio, avatar_url, rating, total_sales, category_key) VALUES
  (uuid_generate_v4(), 'Ateliê Aurora', 'Especializada em peças únicas e customizadas, criamos roupas que contam histórias. Cada peça é feita com amor e atenção aos detalhes, transformando tecidos em obras de arte.', 'https://picsum.photos/seed/aurora/200', 4.9, 127, 'sustentavel'),
  (uuid_generate_v4(), 'Costuras da Lua', 'Criamos peças exclusivas inspiradas na beleza da lua. Nossas roupas são feitas sob medida, garantindo o caimento perfeito e a exclusividade que você merece.', 'https://picsum.photos/seed/lua/200', 4.7, 203, 'exclusivo'),
  (uuid_generate_v4(), 'Rosas Couture', 'Boutique de alta costura especializada em peças únicas e sofisticadas.', 'https://picsum.photos/seed/rosas/200', 4.8, 89, 'premium'),
  (uuid_generate_v4(), 'Moda Sustentável', 'Lojas focadas em moda eco-friendly e sustentável', 'https://picsum.photos/seed/sustentavel/200', 4.6, 156, 'sustentavel'),
  (uuid_generate_v4(), 'Boutique Elegance', 'Boutique especializada em peças elegantes e sofisticadas. Oferecemos uma seleção cuidadosamente curada de roupas que combinam estilo, conforto e qualidade premium.', 'https://picsum.photos/seed/elegance/200', 4.9, 342, 'premium'),
  (uuid_generate_v4(), 'Fashion Store', 'Loja de moda contemporânea com foco em tendências acessíveis', 'https://picsum.photos/seed/fashion/200', 4.5, 567, 'casual'),
  (uuid_generate_v4(), 'Criativa Design', 'Designer criativo com peças experimentais e inovadoras', 'https://picsum.photos/seed/criativa/200', 4.8, 78, 'exclusivo'),
  (uuid_generate_v4(), 'Vintage Dreams', 'Especializada em peças vintage e retrô', 'https://picsum.photos/seed/vintage/200', 4.7, 234, 'vintage'),
  (uuid_generate_v4(), 'Street Style', 'Moda urbana e streetwear contemporâneo', 'https://picsum.photos/seed/street/200', 4.6, 456, 'streetwear'),
  (uuid_generate_v4(), 'Formal & Business', 'Roupas formais para trabalho e ocasiões especiais', 'https://picsum.photos/seed/formal/200', 4.8, 189, 'formal'),
  (uuid_generate_v4(), 'Sport Fashion', 'Moda esportiva e funcional', 'https://picsum.photos/seed/sport/200', 4.5, 678, 'esportivo'),
  (uuid_generate_v4(), 'Eco Fashion Lab', 'Laboratório de moda sustentável e consciente', 'https://picsum.photos/seed/eco/200', 4.9, 145, 'sustentavel')
ON CONFLICT DO NOTHING;

-- 8. Inserir tags para os sellers de exemplo
-- (Estes serão inseridos após os seller_profiles serem criados)
-- Você pode executar manualmente ou criar um script separado

-- 9. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_seller_categories_key ON seller_categories(key);
CREATE INDEX IF NOT EXISTS idx_seller_tags_value ON seller_tags(value);
CREATE INDEX IF NOT EXISTS idx_seller_tags_category_keys ON seller_tags USING GIN(category_keys);
CREATE INDEX IF NOT EXISTS idx_seller_profiles_category ON seller_profiles(category_key);
CREATE INDEX IF NOT EXISTS idx_seller_profile_tags_seller ON seller_profile_tags(seller_profile_id);

-- 10. Habilitar RLS nas novas tabelas
ALTER TABLE seller_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_profile_tags ENABLE ROW LEVEL SECURITY;

-- 11. Criar políticas RLS
-- Categorias podem ser visualizadas por todos
CREATE POLICY "Anyone can view seller categories" ON seller_categories
  FOR SELECT USING (true);

-- Tags podem ser visualizadas por todos
CREATE POLICY "Anyone can view seller tags" ON seller_tags
  FOR SELECT USING (true);

-- Sellers podem gerenciar suas próprias tags
CREATE POLICY "Sellers can manage own profile tags" ON seller_profile_tags
  FOR ALL USING (
    seller_profile_id IN (
      SELECT id FROM seller_profiles WHERE user_id = auth.uid()
    )
  );

-- 12. Criar função para obter estilo de tag
CREATE OR REPLACE FUNCTION get_tag_style(tag_value VARCHAR)
RETURNS TABLE(color VARCHAR, background_color VARCHAR) AS $$
BEGIN
  RETURN QUERY
  SELECT st.color, st.background_color
  FROM seller_tags st
  WHERE st.value = tag_value;
END;
$$ LANGUAGE plpgsql;

-- 13. Criar função para obter tags por categoria
CREATE OR REPLACE FUNCTION get_tags_by_category(category_key VARCHAR)
RETURNS TABLE(value VARCHAR, label VARCHAR, color VARCHAR, background_color VARCHAR) AS $$
BEGIN
  RETURN QUERY
  SELECT st.value, st.label, st.color, st.background_color
  FROM seller_tags st
  WHERE category_key = ANY(st.category_keys);
END;
$$ LANGUAGE plpgsql;

-- 14. Criar trigger para updated_at
CREATE TRIGGER update_seller_categories_updated_at 
  BEFORE UPDATE ON seller_categories 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 15. Comentários para documentação
COMMENT ON TABLE seller_categories IS 'Categorias dos sellers baseadas em estilo de moda';
COMMENT ON TABLE seller_tags IS 'Tags para caracterizar os sellers e suas especialidades';
COMMENT ON TABLE seller_profile_tags IS 'Relacionamento entre sellers e suas tags';
COMMENT ON COLUMN seller_profiles.category_key IS 'Categoria principal do seller';
COMMENT ON FUNCTION get_tag_style IS 'Retorna o estilo visual de uma tag específica';
COMMENT ON FUNCTION get_tags_by_category IS 'Retorna todas as tags de uma categoria específica';

