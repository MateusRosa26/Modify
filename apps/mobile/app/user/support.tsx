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
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeLayout } from '../../components/SafeLayout';
// Removido useAuth - usando apenas Supabase
import { 
  useSupportTickets, 
  useUserSupportCategories, 
  useCreateSupportTicket,
  useMarkTicketResolved,
  useDeleteTicket,
  SupportTicket,
  SupportCategory
} from '../../hooks/use-support-tickets';
import { TicketCard } from '../../components/TicketCard';
import { Toast } from '../../components/Toast';
import { useOrders } from '../../hooks/use-orders-support';

// Dados do FAQ
const faqCategories = [
  {
    id: 'account',
    title: 'Conta e Perfil',
    icon: 'person-outline',
    questions: [
      {
        id: '1',
        question: 'Como criar uma conta na Modify?',
        answer: 'Clique em "Criar Conta" na tela inicial, preencha seus dados pessoais, confirme seu email e pronto! Sua conta será criada instantaneamente.'
      },
      {
        id: '2',
        question: 'Como alterar meus dados pessoais?',
        answer: 'Acesse "Meu Perfil" > "Editar Dados" e faça as alterações necessárias. As mudanças são salvas automaticamente e você receberá uma confirmação por email.'
      },
      {
        id: '3',
        question: 'Esqueci minha senha, como recuperar?',
        answer: 'Na tela de login, clique em "Esqueci minha senha", digite seu email e siga as instruções enviadas. O link de recuperação é válido por 24 horas.'
      },
      {
        id: '4',
        question: 'Como alterar minha senha?',
        answer: 'Vá em "Meu Perfil" > "Segurança" > "Alterar Senha". Digite sua senha atual e a nova senha. A alteração é imediata.'
      },
      {
        id: '5',
        question: 'Posso ter mais de um endereço cadastrado?',
        answer: 'Sim! Você pode cadastrar múltiplos endereços em "Meu Perfil" > "Endereços". Escolha qual usar na hora do checkout.'
      },
      {
        id: '6',
        question: 'Como excluir minha conta?',
        answer: 'Entre em contato conosco via ticket de suporte. O processo de exclusão leva até 7 dias úteis e todos os seus dados serão removidos permanentemente.'
      }
    ]
  },
  {
    id: 'orders',
    title: 'Pedidos e Entrega',
    icon: 'bag-outline',
    questions: [
      {
        id: '7',
        question: 'Como rastrear meu pedido?',
        answer: 'Acesse "Meus Pedidos" e clique no pedido desejado. Você verá o status atual, código de rastreamento e histórico completo de movimentação.'
      },
      {
        id: '8',
        question: 'Quanto tempo demora para entregar?',
        answer: 'Produtos prontos: 3-5 dias úteis. Produtos sob medida: 7-15 dias úteis. Produtos customizados: 15-30 dias úteis. O prazo exato aparece na página do produto.'
      },
      {
        id: '9',
        question: 'Posso alterar o endereço de entrega?',
        answer: 'Sim, mas apenas antes do pedido ser enviado. Acesse "Meus Pedidos" > "Alterar Endereço" ou entre em contato via suporte.'
      },
      {
        id: '10',
        question: 'O que significa cada status do pedido?',
        answer: 'Pendente: Aguardando pagamento. Confirmado: Pagamento aprovado. Em produção: Produto sendo feito. Enviado: A caminho. Entregue: Recebido. Cancelado: Cancelado.'
      },
      {
        id: '11',
        question: 'Posso cancelar meu pedido?',
        answer: 'Sim, mas apenas se ainda não foi enviado. Acesse "Meus Pedidos" > "Cancelar Pedido". O reembolso é processado em até 5 dias úteis.'
      },
      {
        id: '12',
        question: 'Não recebi meu pedido, o que fazer?',
        answer: 'Primeiro, verifique o código de rastreamento. Se passou do prazo, entre em contato conosco via suporte com o número do pedido.'
      }
    ]
  },
  {
    id: 'payments',
    title: 'Pagamentos',
    icon: 'card-outline',
    questions: [
      {
        id: '13',
        question: 'Quais formas de pagamento aceitas?',
        answer: 'Aceitamos cartão de crédito (Visa, Mastercard, Elo), cartão de débito, PIX, boleto bancário e PayPal. Todos os pagamentos são processados com segurança.'
      },
      {
        id: '14',
        question: 'Como funciona o PIX?',
        answer: 'O PIX é processado instantaneamente. Após a confirmação, seu pedido é liberado para produção imediatamente. Você recebe um comprovante por email.'
      },
      {
        id: '15',
        question: 'Posso parcelar no cartão?',
        answer: 'Sim! Oferecemos parcelamento em até 12x sem juros no cartão de crédito para compras acima de R$ 100. O valor da parcela aparece na tela de checkout.'
      },
      {
        id: '16',
        question: 'Meu pagamento foi recusado, o que fazer?',
        answer: 'Verifique se os dados do cartão estão corretos, se há limite disponível e se o cartão está ativo. Tente novamente ou use outra forma de pagamento.'
      },
      {
        id: '17',
        question: 'É seguro comprar na Modify?',
        answer: 'Sim! Utilizamos criptografia SSL e não armazenamos dados do cartão. Todas as transações são processadas por empresas certificadas de segurança.'
      },
      {
        id: '18',
        question: 'Posso pagar com boleto?',
        answer: 'Sim! O boleto é gerado na hora e vence em 3 dias. Após o pagamento, a confirmação pode levar até 2 dias úteis para processar.'
      }
    ]
  },
  {
    id: 'returns',
    title: 'Devoluções e Trocas',
    icon: 'return-up-back-outline',
    questions: [
      {
        id: '19',
        question: 'Posso devolver um produto?',
        answer: 'Sim! Você tem até 7 dias após o recebimento para solicitar a devolução. O produto deve estar em perfeito estado, com etiquetas e embalagem originais.'
      },
      {
        id: '20',
        question: 'Como solicitar uma devolução?',
        answer: 'Acesse "Meus Pedidos" > Selecione o pedido > "Solicitar Devolução". Preencha o motivo e aguarde a aprovação. Você receberá uma etiqueta de postagem.'
      },
      {
        id: '21',
        question: 'Quanto tempo demora o reembolso?',
        answer: 'O reembolso é processado em até 5 dias úteis após o recebimento do produto devolvido. O valor volta para a forma de pagamento original.'
      },
      {
        id: '22',
        question: 'Posso trocar por outro produto?',
        answer: 'Sim! Selecione "Trocar Produto" em vez de devolução. Você pode escolher outro produto do mesmo vendedor ou receber crédito na conta.'
      },
      {
        id: '23',
        question: 'Quem paga o frete da devolução?',
        answer: 'Se o produto tiver defeito ou não corresponder à descrição, nós pagamos. Se for arrependimento, o frete fica por conta do cliente.'
      },
      {
        id: '24',
        question: 'Produtos personalizados podem ser devolvidos?',
        answer: 'Produtos feitos sob medida não podem ser devolvidos por arrependimento, apenas por defeitos de fabricação ou não conformidade com o pedido.'
      }
    ]
  },
  {
    id: 'technical',
    title: 'Problemas Técnicos',
    icon: 'bug-outline',
    questions: [
      {
        id: '25',
        question: 'O app está travando, o que fazer?',
        answer: 'Feche e reabra o app. Se persistir, desinstale e reinstale. Verifique se há atualizações disponíveis na loja de aplicativos.'
      },
      {
        id: '26',
        question: 'Não consigo fazer login, o que pode ser?',
        answer: 'Verifique se o email e senha estão corretos. Se esqueceu a senha, use a recuperação. Se o problema persistir, entre em contato conosco.'
      },
      {
        id: '27',
        question: 'As imagens não carregam, como resolver?',
        answer: 'Verifique sua conexão com a internet. Se estiver usando dados móveis, tente conectar no Wi-Fi. Limpe o cache do app nas configurações.'
      },
      {
        id: '28',
        question: 'Não recebo notificações, como ativar?',
        answer: 'Vá em "Configurações" > "Notificações" e ative as permissões. Verifique também as configurações do seu dispositivo.'
      }
    ]
  }
];

// Categorias de tickets
const ticketCategories = [
  { id: 'account', title: 'Conta e Perfil', icon: 'person-outline' },
  { id: 'orders', title: 'Pedidos e Entrega', icon: 'bag-outline' },
  { id: 'payments', title: 'Pagamentos', icon: 'card-outline' },
  { id: 'returns', title: 'Devoluções', icon: 'return-up-back-outline' },
  { id: 'technical', title: 'Problemas Técnicos', icon: 'bug-outline' },
  { id: 'other', title: 'Outros', icon: 'help-circle-outline' }
];

export default function SupportPage() {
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
  const { data: categories = [], isLoading: categoriesLoading } = useUserSupportCategories();
  const { data: orders = [], isLoading: ordersLoading } = useOrders();
  const createTicketMutation = useCreateSupportTicket();
  const markResolvedMutation = useMarkTicketResolved();
  const deleteTicketMutation = useDeleteTicket();

  // Encontrar a categoria de Devoluções e criar opção de Troca
  const returnsCategory = categories.find(cat => 
    cat.name.toLowerCase().includes('devolu') || 
    cat.name.toLowerCase().includes('retorno') ||
    cat.name.toLowerCase() === 'devoluções'
  );

  // Adicionar opção de Troca junto com as categorias do banco
  const allCategories = returnsCategory ? [
    ...categories,
    {
      id: 'exchange', // ID especial para troca
      name: 'Troca',
      icon: 'swap-horizontal-outline',
      description: 'Trocar produto',
      is_active: true,
      sort_order: 999,
      created_at: '',
      updated_at: ''
    } as typeof categories[0]
  ] : categories;

  // Filtrar perguntas baseado na busca
  const filteredQuestions = faqCategories.flatMap(category => 
    category.questions.filter(question => 
      question.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  // Dados do usuário para o ticket
  const userData = {
    name: user?.email?.split('@')[0] || 'Usuário',
    email: user?.email || '',
    phone: '', // Será preenchido do perfil se necessário
    recentOrders: [] // Será preenchido com dados reais quando implementarmos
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
          <View className="flex-row items-center justify-between mb-2">
            <TouchableOpacity 
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#1F2937" />
            </TouchableOpacity>
            <View className="flex-1 items-center">
              <Text className="text-2xl font-bold text-text-primary">
                Suporte
              </Text>
            </View>
            <View style={{ width: 24 }} />
          </View>
          <View className="flex-row items-center justify-between">
            <View style={{ width: 24 }} />
            <View className="flex-1 items-center">
              <Text className="text-text-secondary text-center">
                Encontre respostas rápidas ou entre em contato conosco
              </Text>
            </View>
            <View style={{ width: 24 }} />
          </View>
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
          {!searchQuery && faqCategories.map((category) => (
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
              Meus Tickets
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
            {/* Dados do Usuário */}
            <View className="bg-neutral-50 rounded-xl p-4 mb-6">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Seus dados (preenchidos automaticamente)
              </Text>
              <Text className="text-text-primary font-medium">{userData.name}</Text>
              <Text className="text-text-secondary">{userData.email}</Text>
              <Text className="text-text-secondary">{userData.phone}</Text>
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
                  {allCategories.map((category) => {
                    // Verificar se esta categoria está selecionada
                    const isSelected = category.id === 'exchange' 
                      ? (ticketData.subject === 'Solicitação de Troca' && ticketData.category === returnsCategory?.id)
                      : (ticketData.category === category.id && 
                         // Se for a categoria de devoluções, só está selecionada se o assunto NÃO for "Solicitação de Troca"
                         (category.id !== returnsCategory?.id || ticketData.subject !== 'Solicitação de Troca'));
                    
                    return (
                      <TouchableOpacity
                        key={category.id}
                        onPress={() => {
                          // Se clicar na mesma categoria selecionada, desseleciona
                          if (isSelected) {
                            setTicketData({
                              ...ticketData,
                              category: '',
                              subject: ticketData.subject === 'Solicitação de Troca' ? '' : ticketData.subject
                            });
                          } else {
                            // Se for troca, usar a categoria de devoluções mas com assunto pré-preenchido
                            if (category.id === 'exchange' && returnsCategory) {
                              setTicketData({
                                ...ticketData,
                                category: returnsCategory.id,
                                subject: 'Solicitação de Troca'
                              });
                            } else {
                              // Limpar assunto se estava preenchido com "Solicitação de Troca" e definir nova categoria
                              // Também limpar se estiver selecionando a categoria de devoluções diretamente
                              const newSubject = (ticketData.subject === 'Solicitação de Troca' || 
                                                 (returnsCategory && category.id === returnsCategory.id)) 
                                ? '' 
                                : ticketData.subject;
                              setTicketData({
                                ...ticketData,
                                category: category.id,
                                subject: newSubject
                              });
                            }
                          }
                        }}
                        className={`flex-row items-center px-4 py-2 rounded-full mr-2 mb-2 border ${
                          isSelected
                            ? 'bg-brand-100 border-brand-300' 
                            : 'bg-background-surface border-neutral-200'
                        }`}
                      >
                        <Ionicons 
                          name={category.icon as any} 
                          size={16} 
                          color={isSelected ? '#FFA368' : '#737373'} 
                        />
                        <Text className={`ml-2 text-sm ${
                          isSelected
                            ? 'text-brand-600 font-medium' 
                            : 'text-text-secondary'
                        }`}>
                          {category.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Pedido Relacionado (Opcional) */}
            <View className="mb-6">
              <Text className="text-text-primary font-medium mb-3">
                Pedido relacionado (opcional)
              </Text>
              {ordersLoading ? (
                <View className="bg-background-surface rounded-xl border border-neutral-200 p-4 items-center">
                  <ActivityIndicator size="small" color="#FFA368" />
                  <Text className="text-text-muted mt-2">Carregando pedidos...</Text>
                </View>
              ) : orders.length === 0 ? (
                <View className="bg-background-surface rounded-xl border border-neutral-200">
                  <View className="p-4 items-center">
                    <Ionicons name="bag-outline" size={32} color="#A3A3A3" />
                    <Text className="text-text-muted text-center mt-2">
                      Nenhum pedido encontrado
                    </Text>
                    <Text className="text-text-muted text-sm text-center">
                      Você ainda não fez nenhum pedido
                    </Text>
                  </View>
                </View>
              ) : (
                <View className="bg-background-surface rounded-xl border border-neutral-200">
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="p-2">
                    <View className="flex-row space-x-2">
                      {orders.map((order) => (
                        <TouchableOpacity
                          key={order.id}
                          onPress={() => setTicketData({
                            ...ticketData, 
                            orderId: ticketData.orderId === order.id ? '' : order.id
                          })}
                          className={`p-3 rounded-lg border min-w-[120px] ${
                            ticketData.orderId === order.id 
                              ? 'bg-brand-100 border-brand-300' 
                              : 'bg-white border-neutral-200'
                          }`}
                        >
                          <Text className={`text-sm font-medium ${
                            ticketData.orderId === order.id ? 'text-brand-600' : 'text-text-primary'
                          }`}>
                            #{order.order_number || order.id.slice(0, 8)}
                          </Text>
                          <Text className={`text-xs mt-1 ${
                            ticketData.orderId === order.id ? 'text-brand-500' : 'text-text-secondary'
                          }`}>
                            {new Date(order.created_at).toLocaleDateString('pt-BR')}
                          </Text>
                          <Text className={`text-xs mt-1 ${
                            ticketData.orderId === order.id ? 'text-brand-500' : 'text-text-muted'
                          }`}>
                            R$ {order.total_amount?.toFixed(2) || '0,00'}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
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
