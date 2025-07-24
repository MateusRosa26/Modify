import { useQuery } from '@tanstack/react-query';
import { User } from '../types/user';
import { currentUser } from '../data/user';

export const useUser = () =>
  useQuery<User>({
    queryKey: ['user'],
    queryFn: async () => currentUser,
  }); 