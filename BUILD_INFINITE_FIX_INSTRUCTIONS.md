# 🚨 CORREÇÃO DO BUILD INFINITO - INSTRUÇÕES

## ❌ **PROBLEMA IDENTIFICADO**
Build infinito após as últimas atualizações dos hooks de seller.

## 🔍 **CAUSAS IDENTIFICADAS**
1. **Dependências circulares** no adaptador
2. **Hooks sendo chamados simultaneamente** sem validação
3. **Configurações duplicadas** nos hooks
4. **Falta de validação** de sellerId

## ✅ **CORREÇÕES IMPLEMENTADAS**

### 1. Adaptador Otimizado
- ✅ Hooks secundários só são chamados se seller existir
- ✅ Validação de sellerId antes de chamar hooks
- ✅ Proteção contra arrays undefined

### 2. Configurações Centralizadas
- ✅ Arquivo `use-public-seller-config.ts` criado
- ✅ Configurações de cache centralizadas
- ✅ Query keys padronizadas
- ✅ Funções helper para validação

### 3. Hooks Otimizados
- ✅ `staleTime` e `gcTime` configurados
- ✅ `refetchOnWindowFocus: false`
- ✅ `refetchOnMount: false`
- ✅ `initialPageParam: 1` para infinite queries

## 🛠️ **PASSOS PARA RESOLVER**

### Passo 1: Limpar Cache
```bash
# No terminal, na pasta do projeto:
rm -rf node_modules/.cache
rm -rf .next
rm -rf .expo
npm run clean
```

### Passo 2: Reinstalar Dependências
```bash
npm install
# ou
yarn install
```

### Passo 3: Verificar Build
```bash
npm run build
# ou
npm run dev
```

## 🔧 **ARQUIVOS MODIFICADOS**

### Hooks Corrigidos:
- ✅ `use-public-seller.ts` - Configurações centralizadas
- ✅ `use-public-seller-products.ts` - initialPageParam adicionado
- ✅ `use-public-seller-portfolio.ts` - initialPageParam adicionado
- ✅ `use-public-seller-reviews.ts` - initialPageParam adicionado
- ✅ `use-public-seller-adapter.ts` - Dependências circulares removidas

### Arquivos Novos:
- ✅ `use-public-seller-config.ts` - Configurações centralizadas

## ⚠️ **PONTOS DE ATENÇÃO**

### 1. React Query v5
- O `initialPageParam` é obrigatório no React Query v5
- Sem ele, as infinite queries quebram

### 2. Dependências Circulares
- O adaptador agora valida sellerId antes de chamar hooks
- Hooks secundários só são executados se seller existir

### 3. Cache e Performance
- `staleTime: 5 minutos` - dados ficam "frescos" por 5 min
- `gcTime: 10 minutos` - dados ficam em memória por 10 min
- `refetchOnWindowFocus: false` - não refaz query ao focar janela

## 🧪 **TESTE APÓS CORREÇÃO**

### 1. Verificar Console
```typescript
// Deve aparecer apenas uma vez:
// 🔍 Buscando dados do vendedor público: [sellerId]
// 🛍️ Buscando produtos do vendedor público: [sellerId]
// 🎨 Buscando portfolio do vendedor público: [sellerId]
// ⭐ Buscando reviews do vendedor público: [sellerId]
```

### 2. Verificar Performance
- Loading states devem aparecer corretamente
- Dados devem carregar sem loops
- Paginação deve funcionar

### 3. Verificar Build
- Build deve completar sem loops
- Sem erros de TypeScript
- Sem warnings de dependências

## ✅ **STATUS**: Corrigido e Pronto para Teste

**Execute os passos acima para resolver o build infinito!**
