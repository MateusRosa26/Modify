# 🚀 ORDEM DE IMPLEMENTAÇÃO - SISTEMA DE QUALIDADE

## 📋 **VISÃO GERAL**

Este documento define a ordem de implementação do Sistema de Qualidade, incluindo a estrutura completa do banco de dados e o plano de execução.

---

## 🗄️ **ESTRUTURA COMPLETA DO BANCO DE DADOS**

### **1. TABELAS PRINCIPAIS**

#### **A. Níveis de Qualidade**
```sql
CREATE TABLE quality_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  display_name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  color VARCHAR(7) NOT NULL, -- Hex color
  background_color VARCHAR(7) NOT NULL, -- Hex background
  sort_order INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### **B. Matriz de Tecidos**
```sql
CREATE TABLE fabric_matrix (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(150) NOT NULL,
  description TEXT,
  quality_level_id UUID NOT NULL REFERENCES quality_levels(id),
  fabric_type VARCHAR(50) NOT NULL, -- 'natural', 'synthetic', 'blend'
  has_grammage BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### **C. Regras de Qualidade**
```sql
-- Acabamentos
CREATE TABLE quality_finishing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  points DECIMAL(3,1) NOT NULL,
  category VARCHAR(50) NOT NULL,
  is_specific_to_category BOOLEAN DEFAULT false,
  specific_category VARCHAR(50),
  icon VARCHAR(50),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Performance
CREATE TABLE quality_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  points DECIMAL(3,1) NOT NULL,
  category VARCHAR(50) NOT NULL,
  icon VARCHAR(50),
  excludes VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Confecção
CREATE TABLE quality_construction (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  points DECIMAL(3,1) NOT NULL,
  category VARCHAR(50) NOT NULL,
  icon VARCHAR(50),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Gramatura
CREATE TABLE quality_grammage_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clothing_type VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(150) NOT NULL,
  min_weight DECIMAL(8,2) NOT NULL,
  weight_unit VARCHAR(10) NOT NULL,
  points DECIMAL(3,1) NOT NULL,
  is_applicable BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### **D. Shortlists por Categoria**
```sql
-- Shortlist de Tecidos
CREATE TABLE category_fabric_shortlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  fabric_id UUID NOT NULL REFERENCES fabric_matrix(id) ON DELETE CASCADE,
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, fabric_id)
);

-- Shortlist de Acabamentos
CREATE TABLE category_finishing_shortlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  finishing_id UUID NOT NULL REFERENCES quality_finishing(id) ON DELETE CASCADE,
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, finishing_id)
);

-- Shortlist de Performance
CREATE TABLE category_performance_shortlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  performance_id UUID NOT NULL REFERENCES quality_performance(id) ON DELETE CASCADE,
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, performance_id)
);

-- Shortlist de Confecção
CREATE TABLE category_construction_shortlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  construction_id UUID NOT NULL REFERENCES quality_construction(id) ON DELETE CASCADE,
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, construction_id)
);
```

#### **E. Qualidade do Produto**
```sql
-- Tabela principal de qualidade
CREATE TABLE product_quality (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quality_level_id UUID NOT NULL REFERENCES quality_levels(id),
  fabric_id UUID REFERENCES fabric_matrix(id),
  grammage DECIMAL(8,2),
  finishing_points DECIMAL(3,1) DEFAULT 0,
  performance_points DECIMAL(3,1) DEFAULT 0,
  construction_points DECIMAL(3,1) DEFAULT 0,
  grammage_points DECIMAL(3,1) DEFAULT 0,
  total_points DECIMAL(3,1) GENERATED ALWAYS AS (finishing_points + performance_points + construction_points + grammage_points) STORED,
  justification TEXT,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id)
);

-- Tabelas de relacionamento
CREATE TABLE product_quality_finishing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_quality_id UUID NOT NULL REFERENCES product_quality(id) ON DELETE CASCADE,
  finishing_id UUID NOT NULL REFERENCES quality_finishing(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_quality_id, finishing_id)
);

CREATE TABLE product_quality_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_quality_id UUID NOT NULL REFERENCES product_quality(id) ON DELETE CASCADE,
  performance_id UUID NOT NULL REFERENCES quality_performance(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_quality_id, performance_id)
);

CREATE TABLE product_quality_construction (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_quality_id UUID NOT NULL REFERENCES product_quality(id) ON DELETE CASCADE,
  construction_id UUID NOT NULL REFERENCES quality_construction(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_quality_id, construction_id)
);
```

---

## 🚀 **ORDEM DE IMPLEMENTAÇÃO**

### **FASE 1: ESTRUTURA BASE (Semana 1-2)**

#### **1.1 Banco de Dados**
- [ ] **Criar todas as tabelas** do sistema de qualidade
- [ ] **Implementar índices** para performance
- [ ] **Configurar constraints** e foreign keys
- [ ] **Testar estrutura** com dados de exemplo

#### **1.2 Seed Data Básico**
- [ ] **Inserir níveis de qualidade** (5 níveis)
- [ ] **Inserir matriz de tecidos** (22 tecidos)
- [ ] **Inserir regras de acabamento** (9 itens)
- [ ] **Inserir regras de performance** (8 itens)
- [ ] **Inserir regras de confecção** (5 itens)
- [ ] **Inserir regras de gramatura** (6 tipos)

#### **1.3 APIs Básicas**
- [ ] **GET /api/quality-levels** - Listar níveis
- [ ] **GET /api/fabric-matrix** - Listar tecidos
- [ ] **GET /api/quality-finishing** - Listar acabamentos
- [ ] **GET /api/quality-performance** - Listar performance
- [ ] **GET /api/quality-construction** - Listar confecção

### **FASE 2: SHORTLISTS E VALIDAÇÕES (Semana 3-4)**

#### **2.1 Shortlists por Categoria**
- [ ] **Inserir shortlist de tecidos** por categoria
- [ ] **Inserir shortlist de acabamentos** por categoria
- [ ] **Inserir shortlist de performance** por categoria
- [ ] **Inserir shortlist de confecção** por categoria

#### **2.2 APIs de Shortlist**
- [ ] **GET /api/quality-shortlists/{category}** - Shortlists por categoria
- [ ] **GET /api/quality-shortlists/{category}/fabrics** - Tecidos da categoria
- [ ] **GET /api/quality-shortlists/{category}/finishing** - Acabamentos da categoria
- [ ] **GET /api/quality-shortlists/{category}/performance** - Performance da categoria
- [ ] **GET /api/quality-shortlists/{category}/construction** - Confecção da categoria

#### **2.3 Sistema de Validação**
- [ ] **Implementar regras de exclusão** (Impermeável vs Resistente à Água)
- [ ] **Implementar campos contextuais** (Lavagem com Efeito só para Jeans)
- [ ] **Implementar limites de pontuação** por seção
- [ ] **Implementar validação de gramatura** por tipo de roupa

### **FASE 3: CÁLCULO DE QUALIDADE (Semana 5-6)**

#### **3.1 Engine de Cálculo**
- [ ] **Implementar cálculo base** (nível do tecido)
- [ ] **Implementar soma de pontos** (acabamento + performance + confecção + gramatura)
- [ ] **Implementar regras de ascensão** (1 nível, 2 níveis, luxo especial)
- [ ] **Implementar validações** de limites e exclusões

#### **3.2 APIs de Produto**
- [ ] **POST /api/products/{id}/quality** - Definir qualidade
- [ ] **GET /api/products/{id}/quality** - Obter qualidade
- [ ] **PUT /api/products/{id}/quality** - Atualizar qualidade
- [ ] **DELETE /api/products/{id}/quality** - Remover qualidade
- [ ] **POST /api/products/{id}/quality/calculate** - Calcular qualidade automaticamente

#### **3.3 Hooks de Cálculo**
- [ ] **useQualityCalculation** - Cálculo automático
- [ ] **useQualityValidation** - Validações do sistema
- [ ] **useQualityBreakdown** - Breakdown da pontuação
- [ ] **useQualityExplanation** - Explicação da qualidade

### **FASE 4: FRONTEND - CADASTRO (Semana 7-8)**

#### **4.1 Componentes de Cadastro**
- [ ] **QualitySystemSelector** - Container principal
- [ ] **FabricSelector** - Seletor de tecido com shortlist
- [ ] **FinishingSelector** - Seletor de acabamentos
- [ ] **PerformanceSelector** - Seletor de performance
- [ ] **ConstructionSelector** - Seletor de confecção
- [ ] **GrammageInput** - Input de gramatura contextual

#### **4.2 Integração com Cadastro**
- [ ] **Integrar com formulário** de cadastro de produto
- [ ] **Implementar campos contextuais** (aparecem baseado na categoria)
- [ ] **Implementar shortlists** com botão "Ver mais"
- [ ] **Implementar validações** em tempo real
- [ ] **Implementar cálculo automático** de qualidade

#### **4.3 Hooks de Frontend**
- [ ] **useProductQuality** - Gerenciar qualidade do produto
- [ ] **useQualityShortlists** - Shortlists contextuais
- [ ] **useQualityLevels** - Listar níveis disponíveis
- [ ] **useFabricMatrix** - Listar tecidos disponíveis

### **FASE 5: FRONTEND - EXIBIÇÃO (Semana 9-10)**

#### **5.1 Componentes de Exibição**
- [ ] **QualityBadge** - Selo visual de qualidade
- [ ] **QualityTooltip** - Tooltip com informações
- [ ] **QualityIndicator** - Indicador no card do produto
- [ ] **QualityDetailsModal** - Seção detalhada no modal
- [ ] **QualityBreakdown** - Breakdown da pontuação
- [ ] **QualityExplanation** - Explicação da ascensão

#### **5.2 Integração com Produtos**
- [ ] **Selo no card do produto** (listagem)
- [ ] **Selo no modal do produto** (detalhado)
- [ ] **Seção de qualidade** no modal com breakdown completo
- [ ] **Tooltip informativo** com detalhes da qualidade
- [ ] **Responsividade** para mobile e desktop

#### **5.3 Design dos Selos**
- [ ] **Implementar cores** por nível de qualidade
- [ ] **Implementar ícones** e estilos
- [ ] **Implementar animações** e transições
- [ ] **Implementar acessibilidade** (contraste, texto alternativo)

### **FASE 6: TESTES E REFINAMENTO (Semana 11-12)**

#### **6.1 Testes de Integração**
- [ ] **Testar fluxo completo** de cadastro
- [ ] **Testar cálculos** com diferentes combinações
- [ ] **Testar validações** e regras de exclusão
- [ ] **Testar responsividade** em diferentes dispositivos

#### **6.2 Testes de Performance**
- [ ] **Otimizar queries** do banco de dados
- [ ] **Implementar cache** para shortlists
- [ ] **Otimizar carregamento** de componentes
- [ ] **Testar com grande volume** de produtos

#### **6.3 Refinamento de UX**
- [ ] **Ajustar interface** baseado em feedback
- [ ] **Otimizar fluxo** de cadastro
- [ ] **Melhorar explicações** de qualidade
- [ ] **Implementar ajuda contextual**

---

## 📊 **ESTRUTURA DE DADOS - RESUMO**

### **Tabelas Principais:**
1. **quality_levels** - 5 níveis de qualidade
2. **fabric_matrix** - 22 tecidos principais
3. **quality_finishing** - 9 acabamentos
4. **quality_performance** - 8 performance
5. **quality_construction** - 5 confecção
6. **quality_grammage_rules** - 6 regras de gramatura

### **Shortlists:**
7. **category_fabric_shortlist** - Tecidos por categoria
8. **category_finishing_shortlist** - Acabamentos por categoria
9. **category_performance_shortlist** - Performance por categoria
10. **category_construction_shortlist** - Confecção por categoria

### **Produto:**
11. **product_quality** - Qualidade do produto
12. **product_quality_finishing** - Acabamentos do produto
13. **product_quality_performance** - Performance do produto
14. **product_quality_construction** - Confecção do produto

### **Total: 14 tabelas**

---

## 🎯 **CRONOGRAMA RESUMIDO**

| Fase | Duração | Foco Principal |
|------|---------|----------------|
| **Fase 1** | 2 semanas | Estrutura base do banco |
| **Fase 2** | 2 semanas | Shortlists e validações |
| **Fase 3** | 2 semanas | Engine de cálculo |
| **Fase 4** | 2 semanas | Frontend - Cadastro |
| **Fase 5** | 2 semanas | Frontend - Exibição |
| **Fase 6** | 2 semanas | Testes e refinamento |

**Total: 12 semanas (3 meses)**

---

## ✅ **CHECKLIST DE IMPLEMENTAÇÃO**

### **Banco de Dados:**
- [ ] 14 tabelas criadas
- [ ] Seed data inserido
- [ ] Índices otimizados
- [ ] Constraints configurados

### **Backend:**
- [ ] 8 APIs implementadas
- [ ] Engine de cálculo funcionando
- [ ] Validações implementadas
- [ ] Testes unitários

### **Frontend:**
- [ ] 11 componentes criados
- [ ] 4 hooks implementados
- [ ] Integração com cadastro
- [ ] Selos visuais funcionando
- [ ] Modal detalhado

### **Testes:**
- [ ] Testes de integração
- [ ] Testes de performance
- [ ] Testes de responsividade
- [ ] Validação de UX

---

*Documento de implementação do Sistema de Qualidade - Estrutura completa e ordem de execução*