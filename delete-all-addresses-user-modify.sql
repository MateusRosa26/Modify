-- SCRIPT PARA DELETAR TODOS OS ENDEREÇOS DO USUÁRIO user@modify.com
-- ⚠️ ATENÇÃO: ESTA OPERAÇÃO É IRREVERSÍVEL!

-- 1. VERIFICAÇÃO PRÉVIA: Contar quantos endereços existem
SELECT 
  COUNT(*) as total_enderecos,
  u.email,
  u.id as user_id
FROM addresses a
JOIN users u ON a.user_id = u.id
WHERE u.email = 'user@modify.com'
GROUP BY u.email, u.id;

-- 2. VERIFICAÇÃO PRÉVIA: Listar todos os endereços que serão deletados
SELECT 
  a.id,
  a.label,
  a.street_address,
  a.city,
  a.state,
  a.postal_code,
  a.is_default,
  a.created_at
FROM addresses a
JOIN users u ON a.user_id = u.id
WHERE u.email = 'user@modify.com'
ORDER BY a.created_at DESC;

-- 3. DELETAR TODOS OS ENDEREÇOS (EXECUTAR APENAS SE CONFIRMAR)
-- DELETE FROM addresses 
-- WHERE user_id IN (
--   SELECT id FROM users WHERE email = 'user@modify.com'
-- );

-- 4. VERIFICAÇÃO PÓS-DELETE: Confirmar que foram deletados
-- SELECT 
--   COUNT(*) as enderecos_restantes
-- FROM addresses a
-- JOIN users u ON a.user_id = u.id
-- WHERE u.email = 'user@modify.com';

-- 5. COMANDO DE ROLLBACK (SE NECESSÁRIO)
-- ⚠️ NÃO FUNCIONA - DELETE É IRREVERSÍVEL!
-- Para restaurar, seria necessário recriar manualmente cada endereço

-- INSTRUÇÕES DE USO:
-- 1. Execute primeiro as etapas 1 e 2 para verificar
-- 2. Confirme que são os endereços corretos
-- 3. Descomente a etapa 3 e execute
-- 4. Execute a etapa 4 para confirmar
-- 5. ⚠️ NÃO HÁ ROLLBACK - DELETE É PERMANENTE!
