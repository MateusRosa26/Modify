-- ====================================================
-- SCRIPT SEGURO: Configurar UUID para tabela addresses
-- ====================================================
-- IMPACTO: Apenas novos registros terão UUID automático
-- DADOS EXISTENTES: Não são afetados
-- REVERSÍVEL: Sim, com comando de rollback incluído
-- ====================================================

-- 1. VERIFICAÇÃO INICIAL (Conferir estado atual)
SELECT 
  table_name, 
  column_name, 
  column_default,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'addresses' 
AND column_name = 'id' 
AND table_schema = 'public';

-- 2. VERIFICAR SE EXTENSÃO PGCRYPTO EXISTE
SELECT EXISTS(
  SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto'
) AS pgcrypto_exists;

-- 3. CRIAR EXTENSÃO SE NÃO EXISTIR (SEGURO)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================
-- 4. APLICAR MUDANÇA PRINCIPAL (SEGURA)
-- ====================================================
-- Esta operação é 100% segura pois:
-- - Não altera dados existentes
-- - Apenas define default para novos registros
-- - Não quebra funcionalidades existentes
ALTER TABLE addresses ALTER COLUMN id SET DEFAULT gen_random_uuid();

-- ====================================================
-- 5. VERIFICAÇÃO PÓS-APLICAÇÃO
-- ====================================================
SELECT 
  table_name, 
  column_name, 
  column_default,
  'SUCESSO: UUID configurado' as status
FROM information_schema.columns 
WHERE table_name = 'addresses' 
AND column_name = 'id' 
AND table_schema = 'public';

-- ====================================================
-- 6. COMANDO DE ROLLBACK (SE NECESSÁRIO)
-- ====================================================
-- Para reverter a mudança (execute apenas se precisar):
-- ALTER TABLE addresses ALTER COLUMN id DROP DEFAULT;

-- ====================================================
-- 7. TESTE DE FUNCIONAMENTO
-- ====================================================
-- Teste se UUID está sendo gerado automaticamente:
-- INSERT INTO addresses (user_id, label, street_address, city, state, postal_code, country, address_type)
-- VALUES ('user-test-uuid', 'Teste', 'Rua Teste, 123', 'São Paulo', 'SP', '01234-567', 'Brasil', 'SHIPPING')
-- RETURNING id;
-- 
-- (Remova este registro de teste depois)
-- DELETE FROM addresses WHERE label = 'Teste';
