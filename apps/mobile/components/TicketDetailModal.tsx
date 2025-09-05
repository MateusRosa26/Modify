import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SupportTicket } from '../hooks/use-support-tickets';

interface TicketDetailModalProps {
  ticket: SupportTicket | null;
  visible: boolean;
  onClose: () => void;
  onMarkResolved?: (ticketId: string) => void;
  onDelete?: (ticketId: string) => void;
  showActions?: boolean;
}

export const TicketDetailModal: React.FC<TicketDetailModalProps> = ({
  ticket,
  visible,
  onClose,
  onMarkResolved,
  onDelete,
  showActions = true
}) => {
  if (!ticket) return null;

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'open':
        return { color: '#DBEAFE', textColor: '#2563EB', text: 'Aberto' }; // info-100, info-600
      case 'in_progress':
        return { color: '#FEF3C7', textColor: '#D97706', text: 'Em Andamento' }; // warning-100, warning-600
      case 'closed':
        return { color: '#D1FAE5', textColor: '#059669', text: 'Resolvido' }; // success-100, success-600
      case 'cancelled':
        return { color: '#F3F4F6', textColor: '#737373', text: 'Cancelado' }; // neutral-100, neutral-500
      default:
        return { color: '#F3F4F6', textColor: '#737373', text: 'Aguardando' }; // neutral-100, neutral-500
    }
  };

  const getPriorityInfo = (priority: string) => {
    switch (priority) {
      case 'high':
        return { color: '#FEE2E2', textColor: '#DC2626', text: 'Alta' }; // error-100, error-600
      case 'medium':
        return { color: '#FEF3C7', textColor: '#D97706', text: 'Média' }; // warning-100, warning-600
      case 'low':
        return { color: '#D1FAE5', textColor: '#059669', text: 'Baixa' }; // success-100, success-600
      default:
        return { color: '#F3F4F6', textColor: '#737373', text: 'Média' }; // neutral-100, neutral-500
    }
  };

  const statusInfo = getStatusInfo(ticket.status);
  const priorityInfo = getPriorityInfo(ticket.priority);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Detalhes do Ticket</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={20} color="#737373" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Ticket Number */}
            <View style={styles.section}>
              <Text style={styles.label}>Número do Ticket</Text>
              <Text style={styles.ticketNumber}>#{ticket.ticket_number}</Text>
            </View>

            {/* Subject */}
            <View style={styles.section}>
              <Text style={styles.label}>Assunto</Text>
              <Text style={styles.subject}>{ticket.subject}</Text>
            </View>

            {/* Description */}
            <View style={styles.section}>
              <Text style={styles.label}>Descrição</Text>
              <View style={styles.descriptionContainer}>
                <Text style={styles.description}>{ticket.description}</Text>
              </View>
            </View>

            {/* Status and Priority */}
            <View style={styles.statusPriorityContainer}>
              <View style={styles.statusPriorityItem}>
                <Text style={styles.label}>Status</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
                  <Text style={[styles.statusText, { color: statusInfo.textColor }]}>
                    {statusInfo.text}
                  </Text>
                </View>
              </View>
              
              <View style={styles.statusPriorityItem}>
                <Text style={styles.label}>Prioridade</Text>
                <View style={[styles.statusBadge, { backgroundColor: priorityInfo.color }]}>
                  <Text style={[styles.statusText, { color: priorityInfo.textColor }]}>
                    {priorityInfo.text}
                  </Text>
                </View>
              </View>
            </View>

            {/* Category */}
            {ticket.category && (
              <View style={styles.section}>
                <Text style={styles.label}>Categoria</Text>
                <View style={styles.categoryContainer}>
                  <Ionicons name={ticket.category.icon as any} size={20} color="#737373" />
                  <Text style={styles.categoryText}>{ticket.category.name}</Text>
                </View>
              </View>
            )}

            {/* Dates */}
            <View style={styles.section}>
              <Text style={styles.label}>Datas</Text>
              <View style={styles.datesContainer}>
                <View style={styles.dateItem}>
                  <Ionicons name="calendar-outline" size={16} color="#737373" />
                  <Text style={styles.dateText}>Criado em: {formatDate(ticket.created_at)}</Text>
                </View>
                
                {ticket.updated_at && ticket.updated_at !== ticket.created_at && (
                  <View style={styles.dateItem}>
                    <Ionicons name="refresh-outline" size={16} color="#737373" />
                    <Text style={styles.dateText}>Atualizado em: {formatDate(ticket.updated_at)}</Text>
                  </View>
                )}
                
                {ticket.closed_at && (
                  <View style={styles.dateItem}>
                    <Ionicons name="checkmark-circle-outline" size={16} color="#10B981" />
                    <Text style={styles.dateText}>Resolvido em: {formatDate(ticket.closed_at)}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Resolution */}
            {ticket.resolution && (
              <View style={styles.section}>
                <Text style={styles.label}>Resolução</Text>
                <View style={styles.resolutionContainer}>
                  <Text style={styles.resolutionText}>{ticket.resolution}</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Actions */}
          {showActions && ticket.status !== 'closed' && ticket.status !== 'cancelled' && (
            <View style={styles.actionsContainer}>
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  onPress={() => {
                    onMarkResolved?.(ticket.id);
                    onClose();
                  }}
                  style={[styles.actionButton, styles.resolveButton]}
                >
                  <Ionicons name="checkmark-circle-outline" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Resolvido</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    onDelete?.(ticket.id);
                    onClose();
                  }}
                  style={[styles.actionButton, styles.deleteButton]}
                >
                  <Ionicons name="trash-outline" size={20} color="white" />
                  <Text style={styles.actionButtonText}>Deletar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#FFFFFF', // background-surface do tailwind.config.js
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    minHeight: '50%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5', // neutral-200 do tailwind.config.js
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#171717', // text-primary do tailwind.config.js
  },
  closeButton: {
    width: 32,
    height: 32,
    backgroundColor: '#F3F4F6', // neutral-100 do tailwind.config.js
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#737373', // neutral-500 do tailwind.config.js
    marginBottom: 8,
  },
  ticketNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#171717', // text-primary do tailwind.config.js
  },
  subject: {
    fontSize: 16,
    color: '#171717', // text-primary do tailwind.config.js
    lineHeight: 24,
  },
  descriptionContainer: {
    backgroundColor: '#F9FAFB', // neutral-50 do tailwind.config.js
    borderRadius: 12,
    padding: 16,
  },
  description: {
    fontSize: 16,
    color: '#171717', // text-primary do tailwind.config.js
    lineHeight: 24,
  },
  statusPriorityContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  statusPriorityItem: {
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB', // neutral-50 do tailwind.config.js
    borderRadius: 12,
    padding: 16,
  },
  categoryText: {
    fontSize: 16,
    color: '#171717', // text-primary do tailwind.config.js
    marginLeft: 12,
  },
  datesContainer: {
    gap: 12,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#737373', // neutral-500 do tailwind.config.js
    marginLeft: 8,
  },
  resolutionContainer: {
    backgroundColor: '#ECFDF5', // success-50 do tailwind.config.js
    borderRadius: 12,
    padding: 16,
  },
  resolutionText: {
    fontSize: 16,
    color: '#171717', // text-primary do tailwind.config.js
    lineHeight: 24,
  },
  actionsContainer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5', // neutral-200 do tailwind.config.js
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  resolveButton: {
    backgroundColor: '#10B981', // success-500 do tailwind.config.js
  },
  deleteButton: {
    backgroundColor: '#EF4444', // error-500 do tailwind.config.js
  },
  actionButtonText: {
    color: '#FFFFFF', // text-inverted do tailwind.config.js
    fontWeight: '500',
    fontSize: 16,
    marginLeft: 8,
  },
});