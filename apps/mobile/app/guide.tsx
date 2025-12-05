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
import { useRouter, usePathname } from 'expo-router';
import { useCart } from '../contexts/CartContext';
import { useAuthNavigation } from '../hooks/use-auth-navigation';
import { STORAGE_URLS } from '../utils/storage-utils';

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
    id: 'about',
    title: 'Sobre a Modify',
    icon: 'information-circle-outline',
    items: [
      {
        id: 'who-we-are',
        title: 'Quem somos',
        content: 'A Modify é um marketplace de moda independente.\n\nConectamos você a marcas brasileiras, oferecendo peças exclusivas e uma experiência de compra transparente e confiável.'
      },
      {
        id: 'our-value',
        title: 'Nosso valor para você',
        content: '• Descoberta com curada: encontre criações únicas de marcas independentes.\n\n• Transparência: Temos tags e filtros que explicam sobre o tipo da peça, o caimento e a qualidade, ajudando na comparação e na decisão consciente.\n\n• Informação clara: descrições objetivas para que você saiba exatamente o que está comprando.'
      },
      {
        id: 'principles',
        title: 'Nossos Princípios',
        content: '• Simplicidade e clareza em cada etapa da experiência.\n\n• Respeito ao consumidor: informação honesta e útil.\n\n• Valorização de marcas brasileiras, celebrando criatividade e autenticidade.'
      },
      {
        id: 'company-info',
        title: 'Informações da empresa',
        content: 'MODIFY PLATAFORMA DE MODA E TECNOLOGIA LTDA\n\nCNPJ: 62.671.289/0001-28\n\nAv. Paulista, 1636 - Conj. 4, Pavimento 15\n\nBela Vista, São Paulo/SP - CEP 01310-200'
      }
    ]
  },
  {
    id: 'size-guide',
    title: 'Guia de medidas',
    icon: 'resize-outline',
    items: [
      {
        id: 'how-to-measure',
        title: 'Como medir corretamente',
        content: 'Dicas importantes:\n\nMeça com fita paralela ao chão, sem apertar.\n\nFaça duas medições e use a maior.\n\nMedidas principais:\n\n• Tórax/Busto: fita na parte mais larga, braços relaxados.\n\n• Cintura: parte mais fina do abdômen (próximo ao umbigo).\n\n• Quadril: parte mais larga do quadril/glúteos.\n\n• Ombro a ombro: medida da extremidade de um ombro ao outro, pelas costas.\n\n• Comprimento: do topo do ombro (onde começa a costura da manga) até o comprimento desejado.\n\n• Pescoço (gola): circunferência na base do pescoço; deixe 1 dedo de folga.\n\n• Coxa: circunferência na parte mais larga.\n\n• Comprimento do pé: Com um papel no chão, marque calcanhar→dedão e meça.\n\n• Circunferência do dedo: meça na articulação mais larga.'
      },
      {
        id: 'body-vs-clothing',
        title: 'Medida do corpo x roupa',
        content: '• As tabelas são baseadas no corpo como padrão. Em algumas peças, pode aparecer um complemento de medidas da peça (ex.: comprimento, ombro a ombro) — compare com uma peça sua que sirva bem.'
      },
      {
        id: 'fit',
        title: 'Caimento',
        content: '• Nossas tabelas usam como padrão o caimento "Regular".\n\n• Os vendedores podem a personalizar a tabela para refletir a modelagem real de cada peça.\n\n• Verifique a tag "Elástico" — peças com essa característica oferecem maior conforto e mobilidade.\n\n• Pequenas variações são normais na costura: ±1–2 cm.'
      },
      {
        id: 'visual-guide',
        title: 'Guia visual',
        content: '1. Ombro a ombro\n\n2. Tórax/Busto\n\n3. Cintura\n\n4. Quadril\n\n5. Comprimento'
      }
    ]
  },
  {
    id: 'quality-system',
    title: 'Sistema de qualidade',
    icon: 'pricetag-outline',
    items: [
      {
        id: 'quality-tags',
        title: 'Tags de qualidade',
        items: [
          {
            id: 'tag-types',
            title: 'Tipos de tags',
            content: 'Básico, Qualidade, Premium, Alta Qualidade e Luxo.'
          },
          {
            id: 'tag-definition',
            title: 'O que define a tag?',
            content: 'O vendedor informa até 5 variáveis por peça:\n\n• Material (ex: algodão pima, lyocell, lã merino e poliéster)\n\n• Acabamento (ex: mercerizado, sanforizado, escovado e anti-bolinhas)\n\n• Performance (ex: elástico, impermeável e corta-vento)\n\n• Confecção (ex: costura reforçada, forro e aviamentos)\n\n• Gramatura (GSM/oz) (Impacta qualidade somente em alguns itens)'
          },
          {
            id: 'classification',
            title: 'Classificação por pontuação',
            content: 'Com base nas informações que o vendedor indicar sobre seu produto, ele receberá uma pontuação e uma tag visual equivalente.'
          },
          {
            id: 'transparency',
            title: 'Transparência',
            content: 'Os selos são informativos; a Modify audita periodicamente e pode remover a tag em caso de inconsistência.'
          }
        ]
      },
      {
        id: 'materials',
        title: 'Materiais',
        items: [
          {
            id: 'synthetic',
            title: 'Sintético',
            content: '• Poliéster: Resistente, não amassa e seca rápido. Menos respirável. Ótimo para peças do dia a dia.\n\n• Couro sintético: Visual de couro por menor preço. Fácil de limpar, esquenta mais e respira menos que o couro natural.\n\n• Acrílico: Fibra sintética inspirada na lã. Aquece bem, é leve e acessível. Pode formar bolinhas com o uso.\n\n• Polipropileno: Superleve e seca muito rápido. Usado em segunda pele e peças térmicas.\n\n• Poliamida: Leve, resistente e de secagem rápida. Comum em moda esportiva e lingerie.\n\n• Poliamida 6.6: Versão mais "nobre" do nylon: toque melhor e ótima durabilidade.'
          },
          {
            id: 'regenerated-cellulose',
            title: 'Celulose Regenerada',
            content: '• Acetato: Toque macio e caimento bonito, com brilho discreto. Bom para peças mais arrumadas.\n\n• Viscose: Leve, fresca e com caimento fluido. Ideal para clima quente.\n\n• Lyocell: Toque macio e caimento elegante. Respira bem e é confortável.\n\n• Modal: Muito macio, leve e fresco. Conforto premium para o dia a dia.'
          },
          {
            id: 'natural-vegetal',
            title: 'Natural - vegetal',
            content: '• Algodão Comum: Confortável e respirável. Versátil para o uso diário. Pode amassar e encolher um pouco.\n\n• Algodão Penteado (processo do fio): Algodão mais macio e uniforme que o comum. Conforto melhor e menos bolinhas.\n\n• Cânhamo: Natural, resistente e respirável. Visual rústico; dura muito.\n\n• Algodão Egípcio: Algodão fino de fibras longas: maciez e brilho naturais.\n\n• Algodão Pima: Algodão de fibra longa: muito macio e mais durável que o comum.\n\n• Linho: Fresco, respirável e elegante. Amassa como parte do charme.'
          },
          {
            id: 'natural-animal',
            title: 'Natural - animal',
            content: '• Lã Comum: Esquenta bem e é clássica no frio. Pode pinicar em peles sensíveis.\n\n• Lã Merino: Lã mais macia que a comum. Não pinica, regula bem a temperatura e o suor.\n\n• Couro Legítimo: Durável, respira e cria pátina com o uso. Visual premium clássico.\n\n• Cashmere: Supermacio e muito quente com pouco peso. Sensação de luxo.\n\n• Vicuña: Fibra raríssima e finíssima. Maciez e leveza excepcionais.\n\n• Seda: Brilho natural, toque suave e caimento nobre. Conforto térmico.'
          }
        ]
      },
      {
        id: 'finishes',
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
      }
    ]
  },
  {
    id: 'payment',
    title: 'Pagamentos e parcelas',
    icon: 'card-outline',
    content: '• Aceitamos: Pix, débito e crédito.\n\n• Parcelamento: disponível com juros; as opções aparecem no checkout.'
  },
  {
    id: 'shipping',
    title: 'Frete e entrega',
    icon: 'cube-outline',
    content: '• Frete é cotado na hora; escolha a melhor opção.\n\n• Após aprovado, o vendedor posta em até 7 dias corridos. O rastreamento aparece no pedido assim que a transportadora registra a coleta.'
  },
  {
    id: 'return',
    title: 'Troca ou devolução',
    icon: 'refresh-outline',
    content: 'Como fazer (leva poucos minutos):\n\n1. Abra o pedido e selecione: Devolver/Trocar.\n\n2. Geramos a etiqueta reversa.\n\n3. Poste preferencialmente em até 2 dias corridos após a emissão.\n\n4. Assim que o vendedor receber, fazemos o reembolso no mesmo meio de pagamento ou o vendedor envia a troca.\n\n5. Em caso de reembolso, ele é realizado após a conferência do produto.'
  },
  {
    id: 'common-problems',
    title: 'Problemas comuns',
    icon: 'warning-outline',
    content: '• Chegou danificado: abra o pedido e anexe fotos (produto, embalagem, etiqueta) preferencialmente em até 48h do recebimento.\n\n• Atrasou/extraviou: abra um ticket no pedido; acompanhamos com a transportadora.\n\n• Tamanho não serviu: use o fluxo de Devolução/Troca no pedido (até 7 dias).'
  },
  {
    id: 'buying-tips',
    title: 'Dicas para comprar melhor',
    icon: 'bulb-outline',
    content: '• Utilize nossos filtros para encontrar o que deseja.\n\n• Confira nosso sistema de tags informativas.\n\n• Veja avaliações e fotos de outros clientes.\n\n• Compare frete vs. prazo no checkout.\n\n• Salve suas medidas no perfil para decidir mais rápido.'
  },
  {
    id: 'care-guide',
    title: 'Guia rápido de cuidados',
    icon: 'heart-outline',
    items: [
      {
        id: 'before-washing',
        title: 'Antes de lavar',
        content: '• Separe por cores (brancas / escuras / coloridas).\n\n• Vire do avesso camisetas/jeans/estampas.'
      },
      {
        id: 'washing',
        title: 'Lavagem',
        content: '• Prefira água fria (menos encolhimento e desbotamento).\n\n• Use saco de lavagem para rendas, bordados, paetês e tricôs delicados.\n\n• Feche zíper/velcro para não danificar outras peças.\n\n• Amaciante: evite em têcnicos e toalhas (piora desempenho/absorção).'
      },
      {
        id: 'drying',
        title: 'Secagem',
        content: '• Sombra sempre; sol direto amarela brancos e desbota cores.\n\n• Evite secadora para algodão, viscose, lyocell, lã e seda (podem encolher/deformar).'
      },
      {
        id: 'ironing',
        title: 'Passar/Vapor',
        content: '• Use steamer ou ferro em temperatura mínima; passe do avesso.'
      },
      {
        id: 'pilling',
        title: 'Pilling (bolinhas)',
        content: '• Lave separado de peças ásperas. Se aparecer, use pente anti-pilling.'
      },
      {
        id: 'stains-odors',
        title: 'Manchas & odores',
        content: '• Mancha: aja rápido; enxágue com água fria e use detergente neutro.\n\n• Perfume/desodorante: aplique na pele e espere secar antes de vestir.'
      },
      {
        id: 'material-care',
        title: 'Cuidados por material',
        content: '• Malhas: seque na horizontal; não pendure (deforma).\n\n• Lã / Cashmere: molde úmido, seque na horizontal; guardar dobrado.\n\n• Seda: ferro morno, do avesso, com pano de proteção; vapor leve.\n\n• Jeans: pode soltar tinta nas primeiras lavagens; evite contato com superfícies claras.\n\n• Couro legítimo: se molhar, seque à sombra, longe de calor; hidratar periodicamente.\n\n• Couro sintético (PU/PVC): limpe com pano úmido; evite solventes e calor alto (pode rachar).'
      }
    ]
  },
  {
    id: 'clothing-tips',
    title: 'Dicas rápidas para escolher roupa',
    icon: 'shirt-outline',
    content: '• Calor: linho, viscose, lyocell, modal, algodão claro.\n\n• Frio: lã merino, cashmere, poliamida 6.6.\n\n• Não curte passar: poliéster, acetato ou tecidos "anti-amassado".\n\n• Viagem/mala compacta: poliéster/nylon — secam rápido e amassam pouco.\n\n• Treino/academia: poliamida 6.6 (técnico) + "secagem rápida".\n\n• Praia/piscina: poliamida com elastano (melhor toque/cobertura).\n\n• Alfaiataria leve: linho (mais fresco) ou misturas com viscose.\n\n• Caimento elegante e frio ao toque: lyocell, modal ou seda.\n\n• Evitar transparência: escolha GSM/gramatura maior ou peça forrada.\n\n• Roupas claras/brancas: prefira tecidos mais encorpados ou forrados.\n\n• Alta resistência: cânhamo, algodão pima/egípcio; jeans pesado (>11 oz).\n\n• Tem pets: fuja de malhas muito felpudas; sarjas/denims lisos resistem melhor.\n\n• Acompanha movimentos: elastano (guia: 3–8% em malhas; 1–3% em jeans).\n\n• Menos marcação: malhas encorpadas (GSM alto), crepes e twills com elastano.\n\n• Anti-Atrito: Short segunda pele de poliamida 6.6 ou similar.'
  },
  {
    id: 'support',
    title: 'Suporte',
    icon: 'help-circle-outline',
    content: 'Se precisar de ajuda, fale com a gente:\n\n• Pelo próprio pedido (Ajuda → Abrir ticket).\n\n• Ou por e-mail: contato@modifybr.com (seg-sex, 10h-18h).\n\n• SLA: Tickets e e-mails normalmente são respondidos em até 2 dias úteis.'
  }
];

export default function Guide() {
  const router = useRouter();
  const { items } = useCart();
  const { navigateToCart, navigateToProfile } = useAuthNavigation();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const insets = useSafeAreaInsets();
  
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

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

  const renderVisualGuideLegend = (content: string, fontSize: number = 16, textColor: string = '#171717') => {
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const items: React.ReactElement[] = [];
    const numberedLines = lines.filter(line => line.trim().match(/^\d+\.\s+.+$/));
    
    numberedLines.forEach((line, index) => {
      // Linha com lista numerada (1., 2., 3., etc.)
      const numberedMatch = line.trim().match(/^(\d+)\.\s+(.+)$/);
      if (numberedMatch) {
        const [, number, text] = numberedMatch;
        items.push(
          <View key={index} style={{ flexDirection: 'row', marginBottom: index < numberedLines.length - 1 ? 12 : 0, alignItems: 'center', flexShrink: 1 }}>
            <View style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: '#e6a57e',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 8,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.25,
              shadowRadius: 3,
              elevation: 2,
              flexShrink: 0,
            }}>
              <Text 
                style={{ 
                  color: '#FFFFFF', 
                  fontSize: fontSize - 1, 
                  fontWeight: '700',
                }}
                {...textProps}
              >
                {number}
              </Text>
            </View>
            <Text 
              style={{ 
                flex: 1, 
                flexShrink: 1,
                color: textColor, 
                lineHeight: fontSize + 4, 
                fontSize, 
                fontWeight: '600',
                numberOfLines: 1,
                ellipsizeMode: 'tail',
              }}
              {...textProps}
            >
              {text}
            </Text>
          </View>
        );
      }
    });
    
    return items;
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
            <Ionicons name="arrow-back" size={20} color="#7A8450" />
          </TouchableOpacity>
          <View className="flex-row items-center flex-1">
            <Ionicons name="library-outline" size={20} color="#7A8450" />
            <Text 
              className="text-lg font-bold text-text-primary ml-2" 
              style={{ fontWeight: '700' }}
              {...textProps}
            >
              Guia Modify
            </Text>
          </View>
        </View>
      </View>

      {/* Content Area - Apenas uma coluna agora */}
      <View className="flex-1" style={{ width: '100%' }}>
        {/* Single Column - All content */}
        <ScrollView 
          showsVerticalScrollIndicator={false}
          style={{ flex: 1, backgroundColor: '#FAFAFA' }}
          contentContainerStyle={{ 
            paddingBottom: Math.max(insets.bottom, 0) + 72, // Tab bar height (68px) + minimal padding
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
                    <View className="rounded-lg" style={{ padding: 16, marginTop: 10, marginLeft: 20, backgroundColor: 'transparent', borderWidth: 2.5, borderColor: '#e6a57e' }}>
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
                            <View className="rounded-lg" style={{ padding: 16, marginTop: 8, marginLeft: 16, backgroundColor: 'transparent', borderWidth: 2.5, borderColor: '#e6a57e' }}>
                              {item.id === 'visual-guide' ? (
                                /* Layout horizontal para Guia visual: avatar à esquerda, legenda à direita */
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                                  {/* Avatar com medidas - lado esquerdo (zoom moderado e recorte intermediário) */}
                                  <View style={{ 
                                    width: '52%', 
                                    alignItems: 'center', 
                                    justifyContent: 'flex-start', 
                                    marginRight: 18,
                                    height: 290,
                                    overflow: 'hidden',
                                    borderRadius: 4,
                                    position: 'relative',
                                  }}>
                                    <View style={{
                                      width: 310,
                                      height: 460,
                                      alignItems: 'center',
                                      justifyContent: 'flex-start',
                                    }}>
                                      <Image
                                        source={{ 
                                          uri: 'https://ubbihsxoyvkprmtaqile.supabase.co/storage/v1/object/public/Imagens-Do-App/imagem%20guia%20medidas.webp',
                                          cache: 'force-cache'
                                        }}
                                        style={{
                                          width: '100%',
                                          height: '100%',
                                          resizeMode: 'contain',
                                        }}
                                        resizeMethod="resize"
                                      />
                                    </View>
                                  </View>
                                  {/* Legenda numerada - lado direito */}
                                  <View style={{ flex: 1, justifyContent: 'center', minWidth: 0, paddingRight: 4, height: 290 }}>
                                    {renderVisualGuideLegend(item.content, 14, '#171717')}
                                  </View>
                                </View>
                              ) : (
                                /* Layout normal para outros itens */
                              <View className="text-sm">
                                {renderContentWithIcons(item.content, 15, '#171717')}
                              </View>
                              )}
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
                                    <View className="rounded-lg" style={{ padding: 12, marginTop: 8, marginLeft: 16, backgroundColor: 'transparent', borderWidth: 2.5, borderColor: '#e6a57e' }}>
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
                      {/* Barra vertical com texto - apenas para Guia de medidas */}
                      {category.id === 'size-guide' && (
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
                            Salve suas medidas no perfil para sugestões mais precisas.
                          </Text>
                        </View>
                      )}
                      {/* Barra vertical com texto - apenas para Sistema de qualidade */}
                      {category.id === 'quality-system' && (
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
                      {/* Barra vertical com texto - apenas para Guia rápido de cuidados */}
                      {category.id === 'care-guide' && (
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
                            Sempre siga as regras na etiqueta da roupa.
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                  {/* Barra vertical com texto - apenas para Troca ou devolução (quando tem content direto) */}
                  {isSelected && category.id === 'return' && category.content && !category.items && (
                    <View style={{ flexDirection: 'row', marginTop: 20, marginBottom: 8, marginLeft: 20, alignItems: 'center' }}>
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
                        Depois de 7 dias: se quiser devolver, o frete de envio é por sua conta.
                      </Text>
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
                  Este guia é prático. Para detalhes completos, consulte os{' '}
                  <Text style={{ fontWeight: '700' }} {...textProps}>Termos do Consumidor</Text> no app.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
      
      {/* Tab Bar fixa - Navegação inferior persistente */}
      <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-primary-400 shadow-lg">
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/home")}
        >
          <View className="h-8 items-center justify-center">
            <Image
              source={{ uri: STORAGE_URLS.LOGO_SMALL() }}
              className="w-10 h-10"
              resizeMode="contain"
            />
          </View>
          <Text className={`text-[11px] mt-[2px] ${pathname === '/home' ? 'text-brand-400' : 'text-black'}`}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={() => router.push("/stores")}
        >
          <Ionicons name="search" size={26} color={pathname === '/stores' ? '#E6A57E' : '#000000'} />
          <Text className={`text-[11px] mt-[2px] ${pathname === '/stores' ? 'text-brand-400' : 'text-black'}`}>
            Search
          </Text>
        </TouchableOpacity>
        <View className="items-center flex-1">
          <Ionicons name="library-outline" size={26} color={pathname === '/guide' ? '#E6A57E' : '#000000'} />
          <Text className={`text-[11px] mt-[2px] ${pathname === '/guide' ? 'text-brand-400' : 'text-black'}`}>
            Guia
          </Text>
        </View>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={navigateToCart}
        >
          <View>
            <Ionicons name="cart-outline" size={26} color={pathname === '/cart' ? '#E6A57E' : '#000000'} />
            {cartCount > 0 && (
              <View
                className="absolute -top-2 -right-2 bg-indicator-counter rounded-full min-w-5 h-5 justify-center items-center px-1"
              >
                <Text className="text-white text-xs font-bold">
                  {cartCount}
                </Text>
              </View>
            )}
          </View>
          <Text className={`text-[11px] mt-[2px] ${pathname === '/cart' ? 'text-brand-400' : 'text-black'}`}>Cart</Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="items-center flex-1"
          onPress={navigateToProfile}
        >
          <Ionicons name="person-outline" size={26} color={pathname === '/user' || pathname?.startsWith('/user/') ? '#E6A57E' : '#000000'} />
          <Text className={`text-[11px] mt-[2px] ${pathname === '/user' || pathname?.startsWith('/user/') ? 'text-brand-400' : 'text-black'}`}>
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
