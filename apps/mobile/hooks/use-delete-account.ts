import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { Alert } from "react-native";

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

      // Fazer a requisição para o backend
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001'}/users/account`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${await supabase.auth.getSession().then(s => s.data.session?.access_token)}`,
        },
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
