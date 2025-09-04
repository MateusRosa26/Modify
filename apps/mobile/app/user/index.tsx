import React from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { UserHeader } from "../../components/UserHeader";
import { OrderCard } from "../../components/OrderCard";
import { AuthRequiredModal } from "../../components/AuthRequiredModal";
import { useProfile } from "../../hooks/use-profile";
import { useOrders } from "../../hooks/use-orders-supabase";
import { useUnreadNotifications } from "../../mock/hooks/useNotifications";
import { useChats } from "../../mock/hooks/useChats";
import { useAuthNavigation } from "../../hooks/use-auth-navigation";
import { User } from "../../mock/types/user";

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
  {
    id: "chats",
    title: "Chats",
    subtitle: "Converse com vendedores",
    icon: "chatbubble-outline",
    route: "/user/chats",
    color: "#7A8450",
  },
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
    subtitle: "Central de ajuda e chat",
    icon: "headset-outline",
    route: "/user/support",
    color: "#F59E0B",
  },
  {
    id: "faq",
    title: "FAQ",
    subtitle: "Perguntas frequentes",
    icon: "help-circle-outline",
    route: "/faq",
    color: "#10B981",
  },
  {
    id: "legal",
    title: "Legal",
    subtitle: "Políticas e privacidade",
    icon: "document-text-outline",
    route: "/user/legal",
    color: "#6B7280",
  },
];

// Função para adaptar UserProfile para User (mock)
const adaptProfileToUser = (profile: any): User => {
  return {
    id: profile.id,
    name: `${profile.first_name} ${profile.last_name}`.trim(),
    email: profile.email,
    avatar: "https://via.placeholder.com/150", // Placeholder por enquanto
    phone: profile.phone || "",
    dateOfBirth: profile.birth_date || "",
    joinedDate: profile.created_at,
    verified: profile.is_verified,
    preferences: {
      language: profile.preferred_language || "pt",
      currency: profile.preferred_currency || "BRL",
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
      totalOrders: 0, // Mock por enquanto
      wishlistItems: 0, // Mock por enquanto
      loyaltyPoints: 0, // Mock por enquanto
      totalSpent: 0, // Mock por enquanto
      reviewsGiven: 0, // Mock por enquanto
    },
  };
};

export default function UserProfile() {
  const router = useRouter();
  const { 
    isAuthenticated, 
    showAuthModal, 
    setShowAuthModal, 
    handleAuthModalClose,
    navigateToOrders,
    navigateToWishlist,
    navigateToChats,
    navigateToAddresses
  } = useAuthNavigation();
  
  const { profile, isLoading } = useProfile();
  const { data: orders } = useOrders();
  const { data: unreadNotifications } = useUnreadNotifications();
  const { data: chats = [] } = useChats();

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

  const user = adaptProfileToUser(profile);
  const recentOrders = orders?.slice(0, 3) || [];
  const unreadChatCount = chats.filter((c) => c.unreadCount > 0).length;
  const unreadCount = (unreadNotifications?.length || 0) + unreadChatCount;

  const handleNavigationItemPress = (item: (typeof navigationItems)[0]) => {
    switch (item.id) {
      case 'orders':
        navigateToOrders();
        break;
      case 'wishlist':
        navigateToWishlist();
        break;
      case 'chats':
        navigateToChats();
        break;
      case 'addresses':
        navigateToAddresses();
        break;
      case 'profile':
        router.push(item.route as any);
        break;
      default:
        router.push(item.route as any);
    }
  };

  const renderNavigationItem = ({
    item,
  }: {
    item: (typeof navigationItems)[0];
  }) => (
    <TouchableOpacity
      onPress={() => handleNavigationItemPress(item)}
      className="bg-cardBg-primary rounded-xl p-4 mb-3 shadow-sm border border-neutral-100 flex-row items-center"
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
      <ScrollView
        className="flex-1 bg-background"
        showsVerticalScrollIndicator={false}
      >
      {/* Header do usuário */}
      <UserHeader user={user} notificationCount={unreadCount} />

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
                onPress={() => router.push("/")}
                className="bg-cta px-6 py-3 rounded-full"
              >
                <Text className="text-white font-medium">Começar a Comprar</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Ações Rápidas */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Ações Rápidas
          </Text>

          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              onPress={navigateToChats}
              className="flex-1 bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100 items-center"
            >
              <View className="w-14 h-14 bg-cta rounded-full items-center justify-center mb-3">
                <Ionicons name="chatbubble-outline" size={28} color="white" />
              </View>
                             <Text className="text-text-primary font-medium text-sm text-center">
                 Chats
               </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={navigateToWishlist}
              className="flex-1 bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100 items-center"
            >
              <View className="w-12 h-12 bg-error-50 rounded-full items-center justify-center mb-3">
                <Text className="text-error-500">
                  <Ionicons name="heart-outline" size={24} color="currentColor" />
                </Text>
              </View>
                             <Text className="text-text-primary font-medium text-sm text-center">
                 Ver Favoritos
               </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/faq")}
              className="flex-1 bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100 items-center"
            >
              <View className="w-12 h-12 bg-success-50 rounded-full items-center justify-center mb-3">
                <Text className="text-success-500">
                  <Ionicons
                    name="help-circle-outline"
                    size={24}
                    color="currentColor"
                  />
                </Text>
              </View>
                             <Text className="text-text-primary font-medium text-sm text-center">
                 FAQ
               </Text>
            </TouchableOpacity>
          </View>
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

        {/* Programa de Fidelidade */}
        <View className="bg-gradient-to-r from-brand-50 to-brand-100 rounded-xl p-4 mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-text-primary font-bold text-lg">
              Programa de Fidelidade
            </Text>
            <Text className="text-brand-500">
              <Ionicons name="star" size={24} color="currentColor" />
            </Text>
          </View>
          <Text className="text-text-muted mb-3">
            Você tem{" "}
            <Text className="font-bold text-brand-500">
              {user.stats.loyaltyPoints} pontos
            </Text>
          </Text>
          <TouchableOpacity className="bg-cta px-4 py-2 rounded-full self-start">
            <Text className="text-white font-medium">Ver Benefícios</Text>
          </TouchableOpacity>
        </View>

        {/* Footer com configurações */}
        <View className="border-t border-neutral-200 pt-6">
          <TouchableOpacity className="flex-row items-center justify-center py-4">
            <Text className="text-icon-primary">
              <Ionicons name="settings-outline" size={20} color="currentColor" />
            </Text>
                         <Text className="text-text-primary font-medium ml-2">
               Configurações da Conta
             </Text>
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center justify-center py-4">
            <Text className="text-error-500">
              <Ionicons name="log-out-outline" size={20} color="currentColor" />
            </Text>
            <Text className="text-error-500 font-medium ml-2">Sair da Conta</Text>
          </TouchableOpacity>
        </View>
      </View>
      </ScrollView>

      {/* Modal de autenticação obrigatória */}
      <AuthRequiredModal
        visible={showAuthModal}
        onClose={handleAuthModalClose}
        title="Login Necessário"
        message="Para acessar esta funcionalidade, você precisa fazer login ou criar uma conta."
      />
    </>
  );
}
