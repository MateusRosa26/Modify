import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, type LoginCredentials, type RegisterData, type User } from '../api-client';

export function useAuth() {
  const queryClient = useQueryClient();

  // Query para verificar se usuário está logado
  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ['auth', 'user'],
    queryFn: async () => {
      const token = apiClient.getToken();
      if (!token) return null;
      
      try {
        const response = await apiClient.getProfile();
        return response.data || null;
      } catch {
        apiClient.clearToken();
        return null;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Mutation para login
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => apiClient.login(credentials),
    onSuccess: (response) => {
      if (response.data?.user) {
        queryClient.setQueryData(['auth', 'user'], response.data.user);
      }
    },
    onError: (error) => {
      console.error('Login failed:', error);
    },
  });

  // Mutation para registro
  const registerMutation = useMutation({
    mutationFn: (userData: RegisterData) => apiClient.register(userData),
    onSuccess: (response) => {
      if (response.data?.user) {
        queryClient.setQueryData(['auth', 'user'], response.data.user);
      }
    },
    onError: (error) => {
      console.error('Registration failed:', error);
    },
  });

  // Função para logout
  const logout = () => {
    apiClient.logout();
    queryClient.setQueryData(['auth', 'user'], null);
    queryClient.clear();
  };

  return {
    user,
    isAuthenticated: !!user,
    isLoading: isLoadingUser,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
    isLoginLoading: loginMutation.isPending,
    isRegisterLoading: registerMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
  };
} 