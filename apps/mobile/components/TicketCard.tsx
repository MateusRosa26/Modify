import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SupportTicket } from '../hooks/use-support-tickets';
import { TicketDetailModal } from './TicketDetailModal';

interface TicketCardProps {
  ticket: SupportTicket;
  onMarkResolved?: (ticketId: string) => void;
  onDelete?: (ticketId: string) => void;
  showActions?: boolean;
}

export const TicketCard: React.FC<TicketCardProps> = ({ 
  ticket, 
  onMarkResolved,
  onDelete,
  showActions = true 
}) => {
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'open':
        return { color: 'bg-blue-100', textColor: 'text-blue-600', text: 'Aberto' };
      case 'in_progress':
        return { color: 'bg-yellow-100', textColor: 'text-yellow-600', text: 'Em Andamento' };
      case 'closed':
        return { color: 'bg-green-100', textColor: 'text-green-600', text: 'Resolvido' };
      case 'cancelled':
        return { color: 'bg-gray-100', textColor: 'text-gray-600', text: 'Cancelado' };
      default:
        return { color: 'bg-gray-100', textColor: 'text-gray-600', text: 'Aguardando' };
    }
  };

  const getPriorityInfo = (priority: string) => {
    switch (priority) {
      case 'high':
        return { color: 'bg-red-100', textColor: 'text-red-600', text: 'Alta' };
      case 'medium':
        return { color: 'bg-yellow-100', textColor: 'text-yellow-600', text: 'Média' };
      case 'low':
        return { color: 'bg-green-100', textColor: 'text-green-600', text: 'Baixa' };
      default:
        return { color: 'bg-gray-100', textColor: 'text-gray-600', text: 'Média' };
    }
  };

  const statusInfo = getStatusInfo(ticket.status);
  const priorityInfo = getPriorityInfo(ticket.priority);

  const handleMarkResolved = () => {
    setShowResolveModal(true);
  };

  const handleDelete = () => {
    setShowDeleteModal(true);
  };

  const confirmMarkResolved = () => {
    onMarkResolved?.(ticket.id);
    setShowResolveModal(false);
  };

  const confirmDelete = () => {
    onDelete?.(ticket.id);
    setShowDeleteModal(false);
  };

  return (
    <>
      <TouchableOpacity
        className="bg-background-surface rounded-xl p-4 border border-neutral-200 mb-3"
        onPress={() => setShowDetailModal(true)}
        activeOpacity={0.7}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-text-primary font-medium text-base flex-1 mr-3" numberOfLines={1}>
            {ticket.subject}
          </Text>
          <View className={`px-2 py-1 rounded-full ${statusInfo.color}`}>
            <Text className={`text-xs font-medium ${statusInfo.textColor}`}>
              {statusInfo.text}
            </Text>
          </View>
        </View>

        {/* Ticket Info */}
        <View className="mb-3">
          <Text className="text-text-secondary text-sm mb-1">
            #{ticket.ticket_number}
          </Text>
          <Text className="text-text-muted text-xs mb-2" numberOfLines={2}>
            {ticket.description}
          </Text>
          <Text className="text-text-muted text-xs">
            {new Date(ticket.created_at).toLocaleDateString('pt-BR')}
          </Text>
        </View>

        {/* Priority */}
        <View className="flex-row items-center justify-between mb-3">
          <View className={`px-2 py-1 rounded-full ${priorityInfo.color}`}>
            <Text className={`text-xs font-medium ${priorityInfo.textColor}`}>
              Prioridade {priorityInfo.text}
            </Text>
          </View>
        </View>

        {/* Actions */}
        {showActions && ticket.status !== 'closed' && ticket.status !== 'cancelled' && (
          <View className="flex-row items-center justify-end space-x-2 pt-3 border-t border-neutral-100">
            <TouchableOpacity
              onPress={handleMarkResolved}
              className="flex-row items-center bg-green-500 px-4 py-2 rounded-lg"
            >
              <Ionicons name="checkmark-circle-outline" size={16} color="white" />
              <Text className="text-white font-medium text-sm ml-1">
                Resolvido
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDelete}
              className="flex-row items-center bg-red-500 px-4 py-2 rounded-lg"
            >
              <Ionicons name="trash-outline" size={16} color="white" />
              <Text className="text-white font-medium text-sm ml-1">
                Deletar
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>

      {/* Modal - Marcar como Resolvido */}
      <Modal
        visible={showResolveModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowResolveModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-4">
          <View className="bg-white rounded-xl p-6 w-full max-w-sm">
            <View className="items-center mb-4">
              <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mb-3">
                <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              </View>
              <Text className="text-lg font-semibold text-text-primary text-center">
                Resolvido
              </Text>
            </View>
            
            <Text className="text-text-secondary text-center mb-6">
              Este ticket será marcado como resolvido e mantido para seu histórico.
            </Text>

            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={() => setShowResolveModal(false)}
                className="flex-1 bg-gray-100 py-3 rounded-lg"
              >
                <Text className="text-gray-600 font-medium text-center">Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={confirmMarkResolved}
                className="flex-1 bg-green-500 py-3 rounded-lg"
              >
                <Text className="text-white font-medium text-center">Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal - Deletar Ticket */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-4">
          <View className="bg-white rounded-xl p-6 w-full max-w-sm">
            <View className="items-center mb-4">
              <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center mb-3">
                <Ionicons name="trash" size={24} color="#EF4444" />
              </View>
              <Text className="text-lg font-semibold text-text-primary text-center">
                Deletar Ticket
              </Text>
            </View>
            
            <Text className="text-text-secondary text-center mb-6">
              Este ticket será removido permanentemente. Esta ação não pode ser desfeita.
            </Text>

            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={() => setShowDeleteModal(false)}
                className="flex-1 bg-gray-100 py-3 rounded-lg"
              >
                <Text className="text-gray-600 font-medium text-center">Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={confirmDelete}
                className="flex-1 bg-red-500 py-3 rounded-lg"
              >
                <Text className="text-white font-medium text-center">Deletar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal - Detalhes do Ticket */}
      <TicketDetailModal
        ticket={ticket}
        visible={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        onMarkResolved={onMarkResolved}
        onDelete={onDelete}
        showActions={showActions}
      />
    </>
  );
};
