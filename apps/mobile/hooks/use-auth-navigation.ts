import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuthSupabase } from './use-auth-supabase';
import { supabase } from '../lib/supabase';

interface AuthNavigationOptions {
  requireAuth?: boolean;
  redirectTo?: string;
  showAuthModal?: boolean;
}

interface UserTypeNavigationOptions extends AuthNavigationOptions {
  blockSellers?: boolean;
}

export const useAuthNavigation = () => {
  const { isAuthenticated, user, clearAuthCache, forceAuthCheck } = useAuthSupabase();
  const router = useRouter();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSellerModal, setShowSellerModal] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);

  // Função para verificar tipo de usuário
  const checkUserType = async (): Promise<string | null> => {
    if (!user) return null;
    
    try {
      const { data: userProfile, error } = await supabase
        .from("users")
        .select("user_type")
        .eq("id", user.id)
        .single();

      if (error) {
        console.warn('Erro ao verificar tipo de usuário:', error);
        return null;
      }

      return userProfile?.user_type || null;
    } catch (error) {
      console.warn('Erro na verificação de user_type:', error);
      return null;
    }
  };

  // Nova função que verifica autenticação + tipo de usuário
  const navigateWithUserType = async (
    route: string, 
    options: UserTypeNavigationOptions = {}
  ) => {
    const {
      requireAuth = false,
      redirectTo = route,
      showAuthModal = true,
      blockSellers = false
    } = options;

    // Verificar autenticação primeiro
    if (requireAuth && !isAuthenticated) {
      if (showAuthModal) {
        setPendingNavigation(redirectTo);
        setShowAuthModal(true);
      } else {
        router.push('/login');
      }
      return;
    }

    // Se não requer autenticação ou usuário não está autenticado, navegar diretamente
    if (!requireAuth || !isAuthenticated) {
      router.push(route as any);
      return;
    }

    // Verificar tipo de usuário se necessário
    if (blockSellers && isAuthenticated) {
      const userType = await checkUserType();
      if (userType === 'SELLER') {
        setShowSellerModal(true);
        return;
      }
    }

    // Navegar normalmente
    router.push(route as any);
  };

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
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    // Se está autenticado, verificar o tipo de usuário
    try {
      const { data: userProfile, error } = await supabase
        .from("users")
        .select("user_type")
        .eq("id", user?.id)
        .single();

      if (error) {
        router.push("/home");
        return;
      }

      // Redirecionar baseado no tipo de usuário
      if (userProfile?.user_type === "SELLER") {
        router.push("/seller-dashboard");
      } else {
        router.push("/user");
      }
    } catch (error) {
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

  // Novas funções que bloqueiam sellers
  const navigateToCartForUsers = () => {
    navigateWithUserType('/cart', { requireAuth: true, blockSellers: true });
  };

  const navigateToCheckoutForUsers = () => {
    navigateWithUserType('/checkout', { requireAuth: true, blockSellers: true });
  };

  const navigateToChats = () => {
    navigateWithAuth('/user/chats', { requireAuth: true });
  };

  const navigateToAddresses = () => {
    navigateWithAuth('/user/addresses', { requireAuth: true });
  };

  // Função para navegar sem login (limpa cache de autenticação)
  const navigateWithoutLogin = async (route: string) => {
    await clearAuthCache();
    router.push(route as any);
  };

  return {
    // Estado
    isAuthenticated,
    user,
    showAuthModal,
    showSellerModal,
    pendingNavigation,
    
    // Funções de navegação (originais - mantidas para compatibilidade)
    navigateWithAuth,
    navigateToProfile,
    navigateToOrders,
    navigateToWishlist,
    navigateToCart,
    navigateToCheckout,
    navigateToChats,
    navigateToAddresses,
    navigateWithoutLogin,
    
    // Novas funções que bloqueiam sellers
    navigateWithUserType,
    navigateToCartForUsers,
    navigateToCheckoutForUsers,
    
    // Controle dos modais
    setShowAuthModal,
    setShowSellerModal,
    handleAuthModalClose,
    handleAuthSuccess,
  };
};
