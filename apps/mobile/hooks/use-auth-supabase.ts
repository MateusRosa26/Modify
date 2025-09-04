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
        error
      } = await supabase.auth.getUser();
      
      console.log("🔍 Verificando autenticação:", {
        user: user ? `ID: ${user.id}, Email: ${user.email}` : "null",
        error: error?.message || "none",
        hasUser: !!user
      });
      
      // Se há erro ou não há usuário, retorna null
      if (error || !user) {
        console.log("❌ Usuário não autenticado ou erro:", error?.message || "Sem usuário");
        return null;
      }
      
      return user;
    },
    staleTime: 0, // Sempre verificar autenticação
    retry: false,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  // Função para logout
  const logout = async () => {
    await supabase.auth.signOut();
    queryClient.setQueryData(["auth", "user"], null);
    queryClient.clear();
  };

  // Função para limpar cache de autenticação (usado quando usuário escolhe continuar sem login)
  const clearAuthCache = async () => {
    console.log("🧹 Limpando cache de autenticação...");
    
    // Limpar dados do query client
    queryClient.setQueryData(["auth", "user"], null);
    queryClient.removeQueries({ queryKey: ["auth", "user"] });
    
    // Fazer logout do Supabase para garantir
    try {
      await supabase.auth.signOut();
      console.log("✅ Logout do Supabase realizado");
    } catch (error) {
      console.log("⚠️ Erro no logout do Supabase:", error);
    }
    
    // Invalidar todas as queries relacionadas à autenticação
    queryClient.invalidateQueries({ queryKey: ["auth"] });
    queryClient.invalidateQueries({ queryKey: ["profile"] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    
    console.log("✅ Cache de autenticação limpo");
  };

  // Listener para mudanças de autenticação
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("🔄 Auth state changed:", {
        event,
        userId: session?.user?.id || "null",
        email: session?.user?.email || "null",
        hasSession: !!session
      });
      
      // Só atualizar se realmente há mudança
      const currentUser = queryClient.getQueryData(["auth", "user"]);
      const newUser = session?.user || null;
      
      if (currentUser?.id !== newUser?.id) {
        console.log("📝 Atualizando cache de usuário:", newUser ? "Usuário logado" : "Usuário deslogado");
        queryClient.setQueryData(["auth", "user"], newUser);
      }
    });

    return () => subscription.unsubscribe();
  }, [queryClient]);

  // Função para forçar verificação de autenticação
  const forceAuthCheck = async () => {
    console.log("🔄 Forçando verificação de autenticação...");
    queryClient.invalidateQueries({ queryKey: ["auth", "user"] });
    await queryClient.refetchQueries({ queryKey: ["auth", "user"] });
  };

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    logout,
    clearAuthCache,
    forceAuthCheck,
  };
}
