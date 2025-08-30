-- Script para inserir tags dos sellers de exemplo
-- Execute este script APÓS executar o script principal de migração
-- Execute no SQL Editor do Supabase Dashboard

-- Inserir tags para Ateliê Aurora (sustentavel)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'upcycling' FROM seller_profiles sp WHERE sp.store_name = 'Ateliê Aurora'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'custom' FROM seller_profiles sp WHERE sp.store_name = 'Ateliê Aurora'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'artesanal' FROM seller_profiles sp WHERE sp.store_name = 'Ateliê Aurora'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'peças únicas' FROM seller_profiles sp WHERE sp.store_name = 'Ateliê Aurora'
ON CONFLICT DO NOTHING;

-- Inserir tags para Costuras da Lua (exclusivo)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'sob medida' FROM seller_profiles sp WHERE sp.store_name = 'Costuras da Lua'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'luxo' FROM seller_profiles sp WHERE sp.store_name = 'Costuras da Lua'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'exclusivo' FROM seller_profiles sp WHERE sp.store_name = 'Costuras da Lua'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'artesanal' FROM seller_profiles sp WHERE sp.store_name = 'Costuras da Lua'
ON CONFLICT DO NOTHING;

-- Inserir tags para Rosas Couture (premium)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'luxo' FROM seller_profiles sp WHERE sp.store_name = 'Rosas Couture'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'elegante' FROM seller_profiles sp WHERE sp.store_name = 'Rosas Couture'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'sofisticado' FROM seller_profiles sp WHERE sp.store_name = 'Rosas Couture'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'alta costura' FROM seller_profiles sp WHERE sp.store_name = 'Rosas Couture'
ON CONFLICT DO NOTHING;

-- Inserir tags para Moda Sustentável (sustentavel)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'eco-friendly' FROM seller_profiles sp WHERE sp.store_name = 'Moda Sustentável'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'upcycling' FROM seller_profiles sp WHERE sp.store_name = 'Moda Sustentável'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'sustentável' FROM seller_profiles sp WHERE sp.store_name = 'Moda Sustentável'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'orgânico' FROM seller_profiles sp WHERE sp.store_name = 'Moda Sustentável'
ON CONFLICT DO NOTHING;

-- Inserir tags para Boutique Elegance (premium)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'elegante' FROM seller_profiles sp WHERE sp.store_name = 'Boutique Elegance'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'premium' FROM seller_profiles sp WHERE sp.store_name = 'Boutique Elegance'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'sofisticado' FROM seller_profiles sp WHERE sp.store_name = 'Boutique Elegance'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'clássico' FROM seller_profiles sp WHERE sp.store_name = 'Boutique Elegance'
ON CONFLICT DO NOTHING;

-- Inserir tags para Fashion Store (casual)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'tendências' FROM seller_profiles sp WHERE sp.store_name = 'Fashion Store'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'acessível' FROM seller_profiles sp WHERE sp.store_name = 'Fashion Store'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'jovem' FROM seller_profiles sp WHERE sp.store_name = 'Fashion Store'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'contemporâneo' FROM seller_profiles sp WHERE sp.store_name = 'Fashion Store'
ON CONFLICT DO NOTHING;

-- Inserir tags para Criativa Design (exclusivo)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'criativo' FROM seller_profiles sp WHERE sp.store_name = 'Criativa Design'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'arte' FROM seller_profiles sp WHERE sp.store_name = 'Criativa Design'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'experimental' FROM seller_profiles sp WHERE sp.store_name = 'Criativa Design'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'inovador' FROM seller_profiles sp WHERE sp.store_name = 'Criativa Design'
ON CONFLICT DO NOTHING;

-- Inserir tags para Vintage Dreams (vintage)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'vintage' FROM seller_profiles sp WHERE sp.store_name = 'Vintage Dreams'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'retrô' FROM seller_profiles sp WHERE sp.store_name = 'Vintage Dreams'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'clássico' FROM seller_profiles sp WHERE sp.store_name = 'Vintage Dreams'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'timeless' FROM seller_profiles sp WHERE sp.store_name = 'Vintage Dreams'
ON CONFLICT DO NOTHING;

-- Inserir tags para Street Style (streetwear)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'streetwear' FROM seller_profiles sp WHERE sp.store_name = 'Street Style'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'urbano' FROM seller_profiles sp WHERE sp.store_name = 'Street Style'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'jovem' FROM seller_profiles sp WHERE sp.store_name = 'Street Style'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'tendências' FROM seller_profiles sp WHERE sp.store_name = 'Street Style'
ON CONFLICT DO NOTHING;

-- Inserir tags para Formal & Business (formal)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'formal' FROM seller_profiles sp WHERE sp.store_name = 'Formal & Business'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'business' FROM seller_profiles sp WHERE sp.store_name = 'Formal & Business'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'profissional' FROM seller_profiles sp WHERE sp.store_name = 'Formal & Business'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'elegante' FROM seller_profiles sp WHERE sp.store_name = 'Formal & Business'
ON CONFLICT DO NOTHING;

-- Inserir tags para Sport Fashion (esportivo)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'esportivo' FROM seller_profiles sp WHERE sp.store_name = 'Sport Fashion'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'fitness' FROM seller_profiles sp WHERE sp.store_name = 'Sport Fashion'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'confortável' FROM seller_profiles sp WHERE sp.store_name = 'Sport Fashion'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'funcional' FROM seller_profiles sp WHERE sp.store_name = 'Sport Fashion'
ON CONFLICT DO NOTHING;

-- Inserir tags para Eco Fashion Lab (sustentavel)
INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'sustentável' FROM seller_profiles sp WHERE sp.store_name = 'Eco Fashion Lab'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'zero waste' FROM seller_profiles sp WHERE sp.store_name = 'Eco Fashion Lab'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'orgânico' FROM seller_profiles sp WHERE sp.store_name = 'Eco Fashion Lab'
ON CONFLICT DO NOTHING;

INSERT INTO seller_profile_tags (seller_profile_id, tag_value) 
SELECT sp.id, 'consciente' FROM seller_profiles sp WHERE sp.store_name = 'Eco Fashion Lab'
ON CONFLICT DO NOTHING;

-- Verificar se as tags foram inseridas corretamente
SELECT 
  sp.store_name,
  sp.category_key,
  array_agg(spt.tag_value) as tags
FROM seller_profiles sp
LEFT JOIN seller_profile_tags spt ON sp.id = spt.seller_profile_id
GROUP BY sp.id, sp.store_name, sp.category_key
ORDER BY sp.store_name;

