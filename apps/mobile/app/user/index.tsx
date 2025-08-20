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
import { useProfile } from "../../hooks/use-profile";
import { useOrders } from "../../mock/hooks/useOrders";
import { useUnreadNotifications } from "../../mock/hooks/useNotifications";
import { useChats } from "../../mock/hooks/useChats";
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
  const { profile, isLoading, error, refetch } = useProfile();
  const { data: orders } = useOrders();
  const { data: unreadNotifications } = useUnreadNotifications();
  const { data: chats = [] } = useChats();

  if (isLoading || !profile) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        {error ? (
          <>
            <Text className="text-red-500 mb-3">{`${(error as any)?.message || "Erro ao carregar perfil"}`}</Text>
            <TouchableOpacity
              onPress={() => refetch()}
              className="bg-primary px-4 py-2 rounded-full"
            >
              <Text className="text-white font-semibold">Tentar novamente</Text>
            </TouchableOpacity>
          </>
        ) : (
          <Text className="text-gray-500">Carregando...</Text>
        )}
      </View>
    );
  }

  const user = adaptProfileToUser(profile);
  const recentOrders = orders?.slice(0, 3) || [];
  const unreadChatCount = chats.filter((c) => c.unreadCount > 0).length;
  const unreadCount = (unreadNotifications?.length || 0) + unreadChatCount;

  const renderNavigationItem = ({
    item,
  }: {
    item: (typeof navigationItems)[0];
  }) => (
    <TouchableOpacity
      onPress={() => router.push(item.route as any)}
      className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100 flex-row items-center"
    >
      <View
        className="w-12 h-12 rounded-full items-center justify-center mr-4"
        style={{ backgroundColor: `${item.color}20` }}
      >
        <Ionicons name={item.icon as any} size={24} color={item.color} />
      </View>
      <View className="flex-1">
        <Text className="text-primary font-semibold text-base">
          {item.title}
        </Text>
        <Text className="text-gray-600 text-sm">{item.subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward-outline" size={20} color="#A3B18A" />
    </TouchableOpacity>
  );

  return (
    <ScrollView
      className="flex-1 bg-background"
      showsVerticalScrollIndicator={false}
    >
      {/* Header do usuário */}
      <UserHeader user={user} notificationCount={unreadCount} />

      <View className="px-5 py-6">
        {/* Pedidos Recentes */}
        {recentOrders.length > 0 && (
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-primary">
                Pedidos Recentes
              </Text>
              <TouchableOpacity onPress={() => router.push("/user/orders")}>
                <Text className="text-primary-light font-medium">
                  Ver Todos
                </Text>
              </TouchableOpacity>
            </View>

            {recentOrders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </View>
        )}

        {/* Ações Rápidas */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-primary mb-4">
            Ações Rápidas
          </Text>

          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              onPress={() => router.push("/user/chats")}
              className="flex-1 bg-white rounded-xl p-4 shadow-sm border border-gray-100 items-center"
            >
              <View className="w-14 h-14 bg-primary/90 rounded-full items-center justify-center mb-3">
                <Ionicons name="chatbubble-outline" size={28} color="white" />
              </View>
              <Text className="text-primary font-medium text-sm text-center">
                Chats
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/user/wishlist")}
              className="flex-1 bg-white rounded-xl p-4 shadow-sm border border-gray-100 items-center"
            >
              <View className="w-12 h-12 bg-red-100 rounded-full items-center justify-center mb-3">
                <Ionicons name="heart-outline" size={24} color="#EF4444" />
              </View>
              <Text className="text-primary font-medium text-sm text-center">
                Ver Favoritos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.push("/faq")}
              className="flex-1 bg-white rounded-xl p-4 shadow-sm border border-gray-100 items-center"
            >
              <View className="w-12 h-12 bg-green-100 rounded-full items-center justify-center mb-3">
                <Ionicons
                  name="help-circle-outline"
                  size={24}
                  color="#10B981"
                />
              </View>
              <Text className="text-primary font-medium text-sm text-center">
                FAQ
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Menu de Navegação */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-primary mb-4">Menu</Text>

          <FlatList
            data={navigationItems}
            renderItem={renderNavigationItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>

        {/* Programa de Fidelidade */}
        <View className="bg-gradient-to-r from-secondary/20 to-primary/20 rounded-xl p-4 mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-primary font-bold text-lg">
              Programa de Fidelidade
            </Text>
            <Ionicons name="star" size={24} color="#E6A57E" />
          </View>
          <Text className="text-gray-700 mb-3">
            Você tem{" "}
            <Text className="font-bold text-primary">
              {user.stats.loyaltyPoints} pontos
            </Text>
          </Text>
          <TouchableOpacity className="bg-primary px-4 py-2 rounded-full self-start">
            <Text className="text-white font-medium">Ver Benefícios</Text>
          </TouchableOpacity>
        </View>

        {/* Footer com configurações */}
        <View className="border-t border-gray-200 pt-6">
          <TouchableOpacity className="flex-row items-center justify-center py-4">
            <Ionicons name="settings-outline" size={20} color="#7A8450" />
            <Text className="text-primary font-medium ml-2">
              Configurações da Conta
            </Text>
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center justify-center py-4">
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text className="text-red-500 font-medium ml-2">Sair da Conta</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
