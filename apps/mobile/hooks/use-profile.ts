import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  phone?: string;
  birth_date?: string;
  user_type: "CLIENT" | "SELLER" | "ADMIN";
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

  // Buscar perfil do usuário atual
  const {
    data: profile,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      console.log("🔍 Buscando perfil do usuário...");

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        console.log("❌ Usuário não autenticado");
        throw new Error("Usuário não autenticado");
      }

      console.log("👤 Usuário autenticado:", user.id);

      // Tenta buscar perfil por id
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!data) {
        // Fallback: tentar por email (para contas antigas)
        if (user.email) {
          const normalizedEmail = user.email.trim().toLowerCase();
          const { data: byEmail, error: byEmailErr } = await supabase
            .from("users")
            .select("*")
            .eq("email", normalizedEmail)
            .maybeSingle();
          if (byEmail) {
            console.log("✅ Perfil encontrado por email:", byEmail);
            return byEmail as UserProfile;
          }
          if (byEmailErr) {
            console.log("ℹ️ Falha ao buscar por email:", byEmailErr);
          }
        }

        // Não criar perfil automaticamente aqui; deixar signup sincronizar
        throw new Error("Perfil não encontrado");
      }

      if (error) {
        console.log("❌ Erro ao buscar perfil:", error);
        throw error;
      }

      console.log("✅ Perfil encontrado:", data);
      return data as UserProfile;
    },
  });

  // Atualizar perfil
  const updateProfile = useMutation({
    mutationFn: async (updates: Partial<UserProfile>) => {
      console.log("🔄 Atualizando perfil com:", updates);

      const {
        data: { user },
      } = await supabase.auth.getUser();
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
      queryClient.setQueryData(["profile"], data);
    },
  });

  return {
    profile,
    isLoading,
    error,
    // expor refetch para a UI lidar com re-tentativas
    refetch: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
    updateProfile: updateProfile.mutate,
    isUpdating: updateProfile.isPending,
    updateError: updateProfile.error,
  };
};
