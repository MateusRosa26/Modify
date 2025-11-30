import React, { useState } from 'react';
import { useAuthSupabase } from '../../hooks/use-auth-supabase';
import { 
  ScrollView, 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  Alert,
  Modal,
  ActivityIndicator,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeLayout } from '../../components/SafeLayout';
import { 
  useSupportTickets, 
  useSellerSupportCategories, 
  useCreateSupportTicket,
  useMarkTicketResolved,
  useDeleteTicket,
  SupportTicket,
  SupportCategory
} from '../../hooks/use-support-tickets';
import { TicketCard } from '../../components/TicketCard';
import { Toast } from '../../components/Toast';

// FAQ específico para vendedores
const sellerFaqCategories = [
  {
    id: 'store-setup',
    title: 'Configuração da Loja',
    icon: 'storefront-outline',
    questions: [
      {
        id: '1',
        question: 'Como configurar minha loja pela primeira vez?',
        answer: 'Acesse "Configurações da Loja" no dashboard, preencha as informações básicas, adicione uma foto de perfil e configure seus dados bancários. Complete o processo de verificação para ativar sua loja.'
      },
      {
        id: '2',
        question: 'Como personalizar o visual da minha loja?',
        answer: 'Vá em "Configurações" > "Aparência da Loja" para escolher cores, logo, banner e layout. Você pode personalizar completamente a identidade visual da sua loja.'
      },
      {
        id: '3',
        question: 'Como adicionar informações de contato?',
        answer: 'Em "Configurações" > "Informações de Contato", adicione telefone, email, endereço e horários de funcionamento. Essas informações aparecerão para os clientes.'
      },
      {
        id: '4',
        question: 'Como configurar políticas de devolução?',
        answer: 'Defina suas políticas em "Configurações" > "Políticas da Loja". Configure prazos, condições e responsabilidades para devoluções e trocas.'
      },
      {
        id: '5',
        question: 'Como ativar notificações de vendas?',
        answer: 'Vá em "Configurações" > "Notificações" e ative as notificações de novos pedidos, mensagens de clientes e atualizações importantes.'
      }
    ]
  },
  {
    id: 'products',
    title: 'Gestão de Produtos',
    icon: 'cube-outline',
    questions: [
      {
        id: '6',
        question: 'Como adicionar um novo produto?',
        answer: 'Acesse "Produtos" > "Adicionar Produto", preencha todas as informações obrigatórias, adicione fotos de qualidade e configure preços e estoque. Revise antes de publicar.'
      },
      {
        id: '7',
        question: 'Quantas fotos posso adicionar por produto?',
        answer: 'Você pode adicionar até 10 fotos por produto. Recomendamos pelo menos 3 fotos mostrando diferentes ângulos e detalhes importantes.'
      },
      {
        id: '8',
        question: 'Como gerenciar estoque?',
        answer: 'Em "Produtos" > "Estoque", você pode atualizar quantidades, configurar alertas de estoque baixo e gerenciar variações de tamanho e cor.'
      },
      {
        id: '9',
        question: 'Como criar variações de produto?',
        answer: 'Ao editar um produto, vá em "Variações" e adicione diferentes tamanhos, cores ou estilos. Configure preços e estoque para cada variação.'
      },
      {
        id: '10',
        question: 'Como desativar um produto temporariamente?',
        answer: 'Na lista de produtos, clique no botão de status para alternar entre "Ativo" e "Inativo". Produtos inativos não aparecem para os clientes.'
      },
      {
        id: '11',
        question: 'Como editar informações de um produto?',
        answer: 'Clique no produto desejado na lista e selecione "Editar". Faça as alterações necessárias e salve. As mudanças são aplicadas imediatamente.'
      }
    ]
  },
  {
    id: 'orders',
    title: 'Pedidos e Vendas',
    icon: 'receipt-outline',
    questions: [
      {
        id: '12',
        question: 'Como visualizar meus pedidos?',
        answer: 'Acesse "Pedidos" no dashboard para ver todos os pedidos recebidos. Use os filtros para encontrar pedidos específicos por status ou período.'
      },
      {
        id: '13',
        question: 'Como atualizar o status de um pedido?',
        answer: 'Clique no pedido desejado e selecione o novo status: "Confirmado", "Em Produção", "Enviado" ou "Entregue". O cliente será notificado automaticamente.'
      },
      {
        id: '14',
        question: 'Como adicionar código de rastreamento?',
        answer: 'Ao marcar um pedido como "Enviado", adicione o código de rastreamento fornecido pela transportadora. O cliente receberá as informações de rastreamento.'
      },
      {
        id: '15',
        question: 'Como cancelar um pedido?',
        answer: 'Selecione o pedido e clique em "Cancelar". Explique o motivo do cancelamento. O cliente será notificado e o reembolso será processado automaticamente.'
      },
      {
        id: '16',
        question: 'Como imprimir etiquetas de envio?',
        answer: 'Na lista de pedidos, selecione os pedidos desejados e clique em "Imprimir Etiquetas". As etiquetas serão geradas no formato da transportadora escolhida.'
      },
      {
        id: '17',
        question: 'Como visualizar relatórios de vendas?',
        answer: 'Acesse "Analytics" > "Vendas" para ver relatórios detalhados de vendas, produtos mais vendidos, receita por período e outros dados importantes.'
      }
    ]
  },
  {
    id: 'payments',
    title: 'Pagamentos e Comissões',
    icon: 'card-outline',
    questions: [
      {
        id: '18',
        question: 'Como funciona o sistema de pagamentos?',
        answer: 'Os pagamentos dos clientes são processados pela plataforma. Após a entrega confirmada, o valor (menos comissão) é transferido para sua conta em até 7 dias úteis.'
      },
      {
        id: '19',
        question: 'Qual é a comissão da plataforma?',
        answer: 'A comissão varia de 8% a 15% dependendo do seu plano e volume de vendas. Consulte "Pricing" para ver os detalhes da sua comissão atual.'
      },
      {
        id: '20',
        question: 'Como configurar dados bancários?',
        answer: 'Vá em "Configurações" > "Dados Bancários" e adicione sua conta corrente ou poupança. Os dados são criptografados e seguros.'
      },
      {
        id: '21',
        question: 'Quando recebo o pagamento das vendas?',
        answer: 'O pagamento é liberado 7 dias após a confirmação de entrega pelo cliente. Você recebe um email de confirmação quando o valor é transferido.'
      },
      {
        id: '22',
        question: 'Como visualizar histórico de pagamentos?',
        answer: 'Acesse "Financeiro" > "Histórico de Pagamentos" para ver todos os repasses recebidos, comissões descontadas e saldo atual.'
      },
      {
        id: '23',
        question: 'Posso alterar o preço de um produto?',
        answer: 'Sim, você pode alterar preços a qualquer momento em "Produtos" > "Editar". Lembre-se de que mudanças de preço não afetam pedidos já confirmados.'
      }
    ]
  },
  {
    id: 'marketing',
    title: 'Marketing e Promoções',
    icon: 'megaphone-outline',
    questions: [
      {
        id: '24',
        question: 'Como criar promoções?',
        answer: 'Acesse "Marketing" > "Promoções" para criar descontos por porcentagem ou valor fixo. Configure período de validade e produtos elegíveis.'
      },
      {
        id: '25',
        question: 'Como usar cupons de desconto?',
        answer: 'Crie códigos promocionais em "Marketing" > "Cupons". Defina valor, validade e condições de uso. Compartilhe com seus clientes.'
      },
      {
        id: '26',
        question: 'Como promover produtos em destaque?',
        answer: 'Marque produtos como "Destaque" na edição do produto. Eles aparecerão em posições privilegiadas na busca e na home.'
      },
      {
        id: '27',
        question: 'Como acompanhar performance de marketing?',
        answer: 'Use "Analytics" > "Marketing" para ver conversões, cliques em promoções e ROI das suas campanhas promocionais.'
      },
      {
        id: '28',
        question: 'Posso fazer parcerias com influenciadores?',
        answer: 'Sim! Entre em contato conosco via suporte para discutir programas de parceria e códigos especiais para influenciadores.'
      }
    ]
  },
  {
    id: 'technical',
    title: 'Suporte Técnico',
    icon: 'bug-outline',
    questions: [
      {
        id: '29',
        question: 'O dashboard está lento, o que fazer?',
        answer: 'Limpe o cache do navegador, verifique sua conexão com a internet e tente novamente. Se persistir, entre em contato conosco.'
      },
      {
        id: '30',
        question: 'Não consigo fazer upload de fotos, como resolver?',
        answer: 'Verifique se as imagens estão nos formatos aceitos (JPG, PNG) e com tamanho máximo de 5MB. Tente redimensionar as imagens se necessário.'
      },
      {
        id: '31',
        question: 'Como exportar dados da minha loja?',
        answer: 'Acesse "Configurações" > "Exportar Dados" para baixar relatórios de vendas, produtos e clientes em formato Excel ou CSV.'
      },
      {
        id: '32',
        question: 'Como integrar com sistemas externos?',
        answer: 'Entre em contato conosco via suporte para discutir integrações com ERPs, sistemas de estoque ou outras ferramentas que você utiliza.'
      }
    ]
  }
];

// Categorias de tickets específicas para vendedores
const sellerTicketCategories = [
  { id: 'store-setup', title: 'Configuração da Loja', icon: 'storefront-outline' },
  { id: 'products', title: 'Gestão de Produtos', icon: 'cube-outline' },
  { id: 'orders', title: 'Pedidos e Vendas', icon: 'receipt-outline' },
  { id: 'payments', title: 'Pagamentos', icon: 'card-outline' },
  { id: 'marketing', title: 'Marketing', icon: 'megaphone-outline' },
  { id: 'technical', title: 'Problemas Técnicos', icon: 'bug-outline' },
  { id: 'other', title: 'Outros', icon: 'help-circle-outline' }
];

export default function SellerSupportPage() {
  const router = useRouter();
  const { user } = useAuthSupabase();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketData, setTicketData] = useState({
    category: '',
    subject: '',
    description: '',
    orderId: ''
  });
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
  }>({
    visible: false,
    message: '',
    type: 'success'
  });

  // Hooks do Supabase
  const { data: tickets = [], isLoading: ticketsLoading, error: ticketsError } = useSupportTickets();
  const { data: categories = [], isLoading: categoriesLoading } = useSellerSupportCategories();
  const createTicketMutation = useCreateSupportTicket();
  const markResolvedMutation = useMarkTicketResolved();
  const deleteTicketMutation = useDeleteTicket();

  // Filtrar perguntas baseado na busca
  const filteredQuestions = sellerFaqCategories.flatMap(category => 
    category.questions.filter(question => 
      question.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  // Dados do vendedor para o ticket
  const sellerData = {
    name: user?.name || 'Vendedor',
    email: user?.email || '',
    phone: user?.phone || '',
    storeName: 'Minha Loja' // Será preenchido com dados reais quando implementarmos
  };

  const handleCreateTicket = async () => {
    if (!ticketData.category || !ticketData.subject || !ticketData.description) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      await createTicketMutation.mutateAsync({
        category_id: ticketData.category,
        subject: ticketData.subject,
        description: ticketData.description,
        order_id: ticketData.orderId || undefined,
        priority: 'medium'
      });

      Alert.alert(
        'Ticket Criado',
        'Seu ticket foi criado com sucesso! Você receberá uma confirmação por email.',
        [{ text: 'OK', onPress: () => {
          setShowTicketModal(false);
          setTicketData({ category: '', subject: '', description: '', orderId: '' });
        }}]
      );
    } catch (error) {
      console.error('Erro ao criar ticket:', error);
      Alert.alert('Erro', 'Não foi possível criar o ticket. Tente novamente.');
    }
  };

  const handleMarkResolved = async (ticketId: string) => {
    console.log('🎯 Marcando ticket como resolvido:', ticketId);
    try {
      await markResolvedMutation.mutateAsync(ticketId);
      console.log('✅ Ticket marcado como resolvido com sucesso');
      setToast({
        visible: true,
        message: 'Ticket marcado como resolvido!',
        type: 'success'
      });
    } catch (error) {
      console.error('❌ Erro ao marcar ticket como resolvido:', error);
      setToast({
        visible: true,
        message: 'Erro ao marcar ticket como resolvido. Tente novamente.',
        type: 'error'
      });
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    console.log('🗑️ Deletando ticket:', ticketId);
    try {
      await deleteTicketMutation.mutateAsync(ticketId);
      console.log('✅ Ticket deletado com sucesso');
      setToast({
        visible: true,
        message: 'Ticket deletado com sucesso!',
        type: 'success'
      });
    } catch (error) {
      console.error('❌ Erro ao deletar ticket:', error);
      setToast({
        visible: true,
        message: 'Erro ao deletar ticket. Tente novamente.',
        type: 'error'
      });
    }
  };

  return (
    <SafeLayout className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-5 pt-4 pb-6">
          <View className="flex-row items-center mb-2">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="mr-4"
            >
              <Image
                source={require("../../assets/Icons/Icones Principais/Voltar.webp")}
                style={{ 
                  width: 32, 
                  height: 32,
                  tintColor: '#1F2937'
                }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-text-primary">
              Suporte para Vendedores
            </Text>
          </View>
          <Text className="text-text-secondary">
            Encontre respostas rápidas ou entre em contato conosco
          </Text>
        </View>


        {/* Busca FAQ */}
        <View className="px-5 mb-6">
          <View className="bg-background-surface rounded-xl p-4 border border-neutral-200">
            <View className="flex-row items-center">
              <Ionicons name="search" size={20} color="#737373" />
              <TextInput
                className="flex-1 ml-3 text-text-primary"
                placeholder="Como posso te ajudar hoje?"
                placeholderTextColor="#737373"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
        </View>

        {/* FAQ Categories */}
        <View className="px-5 mb-6">
          <Text className="text-lg font-semibold text-text-primary mb-4">
            Perguntas Frequentes
          </Text>
          
          {/* Mostrar resultados da busca */}
          {searchQuery && filteredQuestions.length > 0 && (
            <View className="mb-4">
              <Text className="text-sm text-text-secondary mb-3">
                Resultados para "{searchQuery}" ({filteredQuestions.length} encontrados)
              </Text>
              {filteredQuestions.map((question) => (
                <View key={question.id} className="mb-3 bg-background-surface rounded-xl border border-neutral-200">
                  <TouchableOpacity
                    onPress={() => setExpandedQuestion(
                      expandedQuestion === question.id ? null : question.id
                    )}
                    className="p-4"
                  >
                    <View className="flex-row items-center justify-between">
                      <Text className="text-text-primary font-medium flex-1 mr-3">
                        {question.question}
                      </Text>
                      <Ionicons 
                        name={expandedQuestion === question.id ? 'chevron-up' : 'chevron-down'} 
                        size={16} 
                        color="#737373" 
                      />
                    </View>
                    
                    {expandedQuestion === question.id && (
                      <Text className="text-text-secondary mt-2 leading-5">
                        {question.answer}
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Mostrar mensagem se não encontrar resultados */}
          {searchQuery && filteredQuestions.length === 0 && (
            <View className="mb-4 bg-neutral-50 rounded-xl p-4">
              <Text className="text-text-secondary text-center">
                Nenhum resultado encontrado para "{searchQuery}"
              </Text>
              <Text className="text-text-secondary text-center text-sm mt-1">
                Tente usar palavras-chave diferentes ou entre em contato conosco
              </Text>
            </View>
          )}

          {/* Mostrar categorias normais quando não há busca */}
          {!searchQuery && sellerFaqCategories.map((category) => (
            <View key={category.id} className="mb-4">
              <TouchableOpacity
                onPress={() => setSelectedCategory(
                  selectedCategory === category.id ? null : category.id
                )}
                className="flex-row items-center justify-between p-4 bg-background-surface rounded-xl border border-neutral-200"
              >
                <View className="flex-row items-center">
                  <Ionicons name={category.icon as any} size={24} color="#FFA368" />
                  <Text className="text-text-primary font-medium ml-3">
                    {category.title}
                  </Text>
                </View>
                <Ionicons 
                  name={selectedCategory === category.id ? 'chevron-up' : 'chevron-down'} 
                  size={20} 
                  color="#737373" 
                />
              </TouchableOpacity>

              {selectedCategory === category.id && (
                <View className="mt-2 bg-background-surface rounded-xl border border-neutral-200">
                  {category.questions.map((question) => (
                    <TouchableOpacity
                      key={question.id}
                      onPress={() => setExpandedQuestion(
                        expandedQuestion === question.id ? null : question.id
                      )}
                      className="p-4 border-b border-neutral-100 last:border-b-0"
                    >
                      <View className="flex-row items-center justify-between">
                        <Text className="text-text-primary font-medium flex-1 mr-3">
                          {question.question}
                        </Text>
                        <Ionicons 
                          name={expandedQuestion === question.id ? 'chevron-up' : 'chevron-down'} 
                          size={16} 
                          color="#737373" 
                        />
                      </View>
                      
                      {expandedQuestion === question.id && (
                        <Text className="text-text-secondary mt-2 leading-5">
                          {question.answer}
                        </Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          ))}
        </View>

        {/* Meus Tickets Section */}
        <View className="px-5 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-text-primary">
              Meus Tickets de Suporte
            </Text>
            <TouchableOpacity
              onPress={() => router.push('/all-tickets')}
              className="flex-row items-center bg-cta px-3 py-2 rounded-full"
            >
              <Ionicons name="list-outline" size={16} color="white" />
              <Text className="text-white font-medium text-sm ml-1">
                Ver Todos
              </Text>
            </TouchableOpacity>
          </View>

          {ticketsLoading ? (
            <View className="bg-neutral-50 rounded-xl p-6 items-center">
              <ActivityIndicator size="large" color="#FFA368" />
              <Text className="text-text-muted mt-2">Carregando tickets...</Text>
            </View>
          ) : ticketsError ? (
            <View className="bg-red-50 rounded-xl p-6 items-center">
              <Ionicons name="alert-circle-outline" size={32} color="#EF4444" />
              <Text className="text-red-600 font-medium mt-2">Erro ao carregar tickets</Text>
              <Text className="text-red-500 text-sm text-center mt-1">
                Tente novamente mais tarde
              </Text>
            </View>
          ) : tickets.length === 0 ? (
            <View className="bg-neutral-50 rounded-xl p-6 items-center">
              <View className="w-16 h-16 bg-neutral-200 rounded-full items-center justify-center mb-4">
                <Ionicons name="ticket-outline" size={32} color="#737373" />
              </View>
              <Text className="text-lg font-semibold text-text-primary mb-2">
                Nenhum ticket encontrado
              </Text>
              <Text className="text-text-muted text-center mb-4">
                Você ainda não criou nenhum ticket de suporte.
              </Text>
              <TouchableOpacity 
                onPress={() => setShowTicketModal(true)}
                className="bg-cta px-6 py-3 rounded-full"
              >
                <Text className="text-white font-medium">
                  Criar Novo Ticket
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="space-y-3">
              {tickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onMarkResolved={handleMarkResolved}
                  onDelete={handleDeleteTicket}
                  showActions={true}
                />
              ))}
              
              <TouchableOpacity 
                onPress={() => setShowTicketModal(true)}
                className="bg-cta px-6 py-3 rounded-full items-center mt-4"
              >
                <Text className="text-white font-medium">
                  Criar Novo Ticket
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>


      </ScrollView>

      {/* Modal de Criação de Ticket */}
      <Modal
        visible={showTicketModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeLayout className="flex-1 bg-background">
          <View className="flex-row items-center justify-between p-5 border-b border-neutral-200">
            <TouchableOpacity onPress={() => setShowTicketModal(false)}>
              <Ionicons name="close" size={24} color="#737373" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-text-primary">
              Novo Ticket
            </Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView className="flex-1 p-5">
            {/* Dados do Vendedor */}
            <View className="bg-neutral-50 rounded-xl p-4 mb-6">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Seus dados (preenchidos automaticamente)
              </Text>
              <Text className="text-text-primary font-medium">{sellerData.name}</Text>
              <Text className="text-text-secondary">{sellerData.email}</Text>
              <Text className="text-text-secondary">{sellerData.phone}</Text>
            </View>

            {/* Categoria */}
            <View className="mb-6">
              <Text className="text-text-primary font-medium mb-3">
                Categoria *
              </Text>
              {categoriesLoading ? (
                <View className="flex-row items-center justify-center py-4">
                  <ActivityIndicator size="small" color="#FFA368" />
                  <Text className="text-text-muted ml-2">Carregando categorias...</Text>
                </View>
              ) : (
                <View className="flex-row flex-wrap">
                  {categories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      onPress={() => setTicketData({...ticketData, category: category.id})}
                      className={`flex-row items-center px-4 py-2 rounded-full mr-2 mb-2 border ${
                        ticketData.category === category.id 
                          ? 'bg-brand-100 border-brand-300' 
                          : 'bg-background-surface border-neutral-200'
                      }`}
                    >
                      <Ionicons 
                        name={category.icon as any} 
                        size={16} 
                        color={ticketData.category === category.id ? '#FFA368' : '#737373'} 
                      />
                      <Text className={`ml-2 text-sm ${
                        ticketData.category === category.id 
                          ? 'text-brand-600 font-medium' 
                          : 'text-text-secondary'
                      }`}>
                        {category.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Assunto */}
            <View className="mb-6">
              <Text className="text-text-primary font-medium mb-3">
                Assunto *
              </Text>
              <TextInput
                className="bg-background-surface rounded-xl p-4 border border-neutral-200 text-text-primary"
                placeholder="Descreva brevemente o problema"
                placeholderTextColor="#737373"
                value={ticketData.subject}
                onChangeText={(text) => setTicketData({...ticketData, subject: text})}
              />
            </View>

            {/* Descrição */}
            <View className="mb-8">
              <Text className="text-text-primary font-medium mb-3">
                Descrição *
              </Text>
              <TextInput
                className="bg-background-surface rounded-xl p-4 border border-neutral-200 text-text-primary"
                placeholder="Descreva detalhadamente o problema"
                placeholderTextColor="#737373"
                multiline
                numberOfLines={4}
                value={ticketData.description}
                onChangeText={(text) => setTicketData({...ticketData, description: text})}
              />
            </View>

            {/* Informação sobre resposta por email */}
            <View className="bg-blue-50 rounded-xl p-4 mb-6">
              <View className="flex-row items-start">
                <Ionicons name="mail-outline" size={20} color="#3B82F6" />
                <View className="flex-1 ml-3">
                  <Text className="text-blue-800 font-medium text-sm mb-1">
                    Resposta por Email
                  </Text>
                  <Text className="text-blue-700 text-sm leading-5">
                    Você receberá a resposta do nosso suporte no email cadastrado: {user?.email || 'seu email'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Botão de Envio */}
            <TouchableOpacity
              onPress={handleCreateTicket}
              disabled={createTicketMutation.isPending}
              className={`py-4 rounded-xl items-center ${
                createTicketMutation.isPending ? 'bg-gray-400' : 'bg-cta'
              }`}
            >
              {createTicketMutation.isPending ? (
                <View className="flex-row items-center">
                  <ActivityIndicator size="small" color="white" />
                  <Text className="text-white font-semibold text-lg ml-2">
                    Enviando...
                  </Text>
                </View>
              ) : (
                <Text className="text-white font-semibold text-lg">
                  Enviar Ticket
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </SafeLayout>
      </Modal>

      {/* Toast */}
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
    </SafeLayout>
  );
}
