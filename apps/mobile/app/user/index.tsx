import React, { useMemo, useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, usePathname } from "expo-router";
import { UserHeader } from "../../components/UserHeader";
import { AuthRequiredModal } from "../../components/AuthRequiredModal";
import { DeleteAccountModal } from "../../components/DeleteAccountModal";
import { useProfile } from "../../hooks/use-profile";
import { useAuthNavigation } from "../../hooks/use-auth-navigation";
import { useOrders } from "../../hooks/use-orders-supabase";
import { OrderCard } from "../../components/OrderCard";
import { useCart } from "../../contexts/CartContext";
import { useWishlist } from "../../hooks/use-wishlist";
import { SafeLayout } from "../../components/SafeLayout";
import { STORAGE_URLS } from "../../utils/storage-utils";

const navigationItems = [
  {
    id: "orders",
    title: "Meus Pedidos",
    subtitle: "Acompanhe seus pedidos",
    icon: "bag-outline",
    route: "/user/orders",
    color: "#7A8450",
  },
  {
    id: "addresses",
    title: "Endereços",
    subtitle: "Gerencie seus endereços",
    icon: "location-outline",
    route: "/user/addresses",
    color: "#3B82F6",
  },
  {
    id: "wishlist",
    title: "Lista de Desejos",
    subtitle: "Seus produtos favoritos",
    icon: "heart-outline",
    route: "/user/wishlist",
    color: "#EF4444",
  },
  // {
  //   id: "chats",
  //   title: "Chats",
  //   subtitle: "Converse com vendedores",
  //   icon: "chatbubble-outline",
  //   route: "/user/chats",
  //   color: "#7A8450",
  // },
  {
    id: "profile",
    title: "Dados Pessoais",
    subtitle: "Informações e preferências",
    icon: "person-outline",
    route: "/user/profile",
    color: "#8B5CF6",
  },
  {
    id: "support",
    title: "Suporte",
    subtitle: "Central de ajuda e tickets",
    icon: "headset-outline",
    route: "/user/support",
    color: "#F59E0B",
  },
  {
    id: "legal",
    title: "Legal",
    subtitle: "Políticas e privacidade",
    icon: "document-text-outline",
    route: "/user/legal",
    color: "#6B7280",
  },
  {
    id: "delete-account",
    title: "Deletar Conta",
    subtitle: "Remover conta permanentemente",
    icon: "trash-outline",
    route: null, // Será tratado como ação especial
    color: "#DC2626",
    isDestructive: true,
  },
];

// Função adapter removida - usando dados diretos do Supabase

export default function UserProfile() {
  const router = useRouter();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  const { 
    isAuthenticated, 
    showAuthModal, 
    setShowAuthModal, 
    handleAuthModalClose,
    navigateToOrders,
    navigateToWishlist,
    // navigateToChats,
    navigateToAddresses
  } = useAuthNavigation();
  
  const { profile, isLoading } = useProfile();
  // const { data: unreadNotifications } = useUnreadNotifications();
  // const { data: chats = [] } = useChats();
  const { data: orders } = useOrders();
  const { items } = useCart();
  const { items: wishlistItems } = useWishlist();
  
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlistItems?.length || 0;

  // Memoizar o objeto user para garantir que seja recriado quando o profile mudar
  // IMPORTANTE: Este hook deve ser chamado antes de qualquer early return
  const userData = useMemo(() => {
    if (!profile) return null;
    return {
      id: profile.id,
      name: `${profile.first_name} ${profile.last_name}`.trim(),
      email: profile.email,
      avatar: profile.avatar_url || "https://via.placeholder.com/150",
      phone: profile.phone || "",
      dateOfBirth: profile.birth_date || "",
      joinedDate: profile.created_at,
      verified: profile.is_verified,
      preferences: {
        language: (profile.preferred_language as "es" | "pt" | "en") || "pt",
        currency: (profile.preferred_currency as "BRL" | "USD" | "EUR") || "BRL",
        notifications: {
          email: profile.email_notifications || true,
          push: true,
          sms: profile.sms_notifications || false,
          marketing: profile.marketing_emails || true,
        },
        privacy: {
          showEmail: true,
          showPhone: false,
          showProfile: true,
        },
      },
      stats: {
        totalOrders: orders?.length || 0,
        wishlistItems: wishlistCount,
        loyaltyPoints: 0,
        totalSpent: 0,
        reviewsGiven: 0,
      },
    };
  }, [profile, orders, wishlistCount]);

  // Função para lidar com navegação
  const handleNavigation = (item: any) => {
    if (item.id === "delete-account") {
      setShowDeleteModal(true);
      return;
    }

    if (item.route) {
      router.push(item.route as any);
    }
  };

  // Se não está autenticado, mostrar tela de login
  if (!isAuthenticated) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-6">
        <View className="items-center">
          <View className="w-20 h-20 bg-brand-50 rounded-full items-center justify-center mb-6">
            <Ionicons name="person-outline" size={40} color="#7A8450" />
          </View>
          <Text className="text-2xl font-bold text-text-primary text-center mb-3">
            Faça login para acessar seu perfil
          </Text>
          <Text className="text-text-muted text-center mb-8 leading-5">
            Entre com sua conta para ver seus pedidos, lista de desejos e muito mais.
          </Text>
          
          <View className="w-full space-y-3">
            <TouchableOpacity
              onPress={() => router.push('/login')}
              className="bg-brand-500 py-4 rounded-xl items-center"
            >
              <Text className="text-white font-semibold text-base">
                Fazer Login
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/signup-type')}
              className="border border-brand-500 py-4 rounded-xl items-center"
            >
              <Text className="text-brand-500 font-semibold text-base">
                Criar Conta
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push('/home')}
              className="py-3 items-center"
            >
              <Text className="text-text-muted font-medium text-base">
                Voltar para Home
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <Text className="text-text-muted">Carregando...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-6">
        <Text className="text-text-muted text-center">
          Erro ao carregar perfil. Tente novamente.
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/home')}
          className="mt-4 bg-brand-500 px-6 py-3 rounded-xl"
        >
          <Text className="text-white font-medium">Voltar para Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Usando dados diretos do Supabase
  const recentOrders = orders?.slice(0, 3) || [];
  // const unreadChatCount = chats.filter((c) => c.unreadCount > 0).length;
  // const unreadCount = (unreadNotifications?.length || 0) + unreadChatCount;
  const unreadCount = 0; // Temporário até implementar notificações reais

  const handleNavigationItemPress = (item: (typeof navigationItems)[0]) => {
    if (item.id === "delete-account") {
      setShowDeleteModal(true);
      return;
    }

    switch (item.id) {
      case 'orders':
        navigateToOrders();
        break;
      case 'wishlist':
        navigateToWishlist();
        break;
      // case 'chats':
      //   navigateToChats();
      //   break;
      case 'addresses':
        navigateToAddresses();
        break;
      case 'profile':
        router.push(item.route as any);
        break;
      default:
        if (item.route) {
          router.push(item.route as any);
        }
    }
  };

  const renderNavigationItem = ({
    item,
  }: {
    item: (typeof navigationItems)[0];
  }) => (
    <TouchableOpacity
      onPress={() => handleNavigationItemPress(item)}
      className={`bg-cardBg-primary rounded-xl p-4 mb-3 shadow-sm border border-neutral-100 flex-row items-center ${
        item.isDestructive ? 'border-error-200' : ''
      }`}
    >
      <View
        className="w-12 h-12 rounded-full items-center justify-center mr-4"
        style={{ backgroundColor: `${item.color}20` }}
      >
        <Text className="text-icon-primary">
          <Ionicons name={item.icon as any} size={24} color="currentColor" />
        </Text>
      </View>
      <View className="flex-1">
        <Text className="text-text-primary font-semibold text-base">
          {item.title}
        </Text>
        <Text className="text-text-muted text-sm">{item.subtitle}</Text>
      </View>
      <Text className="text-icon-secondary">
        <Ionicons name="chevron-forward-outline" size={20} color="currentColor" />
      </Text>
    </TouchableOpacity>
  );

  return (
    <>
      <SafeLayout>
        <ScrollView
          className="flex-1 bg-background"
          showsVerticalScrollIndicator={false}
        >
      {/* Header do usuário */}
      {userData && (
        <UserHeader 
          user={userData} 
          notificationCount={unreadCount} 
        />
      )}

      <View className="px-5 py-6">
        {/* Pedidos Recentes */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-text-primary">
              Pedidos Recentes
            </Text>
            <TouchableOpacity onPress={navigateToOrders}>
              <Text className="text-text-secondary font-medium">
                Ver Todos
              </Text>
            </TouchableOpacity>
          </View>

          {recentOrders.length > 0 ? (
            recentOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))
          ) : (
            <View className="bg-neutral-50 rounded-xl p-6 items-center">
              <View className="w-16 h-16 bg-neutral-200 rounded-full items-center justify-center mb-4">
                <Ionicons name="bag-outline" size={32} color="#737373" />
              </View>
              <Text className="text-lg font-semibold text-text-primary mb-2">
                Nenhum pedido encontrado
              </Text>
              <Text className="text-text-muted text-center mb-4">
                Você ainda não fez nenhum pedido.
              </Text>
              <TouchableOpacity 
                onPress={() => router.push("/home")}
                className="bg-cta px-6 py-3 rounded-full"
              >
                <Text className="text-white font-medium">Começar a Comprar</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Menu de Navegação */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-text-primary mb-4">Menu</Text>

          <FlatList
            data={navigationItems}
            renderItem={renderNavigationItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>

        {/* Programa de Fidelidade - REMOVIDO (não existe no banco ainda) */}

        {/* Footer com configurações */}
        <View className="border-t border-neutral-200 pt-6">
          <TouchableOpacity className="flex-row items-center justify-center py-4">
            <Text className="text-error-500">
              <Ionicons name="log-out-outline" size={20} color="currentColor" />
            </Text>
            <Text className="text-error-500 font-medium ml-2">Sair da Conta</Text>
          </TouchableOpacity>
        </View>
      </View>
        </ScrollView>
        
        {/* Tab Bar fixa - Navbar (mesma da homepage) */}
        <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-primary-400 shadow-lg">
          <TouchableOpacity
            className="items-center flex-1"
            onPress={() => router.push("/home")}
          >
            <View className="h-8 items-center justify-center">
              <Image
                source={{ uri: STORAGE_URLS.LOGO_SMALL() }}
                className="w-10 h-10"
                resizeMode="contain"
              />
            </View>
            <Text className={`text-[11px] mt-[2px] ${pathname === '/home' ? 'text-brand-400' : 'text-black'}`}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="items-center flex-1"
            onPress={() => router.push("/stores")}
          >
            <Ionicons name="search" size={26} color={pathname === '/stores' ? '#E6A57E' : '#000000'} />
            <Text className={`text-[11px] mt-[2px] ${pathname === '/stores' ? 'text-brand-400' : 'text-black'}`}>
              Search
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="items-center flex-1"
            onPress={() => router.push("/guide" as any)}
          >
            <Ionicons name="library-outline" size={26} color={pathname === '/guide' ? '#E6A57E' : '#000000'} />
            <Text className={`text-[11px] mt-[2px] ${pathname === '/guide' ? 'text-brand-400' : 'text-black'}`}>
              Guia
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="items-center flex-1"
            onPress={() => router.push("/cart")}
          >
            <View>
              <Ionicons name="cart-outline" size={26} color={pathname === '/cart' ? '#E6A57E' : '#000000'} />
              {cartCount > 0 && (
                <View
                  className="absolute -top-2 -right-2 bg-indicator-counter rounded-full min-w-5 h-5 justify-center items-center px-1"
                >
                  <Text className="text-white text-xs font-bold">
                    {cartCount}
                  </Text>
                </View>
              )}
            </View>
            <Text className={`text-[11px] mt-[2px] ${pathname === '/cart' ? 'text-brand-400' : 'text-black'}`}>Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="items-center flex-1"
            onPress={() => {}}
          >
            <Ionicons name="person-outline" size={26} color={pathname === '/user' || pathname?.startsWith('/user/') ? '#E6A57E' : '#000000'} />
            <Text className={`text-[11px] mt-[2px] ${pathname === '/user' || pathname?.startsWith('/user/') ? 'text-brand-400' : 'text-black'}`}>
              Profile
            </Text>
          </TouchableOpacity>
        </View>
      </SafeLayout>

      {/* Modal de autenticação obrigatória */}
      <AuthRequiredModal
        visible={showAuthModal}
        onClose={handleAuthModalClose}
        title="Login Necessário"
        message="Para acessar esta funcionalidade, você precisa fazer login ou criar uma conta."
      />

      {/* Modal de deletar conta */}
      <DeleteAccountModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        userType={profile?.user_type || "CLIENT"}
      />
    </>
  );
}
