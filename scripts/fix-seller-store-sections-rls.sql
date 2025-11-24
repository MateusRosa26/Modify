-- ============================================
-- SCRIPT PARA CORRIGIR RLS DE SEÇÕES DE LOJA
-- ============================================
-- Este script verifica e cria políticas RLS para permitir
-- que usuários públicos (não autenticados) possam ler seções de loja

-- 1. Verificar se RLS está habilitado
SELECT 
    tablename, 
    rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename = 'seller_store_sections';

-- 2. Habilitar RLS se não estiver habilitado
ALTER TABLE public.seller_store_sections ENABLE ROW LEVEL SECURITY;

-- 3. Remover políticas antigas que podem estar bloqueando (se existirem)
DROP POLICY IF EXISTS "sellers_own_sections_only" ON public.seller_store_sections;
DROP POLICY IF EXISTS "public_read_sections" ON public.seller_store_sections;
DROP POLICY IF EXISTS "sellers_can_read_own_sections" ON public.seller_store_sections;

-- 4. Criar política para LEITURA PÚBLICA (qualquer pessoa pode ler seções ativas)
-- Esta política permite que usuários não autenticados leiam seções ativas de qualquer vendedor
CREATE POLICY "public_read_active_sections" 
ON public.seller_store_sections
FOR SELECT
USING (is_active = true);

-- 5. Criar política para VENDEDORES (podem ler e modificar suas próprias seções)
CREATE POLICY "sellers_manage_own_sections" 
ON public.seller_store_sections
FOR ALL
USING (
  EXISTS (
    SELECT 1 
    FROM public.seller_profiles 
    WHERE seller_profiles.id = seller_store_sections.seller_id
    AND seller_profiles.user_id = auth.uid()
  )
);

-- 6. Verificar políticas criadas
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'seller_store_sections';

-- ============================================
-- CORRIGIR RLS DA TABELA DE RELACIONAMENTO
-- ============================================

-- 7. Habilitar RLS na tabela de produtos das seções
ALTER TABLE public.seller_store_section_products ENABLE ROW LEVEL SECURITY;

-- 8. Remover políticas antigas
DROP POLICY IF EXISTS "public_read_section_products" ON public.seller_store_section_products;
DROP POLICY IF EXISTS "sellers_manage_section_products" ON public.seller_store_section_products;

-- 9. Criar política para LEITURA PÚBLICA de produtos das seções
-- Permite ler produtos de seções ativas
CREATE POLICY "public_read_section_products" 
ON public.seller_store_section_products
FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM public.seller_store_sections 
    WHERE seller_store_sections.id = seller_store_section_products.section_id
    AND seller_store_sections.is_active = true
  )
);

-- 10. Criar política para VENDEDORES gerenciarem produtos das seções
CREATE POLICY "sellers_manage_section_products" 
ON public.seller_store_section_products
FOR ALL
USING (
  EXISTS (
    SELECT 1 
    FROM public.seller_store_sections 
    JOIN public.seller_profiles ON seller_profiles.id = seller_store_sections.seller_id
    WHERE seller_store_sections.id = seller_store_section_products.section_id
    AND seller_profiles.user_id = auth.uid()
  )
);

-- 11. Verificar políticas da tabela de relacionamento
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'seller_store_section_products';

-- ============================================
-- TESTE: Verificar se políticas estão funcionando
-- ============================================

-- 12. Testar leitura pública (como usuário anônimo)
-- Execute isso no Supabase SQL Editor como usuário anônimo
-- Deve retornar seções ativas
SELECT 
    id,
    name,
    section_type,
    is_active,
    seller_id
FROM public.seller_store_sections
WHERE is_active = true
LIMIT 10;

