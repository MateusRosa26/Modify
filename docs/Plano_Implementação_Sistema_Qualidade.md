# 🏷️ PLANO DE IMPLEMENTAÇÃO - SISTEMA DE QUALIDADE

## 📋 **VISÃO GERAL**

O Sistema de Qualidade é uma funcionalidade opcional que permite aos vendedores classificar seus produtos com base em critérios de qualidade, gerando selos visuais que aparecem no modal do produto, similar ao sistema de exclusividade.

### **Características Principais:**
- ✅ **Opcional**: Vendedor pode escolher usar ou não
- ✅ **Visual**: Selo no modal do produto
- ✅ **Independente**: Não influencia lógica de estoque
- ✅ **Flexível**: Gramatura apenas para tecidos específicos

---

## 🎯 **COMPONENTES DO SISTEMA**

### **1. QUALIDADE (NÍVEIS DEFINIDOS)**

| Nível | Descrição | Características |
|-------|-----------|-----------------|
| **Básico** | Fibras sintéticas ou básicas focados em preço e praticidade | Secam rápido, amassam pouco |
| **Qualidade** | Fibras naturais e misturas comuns do dia a dia | Bom custo-benefício |
| **Premium** | Melhor toque e caimento, materiais superiores | Maior estabilidade/durabilidade |
| **Alta Qualidade** | Fibras nobres e construção mais refinada | Acabamento e ajuste mais cuidados |
| **Luxo** | Materiais raros e/ou alfaiataria de alto padrão | Exclusividade e acabamento excepcional |

#### **Critérios de Classificação:**
- 🎯 **Tecido** (tipo de fibra)
- 🎯 **Acabamento** (qualidade da confecção)
- 🎯 **Confeção** (técnicas utilizadas)
- 🎯 **Performance** (durabilidade, toque, caimento)
- 🎯 **Gramatura** (apenas para tecidos específicos - exceção, não regra)

---

### **2. MATRIZ DE TECIDOS**

| Categoria de Estilo | Tecido Primário | Descrição |
|---------------------|-----------------|-----------|
| **Básico** | Poliéster | Resistente, não amassa e seca rápido. Menos respirável. Ótimo para peças do dia a dia. |
| **Básico** | Couro sintético | Visual de couro por menor preço. Fácil de limpar, esquenta mais e respira menos que o couro natural. |
| **Básico** | Acrílico | "Lã" sintética: esquenta, é leve e barato. Pode formar bolinhas com o tempo. |
| **Básico** | Polipropileno | Superleve e seca muito rápido. Usado em segunda pele e peças térmicas. |
| **Básico** | Algodão comum | Confortável e respirável. Versátil para o uso diário. Pode amassar e encolher um pouco. |
| **Qualidade** | Acetato | Toque macio e caimento bonito, com brilho discreto. Bom para peças mais arrumadas. |
| **Qualidade** | Algodão penteado | Algodão mais macio e uniforme que o comum. Conforto melhor e menos bolinhas. |
| **Qualidade** | Viscose | Leve, fresca e com caimento fluido. Ideal para clima quente. |
| **Qualidade** | Poliamida | Leve, resistente e de secagem rápida. Comum em moda esportiva e lingerie. |
| **Qualidade** | Lã comum | Esquenta bem e é clássica no frio. Pode pinicar em peles sensíveis. |
| **Premium** | Cânhamo | Natural, resistente e respirável. Visual rústico; dura muito. |
| **Premium** | Lyocell | Toque macio e caimento elegante. Respira bem e é confortável. |
| **Premium** | Modal | Muito macio, leve e fresco. Conforto premium para o dia a dia. |
| **Premium** | Poliamida 6.6 | Versão mais "nobre" do nylon: toque melhor e ótima durabilidade. |
| **Alta Qualidade** | Algodão Pima | Algodão de fibra longa: muito macio e mais durável que o comum. |
| **Alta Qualidade** | Algodão Egípcio | Algodão fino de fibras longas: maciez e brilho naturais. |
| **Alta Qualidade** | Lã merino | Lã mais macia que a comum. Não pinica, regula bem a temperatura e o suor. |
| **Alta Qualidade** | Linho | Fresco, respirável e elegante. Amassa como parte do charme. |
| **Alta Qualidade** | Couro legítimo | Durável, respira e cria pátina com o uso. Visual premium clássico. |
| **Luxo** | Cashmere | Supermacio e muito quente com pouco peso. Sensação de luxo. |
| **Luxo** | Vicuña | Fibra raríssima e finíssima. Maciez e leveza excepcionais. |
| **Luxo** | Seda | Brilho natural, toque suave e caimento nobre. Conforto térmico. |

#### **Regras da Matriz:**
- 🎯 **Fator Principal**: Tecido é o primeiro e maior fator de qualidade
- 🎯 **Classificação Automática**: Peça majoritariamente composta de um tecido vai para a categoria desse tecido
- 🎯 **Upgrade Possível**: Pode subir de categoria se cumprir pré-requisitos
- 🎯 **Peso do Tecido**: Maior influência na classificação final

---

### **3. REGRAS**

#### **A. ACABAMENTO (Limite: 2 pontos)**

| Item | Pontuação | Descrição | Observações |
|------|-----------|-----------|-------------|
| **Mercerizado** | 1.0 | Tratamento no algodão que confere leve brilho e melhora a fixação da cor | - |
| **Sanforizado** | 1.0 | Reduz o encolhimento do tecido após a lavagem | - |
| **Escovado / Peletizado** | 1.0 | Proporciona um toque aveludado e macio (similar a moletons e flanelas), aumentando o conforto | - |
| **Anti-bolinhas** | 1.0 | Minimiza a formação de bolinhas no tecido | - |
| **Lavagem com Efeito** | 1.0 | Processos elaborados (stone, acid, enzyme, destroyer) que diferenciam a peça | **OBS**: Só deve aparecer para **calça Jeans** |
| **Construção Premium** | 1.0 | Tecidos de alta complexidade, transparência ou tridimensionalidade, que exigem técnicas de fabricação mais caras e elaboradas | - |
| **Tingimento na peça** | 0.5 | A peça é tingida pronta, resultando em cores mais vivas/estonaise um toque macio | - |
| **Tratamento anti-amassado** | 0.5 | Reduz a necessidade de passar e ajuda a manter a aparência arrumada do tecido | - |
| **Construção Especial** | 0.5 | Tecidos com estrutura trabalhada que adicionam textura ou relevo simples ao tecido | - |

#### **B. PERFORMANCE (Limite: 2 pontos)**

| Item | Pontuação | Descrição | Observações |
|------|-----------|-----------|-------------|
| **Impermeável** | 1.0 | Proteção forte contra chuva intensa e prolongada | **OBS**: Se marcado, ignora "Resistente à Água" |
| **Corta-vento** | 1.0 | Atua como uma barreira contra o vento, sendo particularmente útil em jaquetas corta-vento | - |
| **Resistente à Água** | 0.5 | Repele respingos e garoa leve, mas não oferece proteção contra chuva forte | **OBS**: Se marcado, ignora "Impermeável" |
| **Proteção UV** | 0.5 | Ajuda a bloquear os raios solares (UVA/UVB) | - |
| **Antiodor** | 0.5 | Tratamento que reduz odores causados por bactérias | - |
| **Secagem Rápida** | 0.5 | O tecido seca mais rapidamente após o uso ou lavagem | - |
| **Respirável** | 0.0 | Permite a saída do vapor corporal, reduzindo o abafamento | - |
| **Elástico** | 0.0 | Proporciona maior conforto e mobilidade | - |

#### **C. CONFECÇÃO (Limite: 3 pontos)**

| Item | Pontuação | Descrição | Observações |
|------|-----------|-----------|-------------|
| **Costura Reforçada** | 1.0 | Pespontos duplos e reforços nos pontos de tensão | - |
| **Acabamento Interno Limpo** | 1.0 | Interior sem fiapos, costuras embutidas ou com viés | - |
| **Forro** | 1.0 | Segunda camada interna que melhora conforto e caimento | - |
| **Entretela** | 1.0 | Estrutura que mantém colarinho, lapela ou cós firmes | - |
| **Aviamentos Premium** | 1.0 | Zíperes e botões de alta qualidade (YKK, madrepérola, corozo) | - |

#### **D. GRAMATURA (Limite: 1 ponto)**

| Tipo de Roupa | Peso | Pontuação | Observações |
|---------------|------|-----------|-------------|
| **Camiseta** | >160 GSM | 1.0 | - |
| **Manga Longa** | >160 GSM | 1.0 | - |
| **Casaco Moletom** | ≥300 GSM | 1.0 | - |
| **Calça Moletom** | ≥300 GSM | 1.0 | - |
| **Calça Jeans** | >12 oz | 1.0 | - |
| **Demais Categorias** | Não Impacta | 0.0 | Não aplicável para outras categorias |

#### **E. REGRAS DE PONTUAÇÃO:**
- 🎯 **Limite por Seção**: 
  - Acabamento: 2 pontos
  - Performance: 2 pontos  
  - Confecção: 3 pontos
  - **Gramatura: 1 ponto**
- 🎯 **Total Máximo**: **8 pontos** (2 Acabamento + 2 Performance + 3 Confecção + 1 Gramatura)
- 🎯 **Upgrade de Categoria**: 
  - **Subir 1 Nível**: 4+ pontos totais + 2+ pontos de Confecção/Performance
  - **Subir 2 Níveis**: 6+ pontos totais + 3+ pontos de Confecção
  - **Ascensão Máxima**: Máximo 2 categorias
- 🎯 **Luxo Especial**: 
  - **Premium → Luxo**: Alfaiataria completa (Forro + entretela + aviamentos premium) + 6+ pontos
  - **Alta Qualidade → Luxo**: Promoção normal (4+ pontos)
- 🎯 **Exclusões**: 
  - Impermeável vs Resistente à Água (não somam juntos)
  - Construção Especial vs Tingimento na peça (excludentes)
- 🎯 **Específico**: 
  - Lavagem com Efeito apenas para calça Jeans
  - Acabamento apenas para "Saída de praia" na categoria Praia
- 🎯 **Gramatura**: Apenas para Camiseta, Manga Longa, Moletom (casaco e calça) e Calça Jeans
- 🎯 **Sem Classificação**: Bolsas e Acessórios, Calçados e Moda Pet (v1)



### **4. SHORTLIST**

#### **A. SHORTLIST POR CATEGORIA (UX Helper)**

| Tipo de Roupa | Tecidos Mais Comuns |
|---------------|-------------------|
| **Camisetas e Tops** | Algodão comum, Algodão penteado, Lyocell, Modal, Poliamida, Poliéster, Viscose |
| **Blusas e Camisas** | Algodão penteado, Algodão Pima, Algodão Egípcio, Linho, Lyocell, Poliéster, Viscose, Seda |
| **Casacos e Jaquetas** | Lã comum, Lã merino, Linho, Poliamida, Poliéster, Couro sintético, Couro legítimo, Cashmere |
| **Calças** | Algodão comum, Algodão penteado, Linho, Lyocell, Poliamida, Poliamida 6.6, Poliéster, Viscose |
| **Shorts e Bermudas** | Algodão comum, Algodão penteado, Linho, Lyocell, Poliamida, Poliéster, Viscose |
| **Calçados** | Poliamida, Poliéster, Couro sintético, Couro legítimo, Couro exótico |
| **Vestidos** | Algodão comum, Algodão penteado, Linho, Lyocell, Modal, Poliéster, Viscose, Seda |
| **Saias** | Algodão comum, Algodão penteado, Linho, Lyocell, Poliéster, Viscose, Seda |
| **Macacões** | Algodão comum, Algodão penteado, Linho, Lyocell, Poliéster, Viscose |
| **Praia** | Poliéster, Poliamida, Poliamida 6.6, Couro sintético |
| **Bolsas e Acessórios** | Algodão comum, Couro exótico, Couro legítimo, Couro sintético, Poliamida, Poliéster |
| **Íntima e Homewear** | Algodão penteado, Modal, Poliéster, Poliamida, Poliamida 6.6, Viscose, Seda |
| **Infantil** | Algodão comum, Algodão penteado, Poliéster, Viscose, Couro legítimo |
| **Moda Pet** | Algodão comum, Poliéster, Poliamida, Couro sintético, Couro legítimo |

#### **B. SHORTLIST DE ACABAMENTOS POR CATEGORIA (UX Helper)**

| Tipo de Roupa | Acabamentos Aplicáveis |
|---------------|----------------------|
| **Camisetas e Tops** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Tratamento anti-amassado |
| **Blusas e Camisas** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Tratamento anti-amassado |
| **Casacos e Jaquetas** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Encerado, Lavado com efeito, Tratamento anti-amassado |
| **Calças** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Encerado, Lavado com efeito, Tratamento anti-amassado |
| **Shorts e Bermudas** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Encerado, Lavado com efeito, Tratamento anti-amassado |
| **Calçados** | - (Sem acabamentos aplicáveis) |
| **Vestidos** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Encerado, Lavado com efeito, Tratamento anti-amassado |
| **Saias** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Encerado, Lavado com efeito, Tratamento anti-amassado |
| **Macacões** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Encerado, Lavado com efeito, Tratamento anti-amassado |
| **Praia (Somente Saída Praia)** | Mercerizado, Sanforizado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial |
| **Bolsas e Acessórios** | Construção Especial, Encerado |
| **Íntima e Homewear** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Construção Especial |
| **Infantil** | Mercerizado, Sanforizado, Escovado, Anti-bolinhas, Tingimento na peça, Pré-lavado, Construção Especial, Encerado, Lavado com efeito, Tratamento anti-amassado |
| **Moda Pet** | - (Sem acabamentos aplicáveis) |

#### **C. SHORTLIST DE PERFORMANCE POR CATEGORIA (UX Helper)**

| Tipo de Roupa | Performance Aplicáveis |
|---------------|----------------------|
| **Camisetas e Tops** | Respirável, Proteção UV, Antiodor, Secagem Rápida, Elástico |
| **Blusas e Camisas** | Respirável, Proteção UV, Antiodor, Elástico |
| **Casacos e Jaquetas** | Respirável, Impermeável, Resistente à Água, Proteção UV, Antiodor, Corta-vento, Secagem Rápida, Elástico |
| **Calças** | Respirável, Impermeável, Resistente à Água, Proteção UV, Antiodor, Corta-vento, Secagem Rápida, Elástico |
| **Shorts e Bermudas** | Respirável, Resistente à Água, Proteção UV, Antiodor, Corta-vento, Secagem Rápida, Elástico |
| **Calçados** | Respirável, Impermeável, Resistente à Água, Antiodor, Secagem Rápida |
| **Vestidos** | Respirável, Elástico |
| **Saias** | Respirável, Elástico |
| **Macacões** | Respirável, Elástico |
| **Praia** | Respirável, Proteção UV, Antiodor, Secagem Rápida, Elástico |
| **Bolsas e Acessórios** | Impermeável, Resistente à Água |
| **Íntima e Homewear** | Respirável, Antiodor, Secagem Rápida, Elástico |
| **Infantil** | Respirável, Antiodor, Elástico |
| **Moda Pet** | Respirável, Impermeável, Resistente à Água, Proteção UV, Antiodor, Corta-vento, Secagem Rápida, Elástico |

#### **D. SHORTLIST DE CONFECÇÃO POR CATEGORIA (UX Helper)**

| Tipo de Roupa | Confecção Aplicáveis |
|---------------|----------------------|
| **Camisetas e Tops** | Costura Reforçada |
| **Blusas e Camisas** | Costura Reforçada, Acabamento Interno Limpo, Entretela, Aviamentos Premium |
| **Casacos e Jaquetas** | Costura Reforçada, Acabamento Interno Limpo, Forro, Entretela, Aviamentos Premium |
| **Calças** | Costura Reforçada, Acabamento Interno Limpo, Aviamentos Premium |
| **Shorts e Bermudas** | Costura Reforçada, Acabamento Interno Limpo, Aviamentos Premium |
| **Calçados** | Costura Reforçada, Aviamentos Premium |
| **Vestidos** | Costura Reforçada, Acabamento Interno Limpo, Forro, Entretela, Aviamentos Premium |
| **Saias** | Costura Reforçada, Acabamento Interno Limpo, Forro, Entretela, Aviamentos Premium |
| **Macacões** | Costura Reforçada, Acabamento Interno Limpo, Forro, Entretela, Aviamentos Premium |
| **Praia** | Costura Reforçada, Acabamento Interno Limpo, Aviamentos Premium |
| **Bolsas e Acessórios** | Costura Reforçada, Acabamento Interno Limpo, Aviamentos Premium |
| **Íntima e Homewear** | Costura Reforçada, Acabamento Interno Limpo, Forro, Aviamentos Premium |
| **Infantil** | Costura Reforçada, Acabamento Interno Limpo, Forro, Entretela, Aviamentos Premium |
| **Moda Pet** | Costura Reforçada, Acabamento Interno Limpo, Forro, Aviamentos Premium |

#### **E. REGRAS DAS SHORTLISTS:**
- 🎯 **Auxílio UX**: Serve apenas como sugestão para facilitar o cadastro
- 🎯 **Flexibilidade**: Vendedor pode escolher tecidos/acabamentos/performance/confecção não listados na shortlist
- 🎯 **Lista Completa**: Botão "Ver mais" para acessar todos os itens disponíveis
- 🎯 **Contextual**: Shortlist aparece baseada na categoria do produto
- 🎯 **Exemplo**: Camisetas podem ser feitas de Algodão Pima (não na shortlist), mas vendedor precisa clicar "Ver mais"
- 🎯 **Acabamentos**: Vendedor pode escolher qualquer acabamento do sistema, mesmo que não esteja na shortlist da categoria
- 🎯 **Performance**: Vendedor pode escolher qualquer performance do sistema, mesmo que não esteja na shortlist da categoria
- 🎯 **Confecção**: Vendedor pode escolher qualquer confecção do sistema, mesmo que não esteja na shortlist da categoria

---

## 📋 **REGRAS GERAIS DO SISTEMA**

### **A. AVALIAÇÃO INICIAL**
- 🎯 **Base**: Material principal (Material com mais de 50% na composição final do produto)
- 🎯 **Caso 50/50**: Usar o material superior como base do nível de qualidade (Dar o benefício ao vendedor)

### **B. ASCENSÃO DE CATEGORIA**
- 🎯 **Subir 1 Nível**: 4 Pontos ou mais totais e pelo menos 2 pontos vindo de Confecção e/ou Performance
- 🎯 **Subir 2 Níveis**: Somente com pontuação de 6 pontos ou mais, com 3 pontos vindos de Confecção
- 🎯 **Ascensão Máxima**: Os tecidos só podem subir até no máximo 2 categorias
- 🎯 **Luxo Especial**: Quando houver alfaiataria completa (Forro + entretela + aviamentos premium) e 6+ pontos totais um material Premium pode ascender a Luxo
- 🎯 **Luxo Normal**: Alta Qualidade são os únicos tecidos que podem virar "Luxo" com a promoção normal (4 Pontos ou mais)

### **C. REGRAS ESPECÍFICAS**
- 🎯 **Demoção**: A Tag nunca desce por falta de informações, os campos só são somados para dar chance do produto ter uma ascensão
- 🎯 **Acabamento (Jeans)**: Tag Lavado com efeito só aparece quando a peça for Jeans
- 🎯 **Acabamento (Praia)**: As regras de acabamento só se aplicam a "Saída de praia" na categoria Praia. Para os demais, ocultar
- 🎯 **Acabamento (Construção Especial)**: Construção especial e tingimento na peça são excludentes na pontuação pois não combinam juntos
- 🎯 **Performance**: Limite de 2 pontos por categoria. Impermeável e Resistente à água não acumulam pontos juntos. Elástico é somente informativo (0 pt)
- 🎯 **Confecção**: Limite de 3 pontos por categoria, com todos os itens tendo o mesmo peso (1 Ponto)
- 🎯 **Peso**: Somente os seguintes itens podem ter ascensão pelo peso: Camiseta, Manga Longa, Moletom (casaco e calça) e Calça Jeans. Demais itens não tem melhora de qualidade com o peso

### **D. LIMITAÇÕES**
- 🎯 **Sem Classificação v1**: Bolsas e Acessórios, Calçados e Moda Pet
- 🎯 **Sem Classificação**: Itens sem classificação ainda poderão preencher informações sobre o acabamento e a performance da peça
- 🎯 **Gramatura Limitada**: Apenas para Camiseta, Manga Longa, Moletom (casaco e calça) e Calça Jeans

### **E. UI/EXPERIÊNCIA**
- 🎯 **Contextual**: Campos aparecem contextualmente (ex: "Lavado com efeito" só em Jeans; "Peso (oz)" só em Calças Jeans)
- 🎯 **Shortlist**: Introduzir os Tecidos a partir de uma Shortlist por categoria e dar a opção de expandir para ver a lista completa
- 🎯 **Facilitação**: Consultar Shortlist onde aparecem campos mais comuns de tecido para preenchimento em cada categoria, a fim de facilitar o cadastro de produtos
- 🎯 **Indicação**: Indicar o máximo de pontos por melhoria da peça em cada categoria (Acabamento, performance, confecção e peso)
- 🎯 **Auto-desmarcar**: Aprimorar interface para auto-desmarcar resistente à água se marcar impermeável, assim evitando erros

---

## 🗄️ **ESTRUTURA DO BANCO DE DADOS**

### **Tabelas Principais:**

#### **1. `quality_levels` (Níveis de Qualidade)**
- **Propósito:** 5 níveis de qualidade (Básico, Qualidade, Premium, Alta Qualidade, Luxo)
- **Campos:** id, name, display_name, description, is_active
- **NOTA:** Cores e estilos são responsabilidade do frontend, não do banco

#### **2. `fabric_matrix` (Matriz de Tecidos)**
- **Propósito:** Tecidos ligados aos níveis de qualidade
- **Campos:** id, name, display_name, description, quality_level_id, fabric_type, has_grammage, is_active

#### **3. `quality_finishing` (Acabamentos)**
- **Propósito:** Acabamentos com pontuação
- **Campos:** id, name, display_name, description, points, category, is_specific_to_category, specific_category, icon, is_active

#### **4. `quality_performance` (Performance)**
- **Propósito:** Performance com pontuação
- **Campos:** id, name, display_name, description, points, category, icon, excludes, is_active

#### **5. `quality_construction` (Confecção)**
- **Propósito:** Confecção com pontuação
- **Campos:** id, name, display_name, description, points, category, icon, is_active

#### **6. `quality_grammage_rules` (Gramatura)**
- **Propósito:** Regras de gramatura por subcategoria
- **Campos:** id, clothing_type, display_name, min_weight, weight_unit, points, is_applicable

#### **7. `quality_rules` (Regras do Sistema)**
- **Propósito:** Regras de funcionamento do sistema
- **Campos:** id, rule_name, rule_type, rule_value, rule_description, is_active

#### **8. `category_fabric_shortlist` (Shortlist de Tecidos)**
- **Propósito:** Shortlist específica de tecidos por categoria
- **Campos:** id, category_id, fabric_id, priority, is_active

#### **9. `category_finishing_shortlist` (Shortlist de Acabamentos)**
- **Propósito:** Shortlist específica de acabamentos por categoria
- **Campos:** id, category_id, finishing_id, priority, is_active

#### **10. `category_performance_shortlist` (Shortlist de Performance)**
- **Propósito:** Shortlist específica de performance por categoria
- **Campos:** id, category_id, performance_id, priority, is_active

#### **11. `category_construction_shortlist` (Shortlist de Confecção)**
- **Propósito:** Shortlist específica de confecção por categoria
- **Campos:** id, category_id, construction_id, priority, is_active

#### **12. `product_quality` (Consolidação)**
- **Propósito:** Qualidade final do produto
- **Campos:** id, product_id, quality_level_id, fabric_id, finishing_points, performance_points, construction_points, grammage_points, total_points, is_verified

#### **13. `product_quality_finishing` (Relacionamento)**
- **Propósito:** Acabamentos selecionados do produto
- **Campos:** id, product_quality_id, finishing_id

#### **14. `product_quality_performance` (Relacionamento)**
- **Propósito:** Performance selecionada do produto
- **Campos:** id, product_quality_id, performance_id

#### **15. `product_quality_construction` (Relacionamento)**
- **Propósito:** Confecção selecionada do produto
- **Campos:** id, product_quality_id, construction_id

**TOTAL: 15 tabelas** (5 principais + 4 shortlists + 3 relacionamentos + 3 tabelas de regras)

**⚠️ DEPENDÊNCIA:** Este sistema depende da tabela `product_categories` existente no sistema. Se não existir, deve ser criada com as categorias: camisetas_tops, blusas_camisas, casacos_jaquetas, calcas, shorts_bermudas, calcados, vestidos, saias, macacoes, praia, bolsas_acessorios, intima_homewear, infantil, moda_pet.

---

## 🎨 **INTEGRAÇÃO FRONTEND**

### **1. CADASTRO DE PRODUTO - SISTEMA DE QUALIDADE**

#### **A. Fluxo de Cadastro:**
- 🎯 **Opcional**: Vendedor pode escolher usar o sistema de qualidade
- 🎯 **Tecido Principal**: Seleção obrigatória (base da classificação)
- 🎯 **Acabamentos**: Seleção múltipla (máx 2 pontos)
- 🎯 **Performance**: Seleção múltipla (máx 2 pontos)
- 🎯 **Confecção**: Seleção múltipla (máx 3 pontos)
- 🎯 **Gramatura**: Campo específico por tipo de roupa (máx 1 ponto)

#### **B. Interface de Cadastro:**
```
┌─ SISTEMA DE QUALIDADE (OPCIONAL) ─┐
│                                  │
│ 🧵 Tecido Principal: [Dropdown]   │
│    • Shortlist por categoria     │
│    • Botão "Ver mais"            │
│                                  │
│ 🎨 Acabamentos: [Checkboxes]     │
│    • Campos contextuais          │
│    • Máx 2 pontos                │
│                                  │
│ ⚡ Performance: [Checkboxes]     │
│    • Campos contextuais          │
│    • Máx 2 pontos                │
│                                  │
│ 🔧 Confecção: [Checkboxes]       │
│    • Campos contextuais          │
│    • Máx 3 pontos                │
│                                  │
│ ⚖️ Gramatura: [Input]            │
│    • Apenas tipos específicos     │
│    • Máx 1 ponto                 │
│                                  │
│ 📝 Justificativa: [TextArea]     │
│    • Opcional                    │
└──────────────────────────────────┘
```

#### **C. Cálculo Automático:**
- 🎯 **Backend**: Lógica de pontuação e ascensão
- 🎯 **Frontend**: Apenas exibe informações do produto
- 🎯 **API**: Retorna qualidade calculada
- 🎯 **Resultado**: Nível final enviado pelo backend

### **2. SELO DE QUALIDADE - EXIBIÇÃO**

#### **A. Localização do Selo:**
- 🎯 **Card do Produto**: Selo visível na listagem
- 🎯 **Modal do Produto**: Selo destacado + informações detalhadas
- 🎯 **Página do Produto**: Selo com tooltip informativo



#### **C. Comportamento do Selo:**
- 🎯 **Automático**: Aparece apenas se qualidade for definida
- 🎯 **Contextual**: Cores e estilos por nível
- 🎯 **Informativo**: Tooltip com detalhes da qualidade
- 🎯 **Responsivo**: Adapta-se ao tamanho do card
- 🎯 **Card Limpo**: Apenas nome da qualidade, sem poluição visual

#### **D. MODAL DO PRODUTO - INFORMAÇÕES DETALHADAS:**

##### **A. Seção de Qualidade no Modal:**
```
┌─ QUALIDADE DO PRODUTO ─────────────────────┐
│                                            │
│ 🏷️ [SELO ALTA QUALIDADE]                  │
│                                            │
│ 📋 Classificação: Alta Qualidade           │
│ 🧵 Tecido: Algodão Pima (Alta Qualidade)   │
│                                            │
│ ✨ Acabamentos:                           │
│    • Mercerizado (1.0 pt)                 │
│    • Sanforizado (1.0 pt)                 │
│                                            │
│ ⚡ Performance:                           │
│    • Proteção UV (0.5 pt)                 │
│    • Antiodor (0.5 pt)                    │
│                                            │
│ 🔧 Confecção:                             │
│    • Costura Reforçada (1.0 pt)           │
│    • Aviamentos Premium (1.0 pt)          │
│                                            │
│ ⚖️ Gramatura: 180 GSM (1.0 pt)            │
│                                            │
│ 📊 Total: 6.0 pontos                      │
│ 🚀 Ascensão: Premium → Alta Qualidade     │
│                                            │
│ 💡 Esta peça foi classificada como Alta    │
│    Qualidade devido ao tecido de alta      │
│    qualidade (Algodão Pima) combinado com   │
│    acabamentos e confecção superiores.     │
└────────────────────────────────────────────┘
```

##### **B. Informações Exibidas:**
- 🎯 **Selo Visual**: Destaque da qualidade
- 🎯 **Tecido Principal**: Nome e categoria base
- 🎯 **Detalhamento**: Todos os itens selecionados com pontos
- 🎯 **Pontuação Total**: Soma de todos os pontos
- 🎯 **Ascensão**: Explicação da promoção de categoria
- 🎯 **Justificativa**: Texto explicativo da qualidade

##### **C. Comportamento Responsivo:**
- 🎯 **Mobile**: Seção compacta com accordion
- 🎯 **Desktop**: Seção expandida com detalhes
- 🎯 **Tooltip**: Informações adicionais no hover
- 🎯 **Acessibilidade**: Texto alternativo e contraste

### **3. COMPONENTES NECESSÁRIOS**

#### **A. Componentes de Cadastro:**
- `QualitySystemSelector` - Container principal do sistema
- `FabricSelector` - Seletor de tecido com shortlist
- `FinishingSelector` - Seletor de acabamentos
- `PerformanceSelector` - Seletor de performance
- `ConstructionSelector` - Seletor de confecção
- `GrammageInput` - Input de gramatura (contextual)

#### **B. Componentes de Exibição:**
- `QualityBadge` - Selo visual de qualidade
- `QualityTooltip` - Tooltip com informações
- `QualityIndicator` - Indicador no card do produto
- `QualityDetailsModal` - Seção detalhada no modal do produto
- `QualityBreakdown` - Breakdown da pontuação
- `QualityExplanation` - Explicação da ascensão

#### **C. Hooks e Utils:**
- `useQualityShortlists` - Shortlists contextuais
- `useQualityDisplay` - Exibição de informações
- `useQualityBadge` - Componente de selo
- `useQualityModal` - Modal de detalhes
- `useQualityTooltip` - Tooltip informativo

---

## 🔧 **IMPLEMENTAÇÃO TÉCNICA**

### **1. Hooks Necessários**
- `useProductQuality` - Exibir qualidade do produto
- `useQualityLevels` - Listar níveis disponíveis
- `useFabricMatrix` - Listar tecidos disponíveis
- `useQualityShortlists` - Shortlists por categoria

### **2. APIs Necessárias**
- `GET /api/quality-levels` - Listar níveis de qualidade
- `GET /api/fabric-matrix` - Listar tecidos disponíveis
- `GET /api/quality-finishing` - Listar acabamentos
- `GET /api/quality-performance` - Listar performance
- `GET /api/quality-construction` - Listar confecção
- `GET /api/quality-shortlists/{category}` - Shortlists por categoria
- `POST /api/products/{id}/quality` - Definir qualidade do produto
- `GET /api/products/{id}/quality` - Obter qualidade do produto
- `PUT /api/products/{id}/quality` - Atualizar qualidade
- `DELETE /api/products/{id}/quality` - Remover qualidade

### **3. Validações (Backend)**
- ✅ Gramatura apenas para tecidos que suportam
- ✅ Justificativa obrigatória para níveis Premium+
- ✅ Verificação automática de regras
- ✅ Campos contextuais por categoria
- ✅ Limites de pontuação por seção
- ✅ Exclusões automáticas (Impermeável vs Resistente à Água)
- ✅ Cálculo de pontuação e ascensão

### **4. Fluxo de Cálculo de Qualidade (Backend)**
```typescript
// BACKEND: Lógica de cálculo
interface QualityCalculation {
  fabricLevel: QualityLevel;        // Nível base do tecido
  finishingPoints: number;          // Pontos de acabamento (0-2)
  performancePoints: number;        // Pontos de performance (0-2)
  constructionPoints: number;       // Pontos de confecção (0-3)
  grammagePoints: number;           // Pontos de gramatura (0-1)
  totalPoints: number;              // Total de pontos (0-8)
  finalLevel: QualityLevel;         // Nível final após cálculos
  upgradeReason?: string;           // Motivo da ascensão
}

// FRONTEND: Apenas exibe informações
interface QualityDisplay {
  level: string;                    // Nível final
  badge: string;                   // Selo visual
  description: string;              // Descrição
  breakdown: QualityBreakdown;     // Detalhamento
}
```

### **5. Interface do Modal do Produto (Frontend)**
```typescript
// FRONTEND: Apenas exibe informações recebidas do backend
interface QualityModalSection {
  qualityBadge: QualityBadge;           // Selo visual
  fabricInfo: FabricInfo;               // Informações do tecido
  breakdown: QualityBreakdown;           // Breakdown da pontuação
  explanation: QualityExplanation;       // Explicação da qualidade
  responsive: ResponsiveConfig;         // Configuração responsiva
}

interface QualityBreakdown {
  finishing: FinishingItem[];           // Itens de acabamento
  performance: PerformanceItem[];       // Itens de performance
  construction: ConstructionItem[];     // Itens de confecção
  grammage: GrammageInfo;              // Informações de gramatura
  totalPoints: number;                // Total de pontos (calculado no backend)
  baseLevel: QualityLevel;            // Nível base do tecido
  finalLevel: QualityLevel;           // Nível final (calculado no backend)
  upgradeReason: string;              // Motivo da ascensão (calculado no backend)
}

interface QualityExplanation {
  title: string;                      // Título da explicação
  description: string;                 // Descrição detalhada
  highlights: string[];                // Pontos principais
  benefits: string[];                 // Benefícios da qualidade
}
```

---

## 📊 **DADOS INICIAIS**

### **Níveis de Qualidade (Seed Data)**
```sql
INSERT INTO quality_levels (name, display_name, description, is_active) VALUES
('basico', 'Básico', 'Fibras sintéticas ou básicas focados em preço e praticidade', true),
('qualidade', 'Qualidade', 'Fibras naturais e misturas comuns do dia a dia, com bom custo-benefício', true),
('premium', 'Premium', 'Melhor toque e caimento, com materiais superiores e maior estabilidade/durabilidade', true),
('alta_qualidade', 'Alta Qualidade', 'Fibras nobres e construção mais refinada (acabamento e ajuste mais cuidados)', true),
('luxo', 'Luxo', 'Materiais raros e/ou alfaiataria de alto padrão; exclusividade e acabamento excepcional', true);
```

### **Matriz de Tecidos (Seed Data)**
```sql
-- Básico
INSERT INTO fabric_matrix (name, display_name, description, quality_level_id, fabric_type, has_grammage) VALUES
('poliester', 'Poliéster', 'Resistente, não amassa e seca rápido. Menos respirável. Ótimo para peças do dia a dia.', (SELECT id FROM quality_levels WHERE name = 'basico'), 'synthetic', false),
('couro_sintetico', 'Couro Sintético', 'Visual de couro por menor preço. Fácil de limpar, esquenta mais e respira menos que o couro natural.', (SELECT id FROM quality_levels WHERE name = 'basico'), 'synthetic', false),
('acrilico', 'Acrílico', '"Lã" sintética: esquenta, é leve e barato. Pode formar bolinhas com o tempo.', (SELECT id FROM quality_levels WHERE name = 'basico'), 'synthetic', false),
('polipropileno', 'Polipropileno', 'Superleve e seca muito rápido. Usado em segunda pele e peças térmicas.', (SELECT id FROM quality_levels WHERE name = 'basico'), 'synthetic', false),
('algodao_comum', 'Algodão Comum', 'Confortável e respirável. Versátil para o uso diário. Pode amassar e encolher um pouco.', (SELECT id FROM quality_levels WHERE name = 'basico'), 'natural', false),

-- Qualidade
('acetato', 'Acetato', 'Toque macio e caimento bonito, com brilho discreto. Bom para peças mais arrumadas.', (SELECT id FROM quality_levels WHERE name = 'qualidade'), 'synthetic', false),
('algodao_penteado', 'Algodão Penteado', 'Algodão mais macio e uniforme que o comum. Conforto melhor e menos bolinhas.', (SELECT id FROM quality_levels WHERE name = 'qualidade'), 'natural', false),
('viscose', 'Viscose', 'Leve, fresca e com caimento fluido. Ideal para clima quente.', (SELECT id FROM quality_levels WHERE name = 'qualidade'), 'synthetic', false),
('poliamida', 'Poliamida', 'Leve, resistente e de secagem rápida. Comum em moda esportiva e lingerie.', (SELECT id FROM quality_levels WHERE name = 'qualidade'), 'synthetic', false),
('la_comum', 'Lã Comum', 'Esquenta bem e é clássica no frio. Pode pinicar em peles sensíveis.', (SELECT id FROM quality_levels WHERE name = 'qualidade'), 'natural', false),

-- Premium
('canhamo', 'Cânhamo', 'Natural, resistente e respirável. Visual rústico; dura muito.', (SELECT id FROM quality_levels WHERE name = 'premium'), 'natural', false),
('lyocell', 'Lyocell', 'Toque macio e caimento elegante. Respira bem e é confortável.', (SELECT id FROM quality_levels WHERE name = 'premium'), 'natural', false),
('modal', 'Modal', 'Muito macio, leve e fresco. Conforto premium para o dia a dia.', (SELECT id FROM quality_levels WHERE name = 'premium'), 'natural', false),
('poliamida_66', 'Poliamida 6.6', 'Versão mais "nobre" do nylon: toque melhor e ótima durabilidade.', (SELECT id FROM quality_levels WHERE name = 'premium'), 'synthetic', false),

-- Alta Qualidade
('algodao_pima', 'Algodão Pima', 'Algodão de fibra longa: muito macio e mais durável que o comum.', (SELECT id FROM quality_levels WHERE name = 'alta_qualidade'), 'natural', false),
('algodao_egipcio', 'Algodão Egípcio', 'Algodão fino de fibras longas: maciez e brilho naturais.', (SELECT id FROM quality_levels WHERE name = 'alta_qualidade'), 'natural', false),
('la_merino', 'Lã Merino', 'Lã mais macia que a comum. Não pinica, regula bem a temperatura e o suor.', (SELECT id FROM quality_levels WHERE name = 'alta_qualidade'), 'natural', false),
('linho', 'Linho', 'Fresco, respirável e elegante. Amassa como parte do charme.', (SELECT id FROM quality_levels WHERE name = 'alta_qualidade'), 'natural', false),
('couro_legitimo', 'Couro Legítimo', 'Durável, respira e cria pátina com o uso. Visual premium clássico.', (SELECT id FROM quality_levels WHERE name = 'alta_qualidade'), 'natural', false),

-- Luxo
('cashmere', 'Cashmere', 'Supermacio e muito quente com pouco peso. Sensação de luxo.', (SELECT id FROM quality_levels WHERE name = 'luxo'), 'natural', false),
('vicuna', 'Vicuña', 'Fibra raríssima e finíssima. Maciez e leveza excepcionais.', (SELECT id FROM quality_levels WHERE name = 'luxo'), 'natural', false),
('seda', 'Seda', 'Brilho natural, toque suave e caimento nobre. Conforto térmico.', (SELECT id FROM quality_levels WHERE name = 'luxo'), 'natural', false);
```

### **Acabamentos (Seed Data)**
```sql
INSERT INTO quality_finishing (name, display_name, description, points, category, is_specific_to_category, specific_category, icon) VALUES
-- 1.0 pontos
('mercerizado', 'Mercerizado', 'Tratamento no algodão que confere leve brilho e melhora a fixação da cor', 1.0, 'finishing', false, null, '✨'),
('sanforizado', 'Sanforizado', 'Reduz o encolhimento do tecido após a lavagem', 1.0, 'finishing', false, null, '🔧'),
('escovado_peletizado', 'Escovado / Peletizado', 'Proporciona um toque aveludado e macio (similar a moletons e flanelas), aumentando o conforto', 1.0, 'finishing', false, null, '🪶'),
('anti_bolinhas', 'Anti-bolinhas', 'Minimiza a formação de bolinhas no tecido', 1.0, 'finishing', false, null, '🔘'),
('lavagem_efeito', 'Lavagem com Efeito', 'Processos elaborados (stone, acid, enzyme, destroyer) que diferenciam a peça', 1.0, 'finishing', true, 'jeans', '👖'),
('construcao_premium', 'Construção Premium', 'Tecidos de alta complexidade, transparência ou tridimensionalidade, que exigem técnicas de fabricação mais caras e elaboradas', 1.0, 'finishing', false, null, '⭐'),
('pre_lavado', 'Pré-lavado', 'Tecido pré-lavado para reduzir encolhimento e dar aspecto usado', 1.0, 'finishing', false, null, '🧺'),
('encerado', 'Encerado', 'Tratamento com cera para dar aspecto encerado e resistência à água', 1.0, 'finishing', false, null, '🕯️'),

-- 0.5 pontos
('tingimento_peca', 'Tingimento na peça', 'A peça é tingida pronta, resultando em cores mais vivas/estonaise um toque macio', 0.5, 'finishing', false, null, '🎨'),
('anti_amassado', 'Tratamento anti-amassado', 'Reduz a necessidade de passar e ajuda a manter a aparência arrumada do tecido', 0.5, 'finishing', false, null, '👔'),
('construcao_especial', 'Construção Especial', 'Tecidos com estrutura trabalhada que adicionam textura ou relevo simples ao tecido', 0.5, 'finishing', false, null, '🔲');
```

### **Performance (Seed Data)**
```sql
INSERT INTO quality_performance (name, display_name, description, points, category, icon, excludes) VALUES
-- 1.0 pontos
('impermeavel', 'Impermeável', 'Proteção forte contra chuva intensa e prolongada', 1.0, 'performance', '🚿', 'resistente_agua'),
('corta_vento', 'Corta-vento', 'Atua como uma barreira contra o vento, sendo particularmente útil em jaquetas corta-vento', 1.0, 'performance', '💨', null),

-- 0.5 pontos
('resistente_agua', 'Resistente à Água', 'Repele respingos e garoa leve, mas não oferece proteção contra chuva forte', 0.5, 'performance', '💧', 'impermeavel'),
('protecao_uv', 'Proteção UV', 'Ajuda a bloquear os raios solares (UVA/UVB)', 0.5, 'performance', '☀️', null),
('antiodor', 'Antiodor', 'Tratamento que reduz odores causados por bactérias', 0.5, 'performance', '👃', null),
('secagem_rapida', 'Secagem Rápida', 'O tecido seca mais rapidamente após o uso ou lavagem', 0.5, 'performance', '⚡', null),

-- 0.0 pontos
('respiravel', 'Respirável', 'Permite a saída do vapor corporal, reduzindo o abafamento', 0.0, 'performance', '🫁', null),
('elastico', 'Elástico', 'Proporciona maior conforto e mobilidade', 0.0, 'performance', '🔄', null);
```

### **Confecção (Seed Data)**
```sql
INSERT INTO quality_construction (name, display_name, description, points, category, icon) VALUES
('costura_reforcada', 'Costura Reforçada', 'Pespontos duplos e reforços nos pontos de tensão', 1.0, 'construction', '🔗'),
('acabamento_interno_limpo', 'Acabamento Interno Limpo', 'Interior sem fiapos, costuras embutidas ou com viés', 1.0, 'construction', '✨'),
('forro', 'Forro', 'Segunda camada interna que melhora conforto e caimento', 1.0, 'construction', '🩱'),
('entretela', 'Entretela', 'Estrutura que mantém colarinho, lapela ou cós firmes', 1.0, 'construction', '📐'),
('aviamentos_premium', 'Aviamentos Premium', 'Zíperes e botões de alta qualidade (YKK, madrepérola, corozo)', 1.0, 'construction', '💎');
```

### **Shortlist por Categoria (Seed Data)**
```sql
-- Inserir dados da shortlist baseada na tabela fornecida
INSERT INTO category_fabric_shortlist (category_id, fabric_id, priority, is_active) VALUES
-- Camisetas e Tops
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM fabric_matrix WHERE name = 'algodao_comum'), 1, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM fabric_matrix WHERE name = 'algodao_penteado'), 2, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM fabric_matrix WHERE name = 'lyocell'), 3, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM fabric_matrix WHERE name = 'modal'), 4, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM fabric_matrix WHERE name = 'poliamida'), 5, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM fabric_matrix WHERE name = 'poliester'), 6, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM fabric_matrix WHERE name = 'viscose'), 7, true),

-- Blusas e Camisas
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM fabric_matrix WHERE name = 'algodao_penteado'), 1, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM fabric_matrix WHERE name = 'algodao_pima'), 2, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM fabric_matrix WHERE name = 'algodao_egipcio'), 3, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM fabric_matrix WHERE name = 'linho'), 4, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM fabric_matrix WHERE name = 'lyocell'), 5, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM fabric_matrix WHERE name = 'poliester'), 6, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM fabric_matrix WHERE name = 'viscose'), 7, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM fabric_matrix WHERE name = 'seda'), 8, true),

-- Continuar para todas as categorias...
-- [Dados completos seriam inseridos aqui seguindo o mesmo padrão]
```

### **Shortlist de Acabamentos por Categoria (Seed Data)**
```sql
-- Criar tabela para shortlist de acabamentos por categoria
CREATE TABLE category_finishing_shortlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  finishing_id UUID NOT NULL REFERENCES quality_finishing(id) ON DELETE CASCADE,
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, finishing_id)
);

-- Inserir dados da shortlist de acabamentos baseada na tabela fornecida
INSERT INTO category_finishing_shortlist (category_id, finishing_id, priority, is_active) VALUES
-- Camisetas e Tops
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_finishing WHERE name = 'mercerizado'), 1, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_finishing WHERE name = 'sanforizado'), 2, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_finishing WHERE name = 'escovado_peletizado'), 3, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_finishing WHERE name = 'anti_bolinhas'), 4, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_finishing WHERE name = 'tingimento_peca'), 5, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_finishing WHERE name = 'pre_lavado'), 6, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_finishing WHERE name = 'construcao_especial'), 7, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_finishing WHERE name = 'anti_amassado'), 8, true),

-- Continuar para todas as categorias...
-- [Dados completos seriam inseridos aqui seguindo o mesmo padrão]
```

### **Shortlist de Performance por Categoria (Seed Data)**
```sql
-- Criar tabela para shortlist de performance por categoria
CREATE TABLE category_performance_shortlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  performance_id UUID NOT NULL REFERENCES quality_performance(id) ON DELETE CASCADE,
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, performance_id)
);

-- Inserir dados da shortlist de performance baseada na tabela fornecida
INSERT INTO category_performance_shortlist (category_id, performance_id, priority, is_active) VALUES
-- Camisetas e Tops
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_performance WHERE name = 'respiravel'), 1, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_performance WHERE name = 'protecao_uv'), 2, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_performance WHERE name = 'antiodor'), 3, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_performance WHERE name = 'secagem_rapida'), 4, true),
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_performance WHERE name = 'elastico'), 5, true),

-- Blusas e Camisas
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM quality_performance WHERE name = 'respiravel'), 1, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM quality_performance WHERE name = 'protecao_uv'), 2, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM quality_performance WHERE name = 'antiodor'), 3, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM quality_performance WHERE name = 'elastico'), 4, true),

-- Continuar para todas as categorias...
-- [Dados completos seriam inseridos aqui seguindo o mesmo padrão]
```

### **Shortlist de Confecção por Categoria (Seed Data)**
```sql
-- Criar tabela para shortlist de confecção por categoria
CREATE TABLE category_construction_shortlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
  construction_id UUID NOT NULL REFERENCES quality_construction(id) ON DELETE CASCADE,
  priority INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(category_id, construction_id)
);

-- Inserir dados da shortlist de confecção baseada na tabela fornecida
INSERT INTO category_construction_shortlist (category_id, construction_id, priority, is_active) VALUES
-- Camisetas e Tops
((SELECT id FROM product_categories WHERE value = 'camisetas_tops'), (SELECT id FROM quality_construction WHERE name = 'costura_reforcada'), 1, true),

-- Blusas e Camisas
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM quality_construction WHERE name = 'costura_reforcada'), 1, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM quality_construction WHERE name = 'acabamento_interno_limpo'), 2, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM quality_construction WHERE name = 'entretela'), 3, true),
((SELECT id FROM product_categories WHERE value = 'blusas_camisas'), (SELECT id FROM quality_construction WHERE name = 'aviamentos_premium'), 4, true),

-- Casacos e Jaquetas
((SELECT id FROM product_categories WHERE value = 'casacos_jaquetas'), (SELECT id FROM quality_construction WHERE name = 'costura_reforcada'), 1, true),
((SELECT id FROM product_categories WHERE value = 'casacos_jaquetas'), (SELECT id FROM quality_construction WHERE name = 'acabamento_interno_limpo'), 2, true),
((SELECT id FROM product_categories WHERE value = 'casacos_jaquetas'), (SELECT id FROM quality_construction WHERE name = 'forro'), 3, true),
((SELECT id FROM product_categories WHERE value = 'casacos_jaquetas'), (SELECT id FROM quality_construction WHERE name = 'entretela'), 4, true),
((SELECT id FROM product_categories WHERE value = 'casacos_jaquetas'), (SELECT id FROM quality_construction WHERE name = 'aviamentos_premium'), 5, true),

-- Continuar para todas as categorias...
-- [Dados completos seriam inseridos aqui seguindo o mesmo padrão]
```

### **Gramatura (Seed Data)**
```sql
-- Criar tabela para regras de gramatura por tipo de roupa
CREATE TABLE quality_grammage_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clothing_type VARCHAR(100) NOT NULL UNIQUE,
  display_name VARCHAR(150) NOT NULL,
  min_weight DECIMAL(8,2) NOT NULL,
  weight_unit VARCHAR(10) NOT NULL, -- 'GSM' ou 'OZ'
  points DECIMAL(3,1) NOT NULL, -- 1.0 ou 0.0
  is_applicable BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO quality_grammage_rules (clothing_type, display_name, min_weight, weight_unit, points, is_applicable) VALUES
('camiseta', 'Camiseta', 160.00, 'GSM', 1.0, true),
('manga_longa', 'Manga Longa', 160.00, 'GSM', 1.0, true),
('casaco_moletom', 'Casaco Moletom', 300.00, 'GSM', 1.0, true),
('calca_moletom', 'Calça Moletom', 300.00, 'GSM', 1.0, true),
('calca_jeans', 'Calça Jeans', 12.00, 'OZ', 1.0, true),
('demais_categorias', 'Demais Categorias', 0.00, 'N/A', 0.0, false);
```

---

## 🚀 **ROADMAP DE IMPLEMENTAÇÃO**

### **Fase 1: Estrutura Base (2 semanas)**
- [ ] Criar 15 tabelas do banco de dados
- [ ] Inserir seed data (5 níveis + 22 tecidos + regras)
- [ ] Implementar 5 APIs básicas

### **Fase 2: Shortlists e Validações (2 semanas)**
- [ ] Inserir shortlists por categoria
- [ ] Implementar APIs de shortlist
- [ ] Sistema de validação e regras

### **Fase 3: Cálculo de Qualidade (2 semanas)**
- [ ] Engine de cálculo automático
- [ ] APIs de produto
- [ ] Hooks de cálculo

### **Fase 4: Frontend - Cadastro (2 semanas)**
- [ ] Componentes de cadastro
- [ ] Integração com formulário
- [ ] Hooks de frontend

### **Fase 5: Frontend - Exibição (2 semanas)**
- [ ] Componentes de exibição
- [ ] Selos visuais
- [ ] Modal detalhado

### **Fase 6: Testes e Refinamento (2 semanas)**
- [ ] Testes de integração
- [ ] Testes de performance
- [ ] Refinamento de UX

**Total: 12 semanas (3 meses)**

---

## 📝 **RESUMO DO SISTEMA**

### **FUNCIONAMENTO:**
1. **Vendedor** escolhe tecido principal (base da qualidade)
2. **Sistema** aplica shortlists contextuais por categoria
3. **Vendedor** seleciona acabamentos, performance, confecção
4. **Sistema** calcula pontuação total
5. **Sistema** aplica regras de ascensão
6. **Sistema** consolida qualidade final

### **REGRAS PRINCIPAIS:**
- **Tecido** = Base da qualidade
- **Pontuação** = Acabamento (2pts) + Performance (2pts) + Confecção (3pts) + Gramatura (1pts)
- **Ascensão** = 4+ pontos (1 nível) ou 6+ pontos (2 níveis)
- **Luxo Especial** = Premium + alfaiataria completa + 6+ pontos
- **Luxo Normal** = Alta Qualidade + 4+ pontos
- **Limite** = Máximo 2 níveis de ascensão

### **CARACTERÍSTICAS:**
- ✅ **Opcional** - vendedor pode não usar
- ✅ **Independente** - não influencia lógica de estoque
- ✅ **Flexível** - gramatura apenas para tecidos específicos
- ✅ **Visual** - selo no modal do produto
- ✅ **Simples** - estrutura clara e direta
