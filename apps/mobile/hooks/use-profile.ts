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
          const { data: byEmail } = await supabase
            .from("users")
            .select("*")
            .eq("email", user.email)
            .maybeSingle();
          if (byEmail) {
            console.log("✅ Perfil encontrado por email:", byEmail);
            return byEmail as UserProfile;
          }
        }

        console.log("ℹ️ Perfil não encontrado, criando perfil padrão...");
        const userType = (user.user_metadata as any)?.user_type || "CLIENT";
        const insertPayload = {
          id: user.id,
          email: user.email || "",
          username: user.email || user.id,
          first_name: (user.user_metadata as any)?.first_name || "",
          last_name: (user.user_metadata as any)?.last_name || "",
          user_type: userType,
          phone: "",
          birth_date: null,
          is_verified: false,
          is_phone_verified: false,
          is_email_verified: false,
          is_active: true,
          is_premium: false,
          premium_expires_at: null,
          last_active: new Date().toISOString(),
          preferred_language: "pt-br",
          preferred_currency: "BRL",
          timezone: "America/Sao_Paulo",
          email_notifications: true,
          sms_notifications: false,
          marketing_emails: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as any;
        const { data: created, error: insertErr } = await supabase
          .from("users")
          .insert([insertPayload])
          .select()
          .single();
        if (insertErr) {
          // Se conflito por email, buscar novamente por email
          if ((insertErr as any).code === "23505" && user.email) {
            const { data: fetched } = await supabase
              .from("users")
              .select("*")
              .eq("email", user.email)
              .maybeSingle();
            if (fetched) {
              console.log(
                "ℹ️ Conflito de email, usando registro existente:",
                fetched
              );
              return fetched as UserProfile;
            }
          }
          console.log("❌ Erro ao criar perfil padrão:", insertErr);
          throw insertErr;
        }
        console.log("✅ Perfil criado:", created);
        return created as UserProfile;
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
    updateProfile: updateProfile.mutate,
    isUpdating: updateProfile.isPending,
    updateError: updateProfile.error,
  };
};
