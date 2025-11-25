import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useAuthSupabase } from "./use-auth-supabase";

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  phone?: string;
  birth_date?: string;
  avatar_url?: string;
  user_type: "CLIENT" | "SELLER" | "ADMIN";
  subscription_plan: "FREE" | "PLUS" | "PRO";
  is_verified: boolean;
  is_email_verified: boolean;
  is_active: boolean;
  preferred_language: string;
  preferred_currency: string;
  timezone: string;
  email_notifications: boolean;
  sms_notifications: boolean;
  marketing_emails: boolean;
  created_at: string;
  updated_at: string;
}

export const useProfile = () => {
  const queryClient = useQueryClient();
  const { user } = useAuthSupabase();

  // Buscar perfil do usuário atual
  const {
    data: profile,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      console.log("🔍 Buscando perfil do usuário...");

      if (!user) {
        console.log("❌ Usuário não autenticado");
        return null; // Retorna null ao invés de erro para usuários não autenticados
      }

      console.log("👤 Usuário autenticado:", user.id);

      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) {
        console.log("❌ Erro ao buscar perfil:", error);
        throw error;
      }

      console.log("✅ Perfil encontrado:", data);
      return data as UserProfile;
    },
    enabled: !!user,
    retry: false, // Não tentar novamente se usuário não estiver autenticado
  });

  // Atualizar perfil
  const updateProfile = useMutation({
    mutationFn: async (updates: Partial<UserProfile>) => {
      console.log("🔄 Atualizando perfil com:", updates);

      if (!user) throw new Error("Usuário não autenticado");

      const { data, error } = await supabase
        .from("users")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id)
        .select()
        .single();

      if (error) {
        console.log("❌ Erro ao atualizar perfil:", error);
        throw error;
      }

      console.log("✅ Perfil atualizado:", data);
      return data as UserProfile;
    },
    onSuccess: (data) => {
      // Atualizar o cache com a query key correta
      queryClient.setQueryData(["profile", user?.id], data);
    },
  });

  return {
    profile,
    isLoading,
    error,
    updateProfile: updateProfile.mutate,
    isUpdating: updateProfile.isPending,
    updateError: updateProfile.error,
  };
};
