import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../lib/supabase";
import { useEffect } from "react";

export function useAuthSupabase() {
  const queryClient = useQueryClient();

  // Query para verificar se usuário está logado
  const { data: user, isLoading } = useQuery({
    queryKey: ["auth", "user"],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      return user;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // Função para logout
  const logout = async () => {
    await supabase.auth.signOut();
    queryClient.setQueryData(["auth", "user"], null);
    queryClient.clear();
  };

  // Listener para mudanças de autenticação
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event, session?.user?.id);
      queryClient.setQueryData(["auth", "user"], session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, [queryClient]);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    logout,
  };
}
