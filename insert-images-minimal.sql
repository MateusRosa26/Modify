-- Script CORRIGIDO e 100% SEGURO para fotos funcionarem
-- Execute este script no SQL Editor do Supabase Dashboard
-- ✅ GARANTE: Produtos com categoria, filtros funcionando, sem quebrar dados existentes

-- 1. ATUALIZAR AVATAR DO SELLER (Foto de Capa da Loja)
UPDATE seller_profiles 
SET profile_image = 'https://images.unsplash.com/photo-1494790108755-2616b612b786?auto=format&fit=crop&w=400&q=80'
WHERE user_id IN (
  SELECT id FROM auth.users WHERE email = 'seller@modify.com'
);

-- 2. INSERIR PRODUTOS COM CATEGORIA (ESSENCIAL para filtros funcionarem)
-- ✅ USAR INSERT SIMPLES (não existe constraint única para seller_id + name)
INSERT INTO products (seller_id, name, description, price, status, gender, category_id) 
SELECT 
  sp.id as seller_id,
  'Vestido Elegante Sustentável' as name,
  'Vestido feito com tecidos sustentáveis e design exclusivo para ocasiões especiais' as description,
  299.90 as price,
  'ACTIVE' as status,
  'FEMININO' as gender,
  (SELECT id FROM categories WHERE name = 'Vestidos' LIMIT 1) as category_id
FROM seller_profiles sp
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com'
AND NOT EXISTS (
  SELECT 1 FROM products p2 
  WHERE p2.seller_id = sp.id 
  AND p2.name = 'Vestido Elegante Sustentável'
);

INSERT INTO products (seller_id, name, description, price, status, gender, category_id) 
SELECT 
  sp.id as seller_id,
  'Blusa Vintage Upcycling' as name,
  'Blusa única criada a partir de tecidos reciclados com design retrô' as description,
  159.90 as price,
  'ACTIVE' as status,
  'FEMININO' as gender,
  (SELECT id FROM categories WHERE name = 'Blusas' LIMIT 1) as category_id
FROM seller_profiles sp
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com'
AND NOT EXISTS (
  SELECT 1 FROM products p2 
  WHERE p2.seller_id = sp.id 
  AND p2.name = 'Blusa Vintage Upcycling'
);

INSERT INTO products (seller_id, name, description, price, status, gender, category_id) 
SELECT 
  sp.id as seller_id,
  'Calça Jeans Sustentável' as name,
  'Calça jeans feita com algodão orgânico e tingimento natural' as description,
  189.90 as price,
  'ACTIVE' as status,
  'UNISEX' as gender,
  (SELECT id FROM categories WHERE name = 'Calça' LIMIT 1) as category_id
FROM seller_profiles sp
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com'
AND NOT EXISTS (
  SELECT 1 FROM products p2 
  WHERE p2.seller_id = sp.id 
  AND p2.name = 'Calça Jeans Sustentável'
);

-- 3. INSERIR IMAGENS BÁSICAS (uma por produto) - APENAS PARA PRODUTOS EXISTENTES
INSERT INTO product_images (product_id, image, alt_text, is_primary, image_type, "order")
SELECT 
  p.id as product_id,
  'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=400&q=80' as image,
  p.name as alt_text,
  true as is_primary,
  'MAIN' as image_type,
  1 as "order"
FROM products p
JOIN seller_profiles sp ON p.seller_id = sp.id
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com' 
  AND p.name = 'Vestido Elegante Sustentável'
  AND p.id IS NOT NULL  -- ✅ GARANTE que produto existe
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, image, alt_text, is_primary, image_type, "order")
SELECT 
  p.id as product_id,
  'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80' as image,
  p.name as alt_text,
  true as is_primary,
  'MAIN' as image_type,
  1 as "order"
FROM products p
JOIN seller_profiles sp ON p.seller_id = sp.id
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com' 
  AND p.name = 'Blusa Vintage Upcycling'
  AND p.id IS NOT NULL  -- ✅ GARANTE que produto existe
ON CONFLICT DO NOTHING;

INSERT INTO product_images (product_id, image, alt_text, is_primary, image_type, "order")
SELECT 
  p.id as product_id,
  'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=400&q=80' as image,
  p.name as alt_text,
  true as is_primary,
  'MAIN' as image_type,
  1 as "order"
FROM products p
JOIN seller_profiles sp ON p.seller_id = sp.id
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com' 
  AND p.name = 'Calça Jeans Sustentável'
  AND p.id IS NOT NULL  -- ✅ GARANTE que produto existe
ON CONFLICT DO NOTHING;

-- 4. VERIFICAR INSERÇÕES (VALIDAÇÃO FINAL)
SELECT 
  'Produtos inseridos:' as info,
  COUNT(*) as total
FROM products p
JOIN seller_profiles sp ON p.seller_id = sp.id
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com';

SELECT 
  'Imagens inseridas:' as info,
  COUNT(*) as total
FROM product_images pi
JOIN products p ON pi.product_id = p.id
JOIN seller_profiles sp ON p.seller_id = sp.id
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com';

-- 5. VERIFICAR AVATAR ATUALIZADO
SELECT 
  'Avatar atualizado:' as info,
  sp.profile_image
FROM seller_profiles sp
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com';

-- 6. VERIFICAR PRODUTOS COM CATEGORIA (VALIDAÇÃO CRÍTICA)
SELECT 
  'Produtos com categoria:' as info,
  p.name,
  c.name as categoria,
  p.gender
FROM products p
JOIN categories c ON p.category_id = c.id
JOIN seller_profiles sp ON p.seller_id = sp.id
JOIN auth.users u ON sp.user_id = u.id
WHERE u.email = 'seller@modify.com'
ORDER BY p.name;
