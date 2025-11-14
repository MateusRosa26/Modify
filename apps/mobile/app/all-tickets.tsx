import React, { useState } from 'react';
import { useAuthSupabase } from '../hooks/use-auth-supabase';
import { 
  ScrollView, 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator,
  RefreshControl,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, Stack } from 'expo-router';
import { SafeLayout } from '../components/SafeLayout';
import { 
  useSupportTickets, 
  useMarkTicketResolved,
  useDeleteTicket,
  SupportTicket
} from '../hooks/use-support-tickets';
import { TicketCard } from '../components/TicketCard';
import { Toast } from '../components/Toast';

export default function AllTicketsPage() {
  const router = useRouter();
  const { user } = useAuthSupabase();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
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
  const { 
    data: tickets = [], 
    isLoading: ticketsLoading, 
    error: ticketsError,
    refetch
  } = useSupportTickets();
  const markResolvedMutation = useMarkTicketResolved();
  const deleteTicketMutation = useDeleteTicket();

  // Filtrar tickets baseado na busca e status
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = searchQuery === '' || 
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.ticket_number.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === null || ticket.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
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

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'open':
        return { label: 'Aberto', color: 'text-blue-600', bgColor: 'bg-blue-100' };
      case 'in_progress':
        return { label: 'Em Andamento', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
      case 'waiting_user':
        return { label: 'Aguardando Usuário', color: 'text-orange-600', bgColor: 'bg-orange-100' };
      case 'resolved':
        return { label: 'Resolvido', color: 'text-green-600', bgColor: 'bg-green-100' };
      case 'closed':
        return { label: 'Fechado', color: 'text-gray-600', bgColor: 'bg-gray-100' };
      default:
        return { label: 'Aguardando', color: 'text-gray-600', bgColor: 'bg-gray-100' };
    }
  };

  const getPriorityInfo = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return { label: 'Urgente', color: 'text-red-600', bgColor: 'bg-red-100' };
      case 'high':
        return { label: 'Alta', color: 'text-orange-600', bgColor: 'bg-orange-100' };
      case 'medium':
        return { label: 'Média', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
      case 'low':
        return { label: 'Baixa', color: 'text-green-600', bgColor: 'bg-green-100' };
      default:
        return { label: 'Média', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    }
  };

  const statusOptions = [
    { value: null, label: 'Todos' },
    { value: 'open', label: 'Abertos' },
    { value: 'in_progress', label: 'Em Andamento' },
    { value: 'waiting_user', label: 'Aguardando' },
    { value: 'resolved', label: 'Resolvidos' },
    { value: 'closed', label: 'Fechados' }
  ];

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeLayout className="flex-1 bg-background">
        <ScrollView 
        className="flex-1" 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View className="px-5 pt-4 pb-6">
          <View className="flex-row items-center justify-between mb-2">
            <TouchableOpacity 
              onPress={() => router.back()}
            >
              <Ionicons name="arrow-back" size={24} color="#171717" />
            </TouchableOpacity>
            <View className="flex-1 items-center">
              <Text className="text-2xl font-bold text-text-primary">
                Todos os Tickets
              </Text>
            </View>
            <View style={{ width: 24 }} />
          </View>
          <View className="flex-row items-center justify-between">
            <View style={{ width: 24 }} />
            <View className="flex-1 items-center">
              <Text className="text-text-secondary text-center">
                Visualize e gerencie todos os seus tickets de suporte
              </Text>
            </View>
            <View style={{ width: 24 }} />
          </View>
        </View>

        {/* Busca */}
        <View className="px-5 mb-4">
          <View className="bg-background-surface rounded-xl p-4 border border-neutral-200">
            <View className="flex-row items-center">
              <Ionicons name="search" size={20} color="#737373" />
              <TextInput
                className="flex-1 ml-3 text-text-primary"
                placeholder="Buscar por assunto, descrição ou número do ticket"
                placeholderTextColor="#737373"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>
        </View>

        {/* Filtros de Status */}
        <View className="px-5 mb-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row space-x-2">
              {statusOptions.map((option) => (
                <TouchableOpacity
                  key={option.value || 'all'}
                  onPress={() => setStatusFilter(option.value)}
                  className={`px-4 py-2 rounded-full border ${
                    statusFilter === option.value
                      ? 'bg-cta border-cta'
                      : 'bg-background-surface border-neutral-200'
                  }`}
                >
                  <Text className={`text-sm font-medium ${
                    statusFilter === option.value
                      ? 'text-white'
                      : 'text-text-secondary'
                  }`}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Lista de Tickets */}
        <View className="px-5 mb-6">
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
          ) : filteredTickets.length === 0 ? (
            <View className="bg-neutral-50 rounded-xl p-6 items-center">
              <View className="w-16 h-16 bg-neutral-200 rounded-full items-center justify-center mb-4">
                <Ionicons name="ticket-outline" size={32} color="#737373" />
              </View>
              <Text className="text-lg font-semibold text-text-primary mb-2">
                {searchQuery || statusFilter ? 'Nenhum ticket encontrado' : 'Nenhum ticket encontrado'}
              </Text>
              <Text className="text-text-muted text-center mb-4">
                {searchQuery || statusFilter 
                  ? 'Tente ajustar os filtros de busca'
                  : 'Você ainda não criou nenhum ticket de suporte.'
                }
              </Text>
            </View>
          ) : (
            <View className="space-y-3">
              {filteredTickets.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onMarkResolved={handleMarkResolved}
                  onDelete={handleDeleteTicket}
                  showActions={true}
                />
              ))}
            </View>
          )}
        </View>

        {/* Estatísticas */}
        {tickets.length > 0 && (
          <View className="px-5 mb-6">
            <View className="bg-neutral-50 rounded-xl p-4">
              <Text className="text-text-primary font-medium mb-3">
                Resumo dos Tickets
              </Text>
              <View className="flex-row justify-between">
                <View className="items-center">
                  <Text className="text-2xl font-bold text-cta">
                    {tickets.filter(t => t.status === 'open').length}
                  </Text>
                  <Text className="text-text-muted text-xs">Abertos</Text>
                </View>
                <View className="items-center">
                  <Text className="text-2xl font-bold text-yellow-600">
                    {tickets.filter(t => t.status === 'in_progress').length}
                  </Text>
                  <Text className="text-text-muted text-xs">Em Andamento</Text>
                </View>
                <View className="items-center">
                  <Text className="text-2xl font-bold text-green-600">
                    {tickets.filter(t => t.status === 'resolved').length}
                  </Text>
                  <Text className="text-text-muted text-xs">Resolvidos</Text>
                </View>
                <View className="items-center">
                  <Text className="text-2xl font-bold text-text-primary">
                    {tickets.length}
                  </Text>
                  <Text className="text-text-muted text-xs">Total</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Toast */}
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast({ ...toast, visible: false })}
      />
      </SafeLayout>
    </>
  );
}
