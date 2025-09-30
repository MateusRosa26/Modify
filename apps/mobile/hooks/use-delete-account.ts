import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { Alert } from "react-native";
import Constants from "expo-constants";

interface DeleteAccountData {
  confirmationText: string;
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();

  const deleteAccountMutation = useMutation({
    mutationFn: async (data: DeleteAccountData) => {
      // Verificar se o texto de confirmação está correto
      if (data.confirmationText !== "DELETAR") {
        throw new Error("Texto de confirmação incorreto");
      }

      // Obter usuário atual
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error("Usuário não autenticado");
      }

      // Obter token de acesso
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) {
        throw new Error("Sessão inválida");
      }

      // Fazer a requisição para a Edge Function do Supabase
      const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
      const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey;
      
      const response = await fetch(`${supabaseUrl}/functions/v1/delete-account`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${session.access_token}`,
          "apikey": supabaseAnonKey!,
        },
        body: JSON.stringify({
          userId: user.id,
          confirmation: "DELETE_ACCOUNT_CONFIRMED"
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Erro ao deletar conta");
      }

      return response.json();
    },
    onSuccess: async () => {
      // Limpar todos os dados locais
      await clearAllLocalData();
      
      // Fazer logout do Supabase
      await supabase.auth.signOut();
      
      // Limpar cache do React Query
      queryClient.clear();
      
      Alert.alert(
        "Conta Deletada",
        "Sua conta foi deletada com sucesso. Todos os seus dados foram removidos permanentemente.",
        [{ text: "OK" }]
      );
    },
    onError: (error) => {
      console.error("Erro ao deletar conta:", error);
      Alert.alert(
        "Erro",
        error.message || "Não foi possível deletar sua conta. Tente novamente."
      );
    },
  });

  const clearAllLocalData = async () => {
    try {
      // Limpar AsyncStorage
      const AsyncStorage = (await import("@react-native-async-storage/async-storage")).default;
      await AsyncStorage.clear();
      
      // Invalidar todas as queries
      queryClient.invalidateQueries();
      
      console.log("Dados locais limpos com sucesso");
    } catch (error) {
      console.error("Erro ao limpar dados locais:", error);
    }
  };

  return {
    deleteAccount: deleteAccountMutation.mutateAsync,
    isDeleting: deleteAccountMutation.isPending,
    deleteError: deleteAccountMutation.error,
  };
}
