import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Platform,
  Image
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface GuideItem {
  id: string;
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  content?: string;
  items?: GuideItem[];
  isExternal?: boolean;
  externalPath?: string;
}

interface GuideCategory {
  id: string;
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  items?: GuideItem[];
  content?: string;
}

const guideData: GuideCategory[] = [
  {
    id: 'onboarding-account',
    title: 'Onboarding e Conta',
    icon: 'person-add-outline',
    items: [
      {
        id: 'required-data',
        title: 'Dados necessários para cadastro',
        content: '• CNPJ\n\n• Razão social ou nome empresarial\n\n• Nome fantasia\n\n• IE/IM (quando aplicável)\n\n• Nome completo do responsável legal\n\n• RG/CPF do responsável legal\n\n• Endereço comercial\n\n• E-mail\n\n• Instagram'
      },
      {
        id: 'registration-process',
        title: 'Como funciona o cadastro',
        content: '1. Crie sua conta\n\nPreencha seus dados na plataforma Modify.\n\n2. Confirme seu e-mail\n\nVocê receberá um e-mail de confirmação. Clique no link para ativar sua conta.\n\n3. Vincule sua conta do Mercado Pago\n\nApós confirmar o e-mail, você será redirecionado para conectar sua conta do Mercado Pago:\n\n• Já tem conta? Faça login e autorize a conexão.\n\n• Não tem conta? Crie uma nova conta e depois autorize a conexão.\n\n4. Pronto!\n\nCom a conta do Mercado Pago vinculada, você já pode usar o app e começar a vender.'
      },
      {
        id: 'important-info',
        title: 'Informações importantes',
        content: '• Intermediadora de Pagamentos: Utilizamos o Mercado Pago como provedor de pagamentos (PSP). O vínculo é feito de forma segura através de redirecionamento oficial.\n\n• Verificação: Pode haver etapas extras de verificação documental solicitadas pelo Mercado Pago.\n\n• É permitido apenas uma conta por CNPJ'
      }
    ]
  },
  {
    id: 'setup-store',
    title: 'Configure sua loja',
    icon: 'storefront-outline',
    items: [
      {
        id: 'avatar-cover',
        title: 'Avatar e Capa',
        content: 'Avatar da Loja\n\n• Imagem quadrada (mín. 400x400px) que representa sua marca. Aparece no perfil da sua loja e no explorar.\n\nFoto de Capa\n\n• Banner retangular (mín. 1200x400px) para o topo do seu perfil. Use para comunicar a identidade visual da marca.'
      },
      {
        id: 'name-description',
        title: 'Nome e Descrição',
        content: 'Nome da Loja\n\n• Como sua marca será conhecida na plataforma.\n\nDescrição da Loja\n\n• Conte a história da sua marca, destaque seus diferenciais e valores. Seja autêntico e direto.'
      },
      {
        id: 'store-styles',
        title: 'Estilos',
        content: 'Escolha até 3 estilos que melhor representam sua marca. Clientes usam isso para filtrar produtos e o algoritmo recomenda seus produtos para o público certo.\n\nExemplos: Streetwear, Praia, Casual, etc'
      }
    ]
  },
  {
    id: 'product-registration',
    title: 'Cadastro de Produto',
    icon: 'cube-outline',
    items: [
      {
        id: 'required-info',
        title: 'Informações obrigatórias',
        content: '• Imagens reais do produto\n\n• Nome e descrição\n\n• Preço\n\n• Cor\n\n• Gênero\n\n• Categoria e subcategoria\n\n• Tamanhos disponíveis\n\n• Quantidade em estoque\n\n• Peso e dimensões da embalagem'
      },
      {
        id: 'optional-info',
        title: 'Informações opcionais',
        content: '• Cuidados com o produto\n\n• Guia de medidas personalizado\n\n• Exclusividade do produto\n\n• Ficha técnica de qualidade'
      },
      {
        id: 'prohibited-content',
        title: 'Conteúdo proibido',
        content: '❌ Produtos usados ou avariados\n\n❌ Apelos político-partidários\n\n❌ Conteúdo sexual explícito\n\n❌ Símbolos de ódio\n\n❌ Alegações falsas sobre o produto\n\n❌ Revenda de produtos de outras lojas'
      }
    ]
  },
  {
    id: 'size-guide',
    title: 'Guia de Medidas',
    icon: 'resize-outline',
    items: [
      {
        id: 'how-it-works',
        title: 'Como funciona',
        content: 'O guia ajuda o cliente a escolher o tamanho certo e reduz devoluções. Use sempre medidas do corpo do cliente, não da peça.'
      },
      {
        id: 'modify-standard',
        title: 'Padrão Modify',
        content: 'Tabelas prontas baseadas em pesquisa de mercado:\n\n• Baseadas nas medidas do corpo do cliente\n\n• Faixas mínima–máxima por tamanho\n\n• Caimento padrão: Regular\n\nA tabela padrão é uma aproximação. Personalize sempre que possível para garantir precisão.'
      },
      {
        id: 'piece-complement',
        title: 'Complemento da peça',
        content: 'Adicione medidas específicas da peça para o cliente comparar com roupas que já tem:\n\n• Comprimento\n\n• Ombro a ombro\n\n• Outras dimensões relevantes'
      },
      {
        id: 'personalization',
        title: 'Personalização',
        content: 'Por que personalizar:\n\n• Mesmo peças regulares variam entre marcas\n\n• Tabela fiel = menos devoluções\n\n• Fica salva como modelo para reutilizar\n\nComo ajustar:\n\n• Regular: ajuste conforme ficha técnica da sua peça\n\n• Slim/justa: reduza as faixas\n\n• Oversized/ampla: aumente as faixas\n\n💡 Sem ficha técnica agora? Use o padrão temporariamente e personalize depois.'
      },
      {
        id: 'precision-tolerance',
        title: 'Precisão e tolerância',
        content: '✅ Tolerância de confecção: ±1–2 cm\n\n✅ Evite faixas sobrepostas entre tamanhos\n\n✅ Use sempre a ficha técnica do fornecedor\n\n⚠️ Importante:\n\nTórax/Cintura/Quadril = medidas do CORPO\n\nComprimento/Ombro = medidas da PEÇA'
      }
    ]
  },
  {
    id: 'quality-system',
    title: 'Sistema de Qualidade',
    icon: 'star-outline',
    items: [
      {
        id: 'what-is-quality',
        title: 'O que é',
        content: 'Um sistema que classifica automaticamente seus produtos em 5 níveis de qualidade, com base nas características técnicas que você informar:\n\n• Básico\n\n• Qualidade\n\n• Premium\n\n• Alta Qualidade\n\n• Luxo\n\nObjetivo: Dar ao cliente um sinal rápido e comparável de qualidade dentro de cada categoria, com total transparência sobre as características do produto.'
      },
      {
        id: 'how-it-works-quality',
        title: 'Como funciona',
        content: 'Para o vendedor:\n\n• Preencha as características técnicas da peça com base na ficha técnica do fornecedor\n\n• O sistema calcula automaticamente o selo de qualidade\n\n• O preenchimento é opcional, mas recomendado\n\nPara o cliente:\n\n• Vê o selo de qualidade no card do produto\n\n• Acessa informações detalhadas na descrição\n\n• Produtos com selo têm maior relevância na busca orgânica da plataforma\n\nTransparência e auditoria:\n\n• A Modify audita periodicamente as informações\n\n• Selos inconsistentes podem ser removidos ou alterados\n\n• Use sempre dados reais da peça'
      },
      {
        id: 'what-defines-seal',
        title: 'O que define o selo',
        content: 'O sistema avalia 5 aspectos do produto. Cada um contribui para a pontuação final:\n\n1. Material (principal peso na pontuação)\n\n2. Acabamento\n\n3. Performance\n\n4. Confecção\n\n5. Gramatura (GSM/OZ) (impacta apenas em alguns tipos de produto)'
      },
      {
        id: 'how-scoring-works',
        title: 'Como a pontuação funciona',
        content: '• Cada variável pontua de acordo com sua categoria\n\n• Material tem peso maior na pontuação final\n\n• Nenhuma peça perde pontos por deixar campos em branco\n\n• A partir do preenchimento do material, a peça já recebe um selo equivalente.\n\n• Ao adicionar outras variáveis, a pontuação é recalculada e o selo pode melhorar\n\nExemplo prático:\n\n• Peça com apenas "Algodão Penteado" → recebe selo "Qualidade"\n\n• Mesma peça + "Mercerizado" + "Sanforizado" + "Costura Reforçada" e "Forro" + → sobe para Premium'
      },
      {
        id: 'how-to-fill-correctly',
        title: 'Como preencher corretamente',
        content: '✅ Use dados reais da ficha técnica do fornecedor\n\n✅ Marque apenas o que a peça realmente tem\n\n✅ Se não se aplica, deixe em branco (não invente equivalentes)\n\n✅ Múltiplos materiais: marque o predominante (>50%) para o selo; descreva misturas na descrição\n\n✅ Em caso de dúvida: não marque ou consulte o fornecedor\n\n❌ Não marque características que a peça não possui\n\n❌ Não invente equivalentes para campos que não se aplicam'
      },
      {
        id: 'materials',
        title: 'Materiais',
        items: [
          {
            id: 'synthetic',
            title: 'Sintéticos',
            content: '• Poliéster: Resistente, não amassa e seca rápido. Menos respirável. Ótimo para peças do dia a dia.\n\n• Couro sintético: Visual de couro por menor preço. Fácil de limpar, esquenta mais e respira menos que o couro natural.\n\n• Acrílico: Fibra sintética inspirada na lã. Aquece bem, é leve e acessível. Pode formar bolinhas com o uso.\n\n• Polipropileno: Superleve e seca muito rápido. Usado em segunda pele e peças térmicas.\n\n• Poliamida: Leve, resistente e de secagem rápida. Comum em moda esportiva e lingerie.\n\n• Poliamida 6.6: Versão mais "nobre" do nylon: toque melhor e ótima durabilidade.'
          },
          {
            id: 'regenerated-cellulose',
            title: 'Celulose Regenerada',
            content: '• Acetato: Toque macio e caimento bonito, com brilho discreto. Bom para peças mais arrumadas.\n\n• Viscose: Leve, fresca e com caimento fluido. Ideal para clima quente.\n\n• Lyocell: Toque macio e caimento elegante. Respira bem e é confortável.\n\n• Modal: Muito macio, leve e fresco. Conforto premium para o dia a dia.'
          },
          {
            id: 'natural-vegetal',
            title: 'Natural - Vegetal',
            content: '• Algodão Comum: Confortável e respirável. Versátil para o uso diário. Pode amassar e encolher um pouco.\n\n• Algodão Penteado: Algodão mais macio e uniforme que o comum. Conforto melhor e menos bolinhas.\n\n• Cânhamo: Natural, resistente e respirável. Visual rústico; dura muito.\n\n• Algodão Egípcio: Algodão fino de fibras longas: maciez e brilho naturais.\n\n• Algodão Pima: Algodão de fibra longa: muito macio e mais durável que o comum.\n\n• Linho: Fresco, respirável e elegante. Amassa como parte do charme.'
          },
          {
            id: 'natural-animal',
            title: 'Natural - Animal',
            content: '• Lã Comum: Esquenta bem e é clássica no frio. Pode pinicar em peles sensíveis.\n\n• Lã Merino: Lã mais macia que a comum. Não pinica, regula bem a temperatura e o suor.\n\n• Couro Legítimo: Durável, respira e cria pátina com o uso. Visual premium clássico.\n\n• Cashmere: Supermacio e muito quente com pouco peso. Sensação de luxo.\n\n• Vicuña: Fibra raríssima e finíssima. Maciez e leveza excepcionais.\n\n• Seda: Brilho natural, toque suave e caimento nobre. Conforto térmico.'
          }
        ]
      },
      {
        id: 'finish',
        title: 'Acabamentos',
        content: '• Mercerizado: Tratamento no algodão que dá leve brilho e fixa melhor a cor.\n\n• Sanforizado: Reduz encolhimento após lavar.\n\n• Escovado/Peletizado: Confere toque aveludado e macio (como em moletons e flanelas), melhorando o conforto.\n\n• Anti-bolinhas: Minimiza formação de bolinhas.\n\n• Lavagem com Efeito: Processos elaborados (stone, acid, enzyme, etc) que realmente diferenciam.\n\n• Construção Especial: Tecidos com estrutura trabalhada que adicionam textura ou relevo simples ao tecido. (Ex: Matelassê, Tweed, Jacquard, Piqué).\n\n• Construção Premium: Tecidos de alta complexidade, transparência ou tridimensionalidade, que exigem técnica mais cara e elaborada. (Ex: Renda, Tule bordado, Brocado, Crochê, Tricot rendado).\n\n• Tingimento na peça: Peça tingida pronta; cor mais viva/estonal e toque macio.\n\n• Tratamento anti-amassado: Reduz a necessidade de passar e mantém aparência arrumada.'
      },
      {
        id: 'performance',
        title: 'Performance',
        content: '• Impermeável: Proteção forte contra chuva intensa e prolongada.\n\n• Corta-vento: Barreira contra vento; útil em jaquetas corta-vento.\n\n• Resistente à Água: Repele respingos e garoa leve; não segura chuva forte.\n\n• Proteção UV: Ajuda a bloquear raios solares (UVA/UVB).\n\n• Antiodor: Tratamento que reduz odores causados por bactérias.\n\n• Secagem Rápida: Tecido que seca mais rápido após uso/lavagem.\n\n• Respirável: Permite saída do vapor corporal, reduzindo abafamento.\n\n• Elástico: Maior conforto e mobilidade.'
      },
      {
        id: 'construction',
        title: 'Confecção',
        content: '• Costura Reforçada: Pespontos duplos e reforços nos pontos de tensão.\n\n• Acabamento Interno Limpo: Interior sem fiapos, costuras embutidas ou com viés.\n\n• Forro: Segunda camada interna que melhora conforto e caimento.\n\n• Entretela: Estrutura que mantém colarinho, lapela ou cós firmes.\n\n• Aviamentos Premium: Zíperes e botões de alta qualidade (YKK, madrepérola, corozo).'
      },
      {
        id: 'grammage',
        title: 'Gramatura (GSM/OZ)',
        content: 'Impacta a qualidade somente em alguns tipos de produto. Será solicitada apenas quando relevante.'
      },
      {
        id: 'benefits-filling',
        title: 'Benefícios de preencher corretamente',
        content: '✅ Maior conversão: Clientes confiam mais em produtos com informações detalhadas\n\n✅ Menos devoluções: Expectativas alinhadas com a realidade do produto\n\n✅ Melhor posicionamento: Produtos com selo têm prioridade na busca orgânica\n\n✅ Diferenciação: Destaque-se da concorrência com transparência'
      }
    ]
  },
  {
    id: 'exclusivity-badges',
    title: 'Selos de Exclusividade',
    icon: 'medal-outline',
    items: [
      {
        id: 'badge-types',
        title: 'Tipos de selo',
        content: 'Os selos destacam características especiais e genuínas dos seus produtos, ajudando clientes a identificar peças únicas ou com diferenciais reais.\n\n💎 Peça Única\n\n• Exatamente 1 unidade disponível.\n\n• Aparece em destaque no card e na página do produto.\n\n♻️ Upcycling\n\n• Produtos ressignificados a partir de peças ou materiais pré-existentes.\n\n• Use para: roupas reformadas, customizadas ou criadas a partir de reaproveitamento.\n\n• Comunica sustentabilidade e unicidade ao cliente.\n\n• Pode ter múltiplas unidades, cada uma com variações únicas.\n\n🆕 Novidade\n\n• Aplicado automaticamente a produtos cadastrados há menos de 30 dias.\n\n• Dá visibilidade extra às suas novidades.'
      },
      {
        id: 'how-to-use-badges',
        title: 'Como usar',
        content: '✅ Marque Peça Única apenas quando houver exatamente 1 unidade\n\n✅ Marque Upcycling para peças genuinamente ressignificadas\n\n✅ Novidade é automático — você não precisa fazer nada'
      }
    ]
  },
  {
    id: 'orders-shipping',
    title: 'Pedidos, Postagem e Entrega',
    icon: 'bag-outline',
    items: [
      {
        id: 'how-shipping-works',
        title: 'Como funciona o frete',
        content: '• Cálculo automático: O frete é cotado em tempo real para o cliente no checkout\n\n• Etiqueta gerada automaticamente: Após o pagamento, a etiqueta é criada via integração com Melhor Envio\n\n• Você recebe a etiqueta pronta: Basta imprimir e colar no pacote'
      },
      {
        id: 'posting-deadline',
        title: 'Prazo de postagem',
        content: 'Você tem até 2 dias úteis para postar o pedido após a confirmação do pagamento.\n\nContagem:\n\n• Pedido confirmado na segunda-feira → postar até quarta-feira\n\n• Pedido confirmado na sexta-feira → postar até terça-feira (pula fim de semana)'
      },
      {
        id: 'tracking',
        title: 'Rastreamento',
        content: '• Atualizado automaticamente no sistema\n\n• Cliente acompanha diretamente pelo app\n\n• Você não precisa lançar código manualmente'
      },
      {
        id: 'delays-penalties',
        title: 'Atrasos e penalidades',
        content: '⚠️ Atrasos:\n\n• Em caso de atraso no prazo de 2 dias úteis, entre em contato conosco para explicarmos o motivo ao cliente.\n\n• O prazo máximo tolerado para postagem é de 7 dias corridos.\n\n⚠️ Penalidade:\n\n• Após o prazo de 7 dias corridos a etiqueta será cancelada automaticamente.\n\n• O cliente será reembolsado.\n\n• Atrasos recorrentes podem resultar em sanções ou desativação da conta.'
      },
      {
        id: 'best-practices',
        title: 'Boas práticas',
        content: '✅ Embale com cuidado para evitar danos no transporte\n\n✅ Poste o quanto antes - clientes satisfeitos compram novamente\n\n✅ Se houver algum imprevisto, comunique imediatamente\n\n✅ Guarde o comprovante de postagem'
      }
    ]
  },
  {
    id: 'returns-refunds',
    title: 'Trocas e Devoluções',
    icon: 'swap-horizontal-outline',
    items: [
      {
        id: 'request-types',
        title: 'Tipos de solicitação',
        content: 'Arrependimento (até 7 dias)\n\n• Direito garantido por lei (CDC) - cliente pode devolver sem justificativa\n\n• Produto deve estar em condições de revenda\n\nDefeito (até 90 dias)\n\n• Produto com problema de fabricação ou qualidade\n\n• Vendedor deve consertar, trocar ou reembolsar\n\nTroca por tamanho/cor\n\n• Dentro dos 7 dias: mesmas regras do arrependimento\n\n• Após 7 dias: cliente arca com custo da logística reversa'
      },
      {
        id: 'flow-process',
        title: 'Como funciona o fluxo',
        content: '1. Cliente solicita no app\n\n2. Etiqueta de logística reversa\n\n• Gerada automaticamente\n\n• Quem paga:\n\n• Arrependimento/Troca até 7 dias: Modify\n\n• Troca após 7 dias: Cliente\n\n• Defeito: Vendedor\n\n3. Você recebe o produto\n\n• Avalie em até 2 dias úteis\n\n• Não avaliou no prazo? Aceite automático\n\n4. Decisões possíveis\n\nDevolução aceita:\n\n• Cliente reembolsado automaticamente pelo Mercado Pago\n\n• Produto volta ao estoque\n\nTroca aceita:\n\n• Gere etiqueta e envie novo tamanho/cor em até 2 dias úteis\n\nDevolução recusada (produto veio usado/danificado):\n\n• Você gera a etiqueta e reenvia ao cliente\n\n• Dentro dos 7 dias, recuse apenas se impossível revender.'
      },
      {
        id: 'defects',
        title: 'Defeitos',
        content: '1. Cliente relata com fotos\n\n2. Você responde em até 2 dias úteis\n\n• Aceitar: Você gera a etiqueta de devolução\n\n• Contestar: cliente pode enviar por conta própria para análise\n\n3. Ao receber\n\n• Reembolse, conserte ou substitua\n\n• Se não houver defeito real, gere a etiqueta e reenvie ao cliente'
      },
      {
        id: 'who-pays-summary',
        title: 'Quem paga o quê?',
        content: 'Logística reversa (cliente → vendedor):\n\n• Arrependimento até 7 dias: Modify\n\n• Troca até 7 dias: Modify\n\n• Troca após 7 dias: Cliente\n\n• Defeito: Vendedor\n\nEnvio de produto novo (Vendedor→ cliente):\n\n• Troca (qualquer prazo): Vendedor\n\n• Defeito (substituto ou conserto): Vendedor\n\n• Recusa de devolução (reenvio): Vendedor'
      },
      {
        id: 'payment-negative-balance',
        title: 'Pagamento e saldo negativo',
        content: '• Reembolsos debitam automaticamente da sua conta Mercado Pago\n\n• Sem saldo? Fica negativo no MP (eles adiantam ao cliente)\n\n• Regularize por novas vendas ou depósito direto\n\n• Modify não se envolve nesse processo'
      },
      {
        id: 'important-deadlines',
        title: 'Prazos importantes',
        content: '• Cliente solicita: até 7 dias (arrependimento) ou 90 dias (defeito)\n\n• Etiqueta reversa: válida por 7 dias corridos\n\n• Você avalia produto: 2 dias úteis (ou aceite automático)\n\n• Você responde defeito: 2 dias úteis'
      },
      {
        id: 'best-practices-reductions',
        title: 'Boas práticas para reduzir devoluções',
        content: '✅ Fotos reais e detalhadas - cliente vê exatamente o que vai receber\n\n✅ Tabela de medidas precisa - reduz erro de tamanho\n\n✅ Descrição honesta sobre tecido, caimento e modelagem\n\n✅ Responda dúvidas rapidamente - esclarece antes da compra\n\n✅ Embale com cuidado - evita danos no transporte\n\nProdutos bem descritos = menos devoluções = mais lucro'
      }
    ]
  },
  {
    id: 'plans-commissions',
    title: 'Planos, Comissões e Repasses',
    icon: 'card-outline',
    items: [
      {
        id: 'available-plans',
        title: 'Planos disponíveis',
        content: 'Escolha o plano que melhor se adapta ao seu negócio:\n\nFREE - R$ 0/mês\n\n• Comissão: 15% por venda\n\n• Até 20 produtos ativos\n\n• Dashboard básico\n\nPLUS - R$ 49,90/mês\n\n• Comissão: 12% por venda\n\n• Até 50 produtos ativos\n\n• Dashboard básico\n\nPRO - R$ 149,90/mês\n\n• Comissão: 10% por venda\n\n• Produtos ativos ilimitados\n\n• Dashboard com insights avançados\n\nQuer saber todas as funcionalidades? Consulte a página de planos completa.'
      },
      {
        id: 'how-transfers-work',
        title: 'Como funcionam os repasses',
        content: 'Os valores das suas vendas são repassados após a confirmação da compra:\n\nPix e Débito:\n\n• Repasse imediato (D+0)\n\nCrédito:\n\n• Repasse em 30 dias (D+30)\n\n• Quer receber antes? O Mercado Pago oferece antecipação opcional para D+14 ou D+0 mediante taxas adicionais. Configure diretamente no painel do Mercado Pago.\n\nO que é descontado:\n\n• Comissão Modify (conforme seu plano)\n\n• Taxa do Mercado Pago (PSP) - varia conforme sua conta'
      },
      {
        id: 'monthly-payment',
        title: 'Pagamento da mensalidade',
        content: 'Planos PLUS e PRO são cobrados mensalmente via cartão de crédito.'
      }
    ]
  },
  {
    id: 'customer-service-reviews',
    title: 'Atendimento ao Cliente e Avaliações',
    icon: 'chatbubbles-outline',
    items: [
      {
        id: 'how-communication-works',
        title: 'Como funciona a comunicação',
        content: 'A Modify intermedia toda a comunicação entre você e seus clientes através de um sistema de tickets.\n\nFluxo:\n\n• Cliente abre ticket no app\n\n• Modify analisa e entra em contato com você quando necessário\n\n• Você responde à Modify\n\n• Modify repassa a resposta ao cliente\n\nImportante:\n\n• Mantenha seus dados de contato atualizados\n\n• Responda solicitações em até 24 horas úteis\n\n• Respostas rápidas melhoram sua reputação na plataforma'
      },
      {
        id: 'review-system',
        title: 'Sistema de avaliações',
        content: 'Após receber o pedido, o cliente pode avaliar:\n\nCritérios de avaliação:\n\n• Caimento: O produto serviu conforme esperado?\n\n• Qualidade: Acabamento, material e confecção atendem o prometido?\n\n• Satisfação geral: Experiência completa com o produto\n\nClientes podem anexar fotos nas avaliações.'
      },
      {
        id: 'use-reviews-photos',
        title: 'Uso de avaliações e fotos',
        content: '• A Modify pode usar avaliações e fotos em materiais de marketing da plataforma (licença não exclusiva)\n\n• Você também pode usar fotos de clientes para divulgar seus produtos (respeitando direitos de imagem)'
      },
      {
        id: 'best-practices-customer',
        title: 'Boas práticas',
        content: '✅ Mantenha seus dados de contato atualizados\n\n✅ Responda solicitações dentro do prazo\n\n✅ Use avaliações como feedback para melhorar seus produtos\n\n✅ Seja proativo: descrições claras = menos dúvidas e problemas\n\nVendedores bem avaliados vendem mais e ganham destaque na plataforma.'
      }
    ]
  },
  {
    id: 'invoice',
    title: 'Nota Fiscal',
    icon: 'document-text-outline',
    items: [
      {
        id: 'mandatory-issuance',
        title: 'Emissão obrigatória',
        content: 'Como vendedor formalizado, você deve emitir Nota Fiscal Eletrônica (NF-e) para cada venda realizada através da Modify.\n\nPrazo de emissão e anexação:\n\n• Emita a NF-e em até 2 dias úteis após a confirmação do pagamento\n\n• Anexe a nota no pedido através do dashboard no site\n\n• O cliente recebe acesso à nota automaticamente após o anexo\n\n⚠️ Atrasos recorrentes na emissão ou anexação podem resultar em sanções, incluindo suspensão temporária ou desativação da loja.\n\nComo funciona:\n\n1. Pedido é confirmado no sistema\n\n2. Você emite a NF-e no sistema da sua prefeitura/SEFAZ\n\n3. Anexe o PDF da NF-e no pedido através do dashboard\n\n4. Cliente recebe acesso à nota automaticamente'
      },
      {
        id: 'physical-invoice-package',
        title: 'Nota física no pacote',
        content: 'Incluir uma cópia impressa da nota dentro do pacote é opcional, mas recomendado:\n\n✅ Facilita conferência do cliente\n\n✅ Evita dúvidas e chamados\n\n✅ Alguns clientes preferem ter o documento físico'
      },
      {
        id: 'fiscal-responsibility',
        title: 'Responsabilidade fiscal',
        content: 'Você é responsável por:\n\n• Emitir NF-e conforme legislação vigente\n\n• Anexar a nota fiscal no sistema dentro do prazo\n\n• Recolher impostos devidos sobre suas vendas\n\n• Manter sua contabilidade em dia\n\n• Declarar rendimentos conforme seu regime tributário\n\n⚠️ A Modify não retém impostos, não presta consultoria fiscal e não emite notas em nome do vendedor. Consulte sempre um contador.'
      }
    ]
  },
  {
    id: 'conduct-rules',
    title: 'Regras de Conduta e Sanções',
    icon: 'shield-checkmark-outline',
    items: [
      {
        id: 'prohibited-conduct',
        title: 'Condutas proibidas',
        content: '❌ Fraude: Produtos inexistentes, fotos falsas, manipulação de avaliações\n\n❌ Falsificação: Produtos pirateados, réplicas ou que violem marcas/direitos autorais\n\n❌ Práticas abusivas: Abuso de logística reversa, exploração de bugs, spam\n\n❌ Desvio de vendas: Direcionar clientes para canais externos ou solicitar pagamento fora da plataforma'
      },
      {
        id: 'sanctions',
        title: 'Sanções',
        content: 'Conforme a gravidade, podemos aplicar:\n\n• Advertência\n\n• Remoção de selos\n\n• Suspensão temporária\n\n• Banimento permanente\n\nA Modify avalia cada caso individualmente e pode agir imediatamente para proteger a comunidade.'
      }
    ]
  },
  {
    id: 'support-modify',
    title: 'Suporte Modify',
    icon: 'help-circle-outline',
    items: [
      {
        id: 'support-channels',
        title: 'Canais de atendimento',
        content: 'Estamos aqui para ajudar você a ter sucesso na plataforma!\n\n📧 E-mail\n\ncontato@modifybr.com\n\n🎫 Sistema de tickets\n\nAcesse pelo painel do vendedor - organize suas solicitações por tipo de atendimento\n\n💬 WhatsApp\n\n(21) 98821-9077\n\n⏰ Horário de atendimento\n\nSegunda a sexta, 10h às 18h (horário de Brasília)'
      },
      {
        id: 'company-info',
        title: 'Informações da empresa',
        content: 'MODIFY PLATAFORMA DE MODA E TECNOLOGIA LTDA\n\nCNPJ: 62.671.289/0001-28\n\nAv. Paulista, 1636 - Conj. 4, Pavimento 15\n\nBela Vista, São Paulo/SP - CEP 01310-200'
      }
    ]
  }
];

export default function SellerGuideScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleCategory = (categoryId: string) => {
    if (selectedCategory === categoryId) {
      setSelectedCategory(null);
      setExpandedItems(new Set());
    } else {
      setSelectedCategory(categoryId);
      setExpandedItems(new Set());
    }
  };

  const toggleItem = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  const handleItemPress = (item: GuideItem) => {
    if (item.isExternal && item.externalPath) {
      router.push(item.externalPath as any);
    } else if (item.items && item.items.length > 0) {
      // Se tem sub-itens, apenas expande/colapsa
      toggleItem(item.id);
    } else if (item.content) {
      // Se tem conteúdo direto, expande/colapsa para mostrar embaixo
      toggleItem(item.id);
    }
  };

  // Propriedades para melhor qualidade de renderização de texto
  const textProps = {
    allowFontScaling: true,
    maxFontSizeMultiplier: 1.2,
    ...(Platform.OS === 'android' && { textBreakStrategy: 'highQuality' as const }),
  };

  const renderContentWithIcons = (content: string, fontSize: number = 15, textColor: string = '#FFFFFF') => {
    const lines = content.split('\n');
    return lines.map((line, index) => {
      // Linha vazia
      if (line.trim() === '') {
        return <View key={index} style={{ height: 10 }} />;
      }
      // Linha com bullet point
      if (line.trim().startsWith('•')) {
        const text = line.replace('•', '').trim();
        const squareSize = fontSize * 0.4;
        const lineHeight = fontSize + 6;
        // Calcula o marginTop para centralizar o quadrado na primeira linha
        const marginTop = (lineHeight - squareSize) / 2;
        return (
          <View key={index} style={{ flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start' }}>
            <View style={{ 
              width: squareSize, 
              height: squareSize, 
              backgroundColor: '#e6a57e',
              marginRight: 10,
              marginTop: marginTop
            }} />
            <Text 
              style={{ flex: 1, color: textColor, lineHeight: lineHeight, fontSize, fontWeight: (textColor === '#737373' || textColor === '#171717') ? '700' : '500' }}
              {...textProps}
            >
              {text}
            </Text>
          </View>
        );
      }
      // Linha com lista numerada (1., 2., 3., etc.)
      const numberedMatch = line.trim().match(/^(\d+)\.\s+(.+)$/);
      if (numberedMatch) {
        const [, number, text] = numberedMatch;
        return (
          <View key={index} style={{ flexDirection: 'row', marginBottom: 10, alignItems: 'flex-start' }}>
            <Text 
              style={{ 
                color: textColor, 
                fontSize: fontSize, 
                fontWeight: (textColor === '#737373' || textColor === '#171717') ? '700' : '600',
                marginRight: 8,
                minWidth: 24
              }}
              {...textProps}
            >
              {number}.
            </Text>
            <Text 
              style={{ flex: 1, color: textColor, lineHeight: fontSize + 6, fontSize, fontWeight: (textColor === '#737373' || textColor === '#171717') ? '700' : '500' }}
              {...textProps}
            >
              {text}
            </Text>
          </View>
        );
      }
      // Linha normal
      return (
        <Text 
          key={index} 
          style={{ color: textColor, lineHeight: fontSize + 6, marginBottom: line.trim() ? 6 : 0, fontSize, fontWeight: (textColor === '#737373' || textColor === '#171717') ? '700' : '500' }}
          {...textProps}
        >
          {line}
        </Text>
      );
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-background-surface">
      {/* Header */}
      <View className="bg-background-surface px-2 py-2 border-b border-neutral-200">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mr-2"
          >
            <Image
              source={require("../../../assets/Icons/Icones Principais/Voltar.webp")}
              style={{ 
                width: 32, 
                height: 32,
                tintColor: '#1F2937'
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <View className="flex-row items-center flex-1">
            <Ionicons name="book-outline" size={20} color="#7A8450" />
            <Text 
              className="text-lg font-bold text-text-primary ml-2" 
              style={{ fontWeight: '700' }}
              {...textProps}
            >
              Guia do Vendedor
            </Text>
          </View>
        </View>
      </View>

      {/* Content Area */}
      <View className="flex-1" style={{ width: '100%' }}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          style={{ flex: 1, backgroundColor: '#FAFAFA' }}
          contentContainerStyle={{ 
            paddingBottom: Math.max(insets.bottom, 0) + 16,
          }}
        >
          <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 0 }}>
            {guideData.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <View key={category.id} style={{ marginBottom: 14 }}>
                  {/* Card Principal */}
                  <TouchableOpacity
                    onPress={() => toggleCategory(category.id)}
                    className="rounded-lg"
                    style={{ 
                      padding: 16,
                      backgroundColor: '#e6a57e',
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.25,
                      shadowRadius: 5,
                      elevation: 2
                    }}
                    activeOpacity={0.7}
                  >
                    <View className="flex-row items-center" style={{ minHeight: 40 }}>
                      {category.icon && (
                        <Ionicons 
                          name={category.icon} 
                          size={24} 
                          color="#FFFFFF" 
                          style={{ marginRight: 12 }}
                        />
                      )}
                      <Text 
                        className="text-base font-bold flex-1" 
                        style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '700' }} 
                        numberOfLines={2}
                        {...textProps}
                      >
                        {category.title}
                      </Text>
                      {((category.items && category.items.length > 0) || category.content) && (
                        <Ionicons 
                          name={isSelected ? 'chevron-down' : 'chevron-forward'} 
                          size={22} 
                          color="#FFFFFF" 
                        />
                      )}
                    </View>
                  </TouchableOpacity>

                  {/* Conteúdo direto do card principal - aparece embaixo quando expandido */}
                  {isSelected && category.content && !category.items && (
                    <View className="rounded-lg" style={{ 
                      padding: 16, 
                      marginTop: 10, 
                      marginLeft: 20, 
                      backgroundColor: 'transparent', 
                      borderWidth: 2.5, 
                      borderColor: '#e6a57e'
                    }}>
                      <View className="text-sm">
                        {renderContentWithIcons(category.content, 15, '#171717')}
                      </View>
                    </View>
                  )}


                  {/* Segundo Nível - Aparece embaixo do card principal quando selecionado */}
                  {isSelected && category.items && (
                    <View style={{ marginTop: 10, marginLeft: 20 }}>
                      {category.items.map((item) => (
                        <View key={item.id} style={{ marginBottom: 8 }}>
                          <TouchableOpacity
                            onPress={() => handleItemPress(item)}
                            className="rounded-lg"
                            style={{ 
                              padding: 14,
                              backgroundColor: 'transparent',
                              borderWidth: 2.5,
                              borderColor: '#e6a57e'
                            }}
                            activeOpacity={0.7}
                          >
                            <View className="flex-row items-center">
                              <Text 
                                className="text-base font-semibold flex-1" 
                                style={{ color: '#171717', fontSize: 16, fontWeight: '700' }}
                                {...textProps}
                              >
                                {item.title}
                              </Text>
                              {((item.items && item.items.length > 0) || item.content) && (
                                <Ionicons 
                                  name={expandedItems.has(item.id) ? 'chevron-down' : 'chevron-forward'} 
                                  size={20} 
                                  color="#171717" 
                                />
                              )}
                            </View>
                          </TouchableOpacity>

                          {/* Conteúdo direto - aparece embaixo quando expandido */}
                          {expandedItems.has(item.id) && item.content && (!item.items || item.items.length === 0) && (
                            <View className="rounded-lg" style={{ 
                              padding: 16, 
                              marginTop: 8, 
                              marginLeft: 16, 
                              backgroundColor: 'transparent', 
                              borderWidth: 2.5, 
                              borderColor: '#e6a57e'
                            }}>
                              <View className="text-sm">
                                {renderContentWithIcons(item.content, 15, '#171717')}
                              </View>
                            </View>
                          )}

                          {/* Barra vertical com aviso - apenas para Canais de atendimento em Suporte Modify */}
                          {category.id === 'support-modify' && item.id === 'support-channels' && expandedItems.has(item.id) && (
                            <View style={{ flexDirection: 'row', marginTop: 12, marginBottom: 8, marginLeft: 16, alignItems: 'center' }}>
                              <View style={{ 
                                width: 3, 
                                backgroundColor: '#FFD0B8', 
                                marginRight: 10,
                                borderRadius: 1.5,
                                minHeight: 40,
                                alignSelf: 'stretch'
                              }} />
                              <Text 
                                style={{ 
                                  flex: 1, 
                                  fontSize: 15, 
                                  color: '#404040', 
                                  lineHeight: 22,
                                  fontWeight: '700'
                                }}
                                {...textProps}
                              >
                                Fora do horário comercial, faremos o possível para atender, mas não garantimos resposta imediata.
                              </Text>
                            </View>
                          )}

                          {/* Barra vertical com aviso - apenas para Defeitos em Trocas e Devoluções */}
                          {category.id === 'returns-refunds' && item.id === 'defects' && expandedItems.has(item.id) && (
                            <View style={{ flexDirection: 'row', marginTop: 12, marginBottom: 8, marginLeft: 16, alignItems: 'center' }}>
                              <View style={{ 
                                width: 3, 
                                backgroundColor: '#FFD0B8', 
                                marginRight: 10,
                                borderRadius: 1.5,
                                minHeight: 40,
                                alignSelf: 'stretch'
                              }} />
                              <Text 
                                style={{ 
                                  flex: 1, 
                                  fontSize: 15, 
                                  color: '#404040', 
                                  lineHeight: 22,
                                  fontWeight: '700'
                                }}
                                {...textProps}
                              >
                                Defeitos são direito legal do consumidor. Conteste apenas se tiver certeza de que não há defeito.
                              </Text>
                            </View>
                          )}

                          {/* Barra vertical com dica - apenas para Planos disponíveis em Planos, Comissões e Repasses */}
                          {category.id === 'plans-commissions' && item.id === 'available-plans' && expandedItems.has(item.id) && (
                            <View style={{ flexDirection: 'row', marginTop: 12, marginBottom: 8, marginLeft: 16, alignItems: 'center' }}>
                              <View style={{ 
                                width: 3, 
                                backgroundColor: '#FFD0B8', 
                                marginRight: 10,
                                borderRadius: 1.5,
                                minHeight: 40,
                                alignSelf: 'stretch'
                              }} />
                              <Text 
                                style={{ 
                                  flex: 1, 
                                  fontSize: 15, 
                                  color: '#404040', 
                                  lineHeight: 22,
                                  fontWeight: '700'
                                }}
                                {...textProps}
                              >
                                💡 Você pode fazer upgrade a qualquer momento. Ao mudar de plano, os dias pagos do plano anterior são somados ao novo.
                              </Text>
                            </View>
                          )}

                          {/* Terceiro Nível - Se houver sub-itens */}
                          {expandedItems.has(item.id) && item.items && (
                            <View style={{ marginLeft: 16, marginTop: 8 }}>
                              {item.items.map((subItem) => (
                                <View key={subItem.id} style={{ marginBottom: 8 }}>
                                  <TouchableOpacity
                                    onPress={() => handleItemPress(subItem)}
                                    className="rounded-lg"
                                    style={{ 
                                      padding: 12,
                                      backgroundColor: 'transparent',
                                      borderWidth: 2.5,
                                      borderColor: '#e6a57e'
                                    }}
                                    activeOpacity={0.7}
                                  >
                                    <View className="flex-row items-center">
                                      <Text 
                                        className="text-base font-semibold flex-1" 
                                        style={{ color: '#171717', fontSize: 15, fontWeight: '700' }}
                                        {...textProps}
                                      >
                                        {subItem.title}
                                      </Text>
                                      {((subItem.items && subItem.items.length > 0) || subItem.content) && (
                                        <Ionicons 
                                          name={expandedItems.has(subItem.id) ? 'chevron-down' : 'chevron-forward'} 
                                          size={18} 
                                          color="#171717" 
                                        />
                                      )}
                                    </View>
                                  </TouchableOpacity>
                                  {/* Conteúdo do sub-item - aparece embaixo quando expandido */}
                                  {expandedItems.has(subItem.id) && subItem.content && (!subItem.items || subItem.items.length === 0) && (
                                    <View className="rounded-lg" style={{ 
                                      padding: 12, 
                                      marginTop: 8, 
                                      marginLeft: 16, 
                                      backgroundColor: 'transparent', 
                                      borderWidth: 2.5, 
                                      borderColor: '#e6a57e'
                                    }}>
                                      <View className="text-sm">
                                        {renderContentWithIcons(subItem.content, 15, '#171717')}
                                      </View>
                                    </View>
                                  )}
                                </View>
                              ))}
                            </View>
                          )}
                        </View>
                      ))}
                      {/* Barra vertical com dica - apenas para Configure sua loja */}
                      {category.id === 'setup-store' && isSelected && (
                        <View style={{ flexDirection: 'row', marginTop: 20, marginBottom: 8, alignItems: 'center' }}>
                          <View style={{ 
                            width: 3, 
                            backgroundColor: '#FFD0B8', 
                            marginRight: 10,
                            borderRadius: 1.5,
                            minHeight: 40,
                            alignSelf: 'stretch'
                          }} />
                          <Text 
                            style={{ 
                              flex: 1, 
                              fontSize: 15, 
                              color: '#404040', 
                              lineHeight: 22,
                              fontWeight: '700'
                            }}
                            {...textProps}
                          >
                            Dica: Escolha estilos que realmente definem sua marca. Melhor ser específico do que genérico.
                          </Text>
                        </View>
                      )}
                      {/* Barra vertical com aviso - apenas para Sistema de Qualidade */}
                      {category.id === 'quality-system' && isSelected && (
                        <View style={{ flexDirection: 'row', marginTop: 20, marginBottom: 8, alignItems: 'center' }}>
                          <View style={{ 
                            width: 3, 
                            backgroundColor: '#FFD0B8', 
                            marginRight: 10,
                            borderRadius: 1.5,
                            minHeight: 40,
                            alignSelf: 'stretch'
                          }} />
                          <Text 
                            style={{ 
                              flex: 1, 
                              fontSize: 15, 
                              color: '#404040', 
                              lineHeight: 22,
                              fontWeight: '700'
                            }}
                            {...textProps}
                          >
                            O sistema está em fase beta, e ele poderá mudar conforme feedback.
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
            
            {/* Footer Text */}
            <View style={{ marginTop: 16, marginBottom: 8, paddingHorizontal: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ 
                  width: 3, 
                  backgroundColor: '#FFD0B8', 
                  marginRight: 10,
                  borderRadius: 1.5,
                  minHeight: 40,
                  alignSelf: 'stretch'
                }} />
                <Text 
                  style={{ 
                    flex: 1, 
                    fontSize: 15, 
                    color: '#404040', 
                    lineHeight: 22,
                    fontWeight: '700'
                  }}
                  {...textProps}
                >
                  Este guia cobre o essencial para operar na Modify. Para mais detalhes, consulte os Termos do Vendedor. Qualquer dúvida, estamos aqui para ajudar!
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
