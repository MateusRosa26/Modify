import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuthSupabase } from './use-auth-supabase';
import { supabase } from '../lib/supabase';

interface AuthNavigationOptions {
  requireAuth?: boolean;
  redirectTo?: string;
  showAuthModal?: boolean;
}

export const useAuthNavigation = () => {
  const { isAuthenticated, user, clearAuthCache, forceAuthCheck } = useAuthSupabase();
  const router = useRouter();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);

  const navigateWithAuth = (
    route: string, 
    options: AuthNavigationOptions = {}
  ) => {
    const {
      requireAuth = false,
      redirectTo = route,
      showAuthModal = true
    } = options;

    // Se não requer autenticação ou usuário já está autenticado
    if (!requireAuth || isAuthenticated) {
      router.push(route as any);
      return;
    }

    // Se requer autenticação mas usuário não está logado
    if (showAuthModal) {
      setPendingNavigation(redirectTo);
      setShowAuthModal(true);
    } else {
      // Redirecionar para login sem mostrar modal
      router.push('/login');
    }
  };

  const handleAuthModalClose = () => {
    setShowAuthModal(false);
    setPendingNavigation(null);
  };

  const handleAuthSuccess = () => {
    setShowAuthModal(false);
    if (pendingNavigation) {
      router.push(pendingNavigation as any);
      setPendingNavigation(null);
    }
  };

  // Funções específicas para funcionalidades que requerem autenticação
  const navigateToProfile = async () => {
    console.log("🎯 navigateToProfile chamado - forçando verificação de auth...");
    
    // Forçar verificação de autenticação antes de decidir
    await forceAuthCheck();
    
    // Aguardar um pouco para o estado atualizar
    await new Promise(resolve => setTimeout(resolve, 100));
    
    console.log("🎯 Estado após verificação:", {
      isAuthenticated,
      user: user ? `ID: ${user.id}, Email: ${user.email}` : "null"
    });

    if (!isAuthenticated) {
      console.log("❌ Usuário não autenticado - mostrando modal");
      setShowAuthModal(true);
      return;
    }

    console.log("✅ Usuário autenticado - verificando tipo de usuário");

    // Se está autenticado, verificar o tipo de usuário
    try {
      const { data: userProfile, error } = await supabase
        .from("users")
        .select("user_type")
        .eq("id", user?.id)
        .single();

      console.log("📊 Dados do perfil:", { userProfile, error });

      if (error) {
        console.log("❌ Erro ao buscar tipo de usuário:", error);
        // Se não conseguir buscar o perfil, redireciona para home
        router.push("/home");
        return;
      }

      // Redirecionar baseado no tipo de usuário
      if (userProfile?.user_type === "SELLER") {
        console.log("🛍️ Redirecionando para seller-dashboard");
        router.push("/seller-dashboard");
      } else {
        console.log("👤 Redirecionando para user profile");
        router.push("/user");
      }
    } catch (error) {
      console.log("❌ Erro ao verificar tipo de usuário:", error);
      router.push("/user");
    }
  };

  const navigateToOrders = () => {
    navigateWithAuth('/user/orders', { requireAuth: true });
  };

  const navigateToWishlist = () => {
    navigateWithAuth('/wishlist', { requireAuth: true });
  };

  const navigateToCart = () => {
    navigateWithAuth('/cart', { requireAuth: true });
  };

  const navigateToCheckout = () => {
    navigateWithAuth('/checkout', { requireAuth: true });
  };

  const navigateToChats = () => {
    navigateWithAuth('/user/chats', { requireAuth: true });
  };

  const navigateToAddresses = () => {
    navigateWithAuth('/user/addresses', { requireAuth: true });
  };

  // Função para navegar sem login (limpa cache de autenticação)
  const navigateWithoutLogin = async (route: string) => {
    console.log("🚀 Navegando sem login para:", route);
    await clearAuthCache();
    router.push(route as any);
  };

  return {
    // Estado
    isAuthenticated,
    user,
    showAuthModal,
    pendingNavigation,
    
    // Funções de navegação
    navigateWithAuth,
    navigateToProfile,
    navigateToOrders,
    navigateToWishlist,
    navigateToCart,
    navigateToCheckout,
    navigateToChats,
    navigateToAddresses,
    navigateWithoutLogin,
    
    // Controle do modal
    setShowAuthModal,
    handleAuthModalClose,
    handleAuthSuccess,
  };
};
