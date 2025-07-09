import { useQuery } from '@tanstack/react-query';
import { Notification } from '../types/user';
import { notifications } from '../data/notifications';

export const useNotifications = () =>
  useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: async () => notifications,
  });

export const useUnreadNotifications = () =>
  useQuery<Notification[]>({
    queryKey: ['notifications', 'unread'],
    queryFn: async () => notifications.filter(notification => !notification.read),
  }); 