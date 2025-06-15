import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api-client';

export function useBackendStatus() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['backend', 'health'],
    queryFn: () => apiClient.healthCheck(),
    refetchInterval: 30000, // Verificar a cada 30 segundos
    retry: 3,
    retryDelay: 1000,
  });

  const isOnline = !error && data && !data.error;
  const status = isOnline ? 'online' : 'offline';

  return {
    isOnline,
    status,
    isLoading,
    error,
    refetch,
    data,
  };
} 