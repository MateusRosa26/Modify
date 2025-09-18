# 🛒 CHECKOUT MULTI-LOJA E CONFIGURAÇÕES DE PAGAMENTO - MODIFY

## 📋 **VISÃO GERAL**

Este documento detalha as funcionalidades necessárias para implementar:
1. **Checkout de pedidos de diversas lojas** (cada loja com frete separado)
2. **Configuração de banco do vendedor** para recebimento via split share do Mercado Pago
3. **Sistema de escolha de fretes** pelo vendedor e filtragem de opções do Melhor Envio

---

## 🏗️ **ARQUITETURA ATUAL IDENTIFICADA**

### **✅ Estrutura Existente**
- **Multi-loja já implementado**: `backend/src/services/order-service.js` (linhas 54-112)
- **Separação por designer**: Sistema já agrupa itens por `designer_id`
- **Pedidos independentes**: Cada loja gera um pedido separado
- **Configurações básicas**: `apps/mobile/app/seller-dashboard/settings/index.tsx`

### **❌ Funcionalidades Faltantes**
- Configuração de dados bancários do vendedor
- Integração real com Mercado Pago (split share)
- Sistema de escolha de fretes pelo vendedor
- Integração com Melhor Envio para cálculo dinâmico
- Interface de configuração de pagamentos

---

## 🎯 **FUNCIONALIDADES A IMPLEMENTAR**

---

## 1. 💳 **CONFIGURAÇÃO DE DADOS BANCÁRIOS DO VENDEDOR**

### **1.1 Tabela de Dados Bancários**
```sql
-- Nova tabela: seller_bank_accounts
CREATE TABLE seller_bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  bank_code VARCHAR(10) NOT NULL, -- Código do banco (001, 341, etc.)
  bank_name VARCHAR(100) NOT NULL, -- Nome do banco
  account_type ENUM('CHECKING', 'SAVINGS') NOT NULL,
  agency_number VARCHAR(10) NOT NULL,
  agency_digit VARCHAR(2),
  account_number VARCHAR(20) NOT NULL,
  account_digit VARCHAR(2) NOT NULL,
  account_holder_name VARCHAR(200) NOT NULL,
  account_holder_document VARCHAR(20) NOT NULL, -- CPF/CNPJ
  account_holder_type ENUM('CPF', 'CNPJ') NOT NULL,
  is_primary BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **1.2 Interface de Configuração**
**Arquivo:** `apps/mobile/app/seller-dashboard/settings/bank-accounts.tsx`

**Funcionalidades:**
- ✅ Adicionar conta bancária
- ✅ Editar conta existente
- ✅ Definir conta principal
- ✅ Remover conta
- ✅ Validação de dados bancários
- ✅ Integração com API de validação de bancos

### **1.3 Hook de Gerenciamento**
**Arquivo:** `apps/mobile/hooks/use-seller-bank-accounts.ts`

**Funcionalidades:**
- Buscar contas do vendedor
- Criar nova conta
- Atualizar conta existente
- Deletar conta
- Definir conta principal

---

## 2. 🛒 **CHECKOUT MULTI-LOJA APRIMORADO**

### **2.1 Estrutura de Dados Atualizada**

#### **Tabela: order_headers (já existe)**
```sql
-- Adicionar campos para split share
ALTER TABLE order_headers 
ADD COLUMN IF NOT EXISTS platform_fee_percent NUMERIC(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS seller_fee_percent NUMERIC(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS shipping_fee_percent NUMERIC(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_platform_fee NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_seller_amount NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS payment_split_data JSONB;
```

#### **Tabela: seller_payment_configs**
```sql
CREATE TABLE seller_payment_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  subscription_plan VARCHAR(20) NOT NULL, -- FREE, PLUS, PRO
  platform_fee_percent NUMERIC(5,2) NOT NULL, -- 15%, 12%, 10%
  shipping_fee_percent NUMERIC(5,2) DEFAULT 0,
  payment_methods JSONB DEFAULT '[]', -- Métodos aceitos
  auto_approve_payments BOOLEAN DEFAULT false,
  minimum_payout_amount NUMERIC(10,2) DEFAULT 50.00,
  payout_frequency VARCHAR(20) DEFAULT 'WEEKLY', -- DAILY, WEEKLY, MONTHLY
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **2.2 Interface de Checkout Atualizada**
**Arquivo:** `apps/mobile/app/checkout.tsx` (modificar existente)

**Melhorias:**
- ✅ Agrupamento visual por loja
- ✅ Cálculo de frete individual por loja
- ✅ Resumo de valores por loja
- ✅ Total geral consolidado
- ✅ Seleção de endereço de entrega

### **2.3 Hook de Checkout Multi-Loja**
**Arquivo:** `apps/mobile/hooks/use-multi-store-checkout.ts`

**Funcionalidades:**
- Agrupar itens por loja
- Calcular fretes individuais
- Processar pagamentos separados
- Gerenciar status de cada pedido

---

## 3. 🚚 **SISTEMA DE ESCOLHA DE FRETES**

### **3.1 Configuração de Fretes pelo Vendedor**

#### **Tabela: seller_shipping_configs**
```sql
CREATE TABLE seller_shipping_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  enabled_carriers JSONB DEFAULT '[]', -- Transportadoras aceitas
  enabled_services JSONB DEFAULT '[]', -- Serviços aceitos (PAC, SEDEX, etc.)
  free_shipping_threshold NUMERIC(10,2) DEFAULT 0,
  free_shipping_carriers JSONB DEFAULT '[]', -- Carriers para frete grátis
  max_shipping_days INTEGER DEFAULT 7, -- Prazo máximo de entrega
  shipping_zones JSONB DEFAULT '{}', -- Zonas de entrega
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **3.2 Interface de Configuração de Fretes**
**Arquivo:** `apps/mobile/app/seller-dashboard/settings/shipping.tsx`

**Funcionalidades:**
- ✅ Selecionar transportadoras aceitas
- ✅ Configurar serviços de entrega
- ✅ Definir frete grátis por valor
- ✅ Configurar zonas de entrega
- ✅ Testar cálculo de frete

### **3.3 Integração com Melhor Envio**

#### **Hook de Cálculo de Frete**
**Arquivo:** `apps/mobile/hooks/use-shipping-calculation.ts`

**Funcionalidades:**
- Consultar API do Melhor Envio
- Filtrar opções baseadas na configuração do vendedor
- Calcular frete por loja
- Cache de resultados

#### **Serviço de Frete**
**Arquivo:** `apps/mobile/services/shipping-service.ts`

**Funcionalidades:**
- Integração com API Melhor Envio
- Validação de CEP
- Cálculo de dimensões e peso
- Seleção automática de melhor opção

---

## 4. 💰 **INTEGRAÇÃO MERCADO PAGO - SPLIT SHARE**

### **4.1 Configuração de Split Share**

#### **Tabela: mercado_pago_configs**
```sql
CREATE TABLE mercado_pago_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
  mp_seller_id VARCHAR(100) NOT NULL, -- ID do vendedor no MP
  access_token_encrypted TEXT NOT NULL, -- Token criptografado
  public_key VARCHAR(100) NOT NULL,
  webhook_url VARCHAR(500),
  is_sandbox BOOLEAN DEFAULT true,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **4.2 Serviço de Pagamento**
**Arquivo:** `apps/mobile/services/payment-service.ts`

**Funcionalidades:**
- Criar preferência de pagamento com split
- Processar webhook de confirmação
- Calcular comissões automaticamente
- Gerenciar repasses para vendedores

### **4.3 Hook de Pagamento**
**Arquivo:** `apps/mobile/hooks/use-payment.ts`

**Funcionalidades:**
- Processar pagamento multi-loja
- Gerenciar split share
- Atualizar status de pagamento
- Tratar erros de pagamento

---

## 5. 📱 **INTERFACES DE USUÁRIO**

### **5.1 Configurações do Vendedor**

#### **Tela Principal de Configurações**
**Arquivo:** `apps/mobile/app/seller-dashboard/settings/index.tsx` (expandir existente)

**Novas seções:**
- 💳 **Dados Bancários**
- 🚚 **Configuração de Fretes**
- 💰 **Configuração de Pagamentos**
- 📊 **Relatórios Financeiros**

#### **Tela de Dados Bancários**
**Arquivo:** `apps/mobile/app/seller-dashboard/settings/bank-accounts.tsx`

**Componentes:**
- Lista de contas cadastradas
- Formulário de nova conta
- Validação de dados bancários
- Configuração de conta principal

#### **Tela de Configuração de Fretes**
**Arquivo:** `apps/mobile/app/seller-dashboard/settings/shipping.tsx`

**Componentes:**
- Seleção de transportadoras
- Configuração de serviços
- Definição de frete grátis
- Teste de cálculo de frete

### **5.2 Checkout Multi-Loja**

#### **Tela de Checkout Atualizada**
**Arquivo:** `apps/mobile/app/checkout.tsx` (modificar existente)

**Melhorias:**
- Agrupamento por loja
- Cálculo de frete individual
- Resumo consolidado
- Processamento de pagamentos

#### **Componente de Resumo por Loja**
**Arquivo:** `apps/mobile/components/StoreCheckoutSummary.tsx`

**Funcionalidades:**
- Exibir itens por loja
- Mostrar frete individual
- Calcular total da loja
- Exibir prazo de entrega

---

## 6. 🔧 **IMPLEMENTAÇÃO TÉCNICA**

### **6.1 Estrutura de Arquivos**

```
apps/mobile/
├── app/
│   └── seller-dashboard/
│       └── settings/
│           ├── bank-accounts.tsx          # Nova
│           ├── shipping.tsx               # Nova
│           └── payments.tsx               # Nova
├── components/
│   ├── StoreCheckoutSummary.tsx           # Nova
│   ├── BankAccountForm.tsx                # Nova
│   └── ShippingConfigForm.tsx             # Nova
├── hooks/
│   ├── use-seller-bank-accounts.ts        # Nova
│   ├── use-shipping-calculation.ts        # Nova
│   ├── use-payment.ts                     # Nova
│   └── use-multi-store-checkout.ts        # Nova
└── services/
    ├── payment-service.ts                 # Nova
    ├── shipping-service.ts                # Nova
    └── bank-validation-service.ts         # Nova
```

### **6.2 Migrações do Banco**

#### **Migration 1: Dados Bancários**
```sql
-- 20250105000001_create_seller_bank_accounts.sql
CREATE TABLE seller_bank_accounts (
  -- Estrutura definida acima
);
```

#### **Migration 2: Configurações de Pagamento**
```sql
-- 20250105000002_create_payment_configs.sql
CREATE TABLE seller_payment_configs (
  -- Estrutura definida acima
);
```

#### **Migration 3: Configurações de Frete**
```sql
-- 20250105000003_create_shipping_configs.sql
CREATE TABLE seller_shipping_configs (
  -- Estrutura definida acima
);
```

#### **Migration 4: Integração Mercado Pago**
```sql
-- 20250105000004_create_mercado_pago_configs.sql
CREATE TABLE mercado_pago_configs (
  -- Estrutura definida acima
);
```

---

## 7. 🚀 **CRONOGRAMA DE IMPLEMENTAÇÃO**

### **Fase 1: Estrutura Base (1 semana)**
- [ ] Criar migrações do banco
- [ ] Implementar hooks básicos
- [ ] Criar interfaces de configuração

### **Fase 2: Integração Mercado Pago (2 semanas)**
- [ ] Implementar split share
- [ ] Configurar webhooks
- [ ] Testar pagamentos

### **Fase 3: Sistema de Fretes (2 semanas)**
- [ ] Integrar Melhor Envio
- [ ] Implementar filtros do vendedor
- [ ] Testar cálculos de frete

### **Fase 4: Checkout Multi-Loja (1 semana)**
- [ ] Atualizar interface de checkout
- [ ] Implementar agrupamento por loja
- [ ] Testar fluxo completo

### **Fase 5: Testes e Ajustes (1 semana)**
- [ ] Testes de integração
- [ ] Ajustes de UX
- [ ] Documentação

---

## 8. 📊 **MÉTRICAS DE SUCESSO**

### **Funcionais**
- ✅ Checkout multi-loja funcionando
- ✅ Split share do Mercado Pago ativo
- ✅ Fretes calculados dinamicamente
- ✅ Configurações do vendedor salvas

### **Performance**
- ⚡ Cálculo de frete < 3 segundos
- ⚡ Processamento de pagamento < 5 segundos
- ⚡ Interface responsiva

### **UX**
- 🎯 Configuração intuitiva
- 🎯 Checkout claro e organizado
- 🎯 Feedback visual adequado

---

## 9. 🔒 **CONSIDERAÇÕES DE SEGURANÇA**

### **Dados Bancários**
- 🔐 Criptografia de dados sensíveis
- 🔐 Validação de CPF/CNPJ
- 🔐 Verificação de conta bancária

### **Pagamentos**
- 🔐 Tokens seguros do Mercado Pago
- 🔐 Validação de webhooks
- 🔐 Logs de transações

### **Fretes**
- 🔐 Validação de CEP
- 🔐 Cache seguro de dados
- 🔐 Rate limiting na API

---

## 10. 📝 **PRÓXIMOS PASSOS**

1. **Aprovar arquitetura** proposta
2. **Criar migrações** do banco de dados
3. **Implementar hooks** básicos
4. **Desenvolver interfaces** de configuração
5. **Integrar APIs** externas
6. **Testar fluxo** completo
7. **Deploy** em produção

---

**📅 Data de Criação:** 05/01/2025  
**👤 Autor:** Sistema Modify  
**🔄 Versão:** 1.0  
**📋 Status:** Aguardando Aprovação
