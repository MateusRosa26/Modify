import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  apiClient,
  type LoginCredentials,
  type RegisterData,
  type User,
} from "./api-client";
import { useEffect, useState } from "react";

export function useAuth() {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    apiClient.getToken().then((token) => setHasToken(!!token));
  }, []);

  // Query para verificar se usuário está logado
  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ["auth", "user"],
    queryFn: async () => {
      const token = await apiClient.getToken();

      // Se estivermos em modo mock, retorna usuário do cache sem chamar backend
      if (token === "mock-token") {
        return queryClient.getQueryData(["auth", "user"]) || null;
      }

      if (!token) return null;

      try {
        const response = await apiClient.getProfile();
        return response.data || null;
      } catch {
        await apiClient.clearToken();
        return null;
      }
    },
    enabled: hasToken,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Mutation para login
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => apiClient.login(credentials),
    onSuccess: (response) => {
      if (response.data?.user) {
        queryClient.setQueryData(["auth", "user"], response.data.user);
      }
    },
    onError: (error) => {
      console.error("Login failed:", error);
    },
  });

  // Mutation para registro
  const registerMutation = useMutation({
    mutationFn: (userData: RegisterData) => apiClient.register(userData),
    onSuccess: (response) => {
      if (response.data?.user) {
        queryClient.setQueryData(["auth", "user"], response.data.user);
      }
    },
    onError: (error) => {
      console.error("Registration failed:", error);
    },
  });

  // Mutation para solicitar recuperação de senha
  const forgotPasswordMutation = useMutation({
    mutationFn: (email: string) => apiClient.forgotPassword(email),
  });

  // Mutation para verificar código de recuperação
  const verifyResetCodeMutation = useMutation({
    mutationFn: (data: { email: string; code: string }) =>
      apiClient.verifyResetCode(data.email, data.code),
  });

  // Mutation para redefinir senha
  const resetPasswordMutation = useMutation({
    mutationFn: (data: { email: string; code: string; new_password: string }) =>
      apiClient.resetPassword(data.email, data.code, data.new_password),
  });

  // Função para logout
  const logout = () => {
    apiClient.logout();
    queryClient.setQueryData(["auth", "user"], null);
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
    forgotPassword: forgotPasswordMutation.mutateAsync,
    verifyResetCode: verifyResetCodeMutation.mutateAsync,
    resetPassword: resetPasswordMutation.mutateAsync,
    isForgotPasswordLoading: forgotPasswordMutation.isPending,
    isVerifyResetCodeLoading: verifyResetCodeMutation.isPending,
    isResetPasswordLoading: resetPasswordMutation.isPending,
    forgotPasswordError: forgotPasswordMutation.error,
    verifyResetCodeError: verifyResetCodeMutation.error,
    resetPasswordError: resetPasswordMutation.error,
  };
}
