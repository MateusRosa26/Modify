import { useQuery } from '@tanstack/react-query';
import { SupportTicket } from '../types/user';
import { supportTickets } from '../data/support';

export const useSupportTickets = () =>
  useQuery<SupportTicket[]>({
    queryKey: ['support-tickets'],
    queryFn: async () => supportTickets,
  });

export const useSupportTicket = (ticketId: string) =>
  useQuery<SupportTicket | undefined>({
    queryKey: ['support-tickets', ticketId],
    queryFn: async () => supportTickets.find(ticket => ticket.id === ticketId),
    enabled: !!ticketId,
  }); 