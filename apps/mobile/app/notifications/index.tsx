import React, { useState, useMemo } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { NotificationCard } from "../../components/NotificationCard";
// TODO: substituir por hook real
// import { useNotifications } from '../../hooks/use-notifications';
import { Notification } from "../../mock/types/user";

const filterOptions = [
  { key: "all", label: "Todas", icon: "notifications-outline" },
  { key: "unread", label: "Não Lidas", icon: "radio-button-on-outline" },
  { key: "read", label: "Lidas", icon: "checkmark-circle-outline" },
];

const typeFilters = [
  { key: "all", label: "Todos os Tipos", icon: "list-outline" },
  { key: "order_update", label: "Pedidos", icon: "bag-outline" },
  { key: "shipping_update", label: "Envios", icon: "car-outline" },
  { key: "promotion", label: "Promoções", icon: "pricetag-outline" },
  { key: "support_response", label: "Suporte", icon: "chatbubble-outline" },
];

export default function NotificationsPage() {
  const router = useRouter();
  const { data: notifications = [] } = useNotifications();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("all");

  const filteredNotifications = useMemo(() => {
    let filtered = notifications;

    // Filtrar por status de leitura
    if (selectedFilter === "read") {
      filtered = filtered.filter((notification) => notification.read);
    } else if (selectedFilter === "unread") {
      filtered = filtered.filter((notification) => !notification.read);
    }

    // Filtrar por tipo
    if (selectedTypeFilter !== "all") {
      filtered = filtered.filter(
        (notification) => notification.type === selectedTypeFilter
      );
    }

    // Ordenar por data (mais recentes primeiro)
    return filtered.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [notifications, selectedFilter, selectedTypeFilter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = (notificationId: string) => {
    console.log("Marking as read:", notificationId);
    // Implementar lógica de marcar como lida
  };

  const handleMarkAllAsRead = () => {
    console.log("Marking all as read");
    // Implementar lógica de marcar todas como lidas
  };

  const handleClearAll = () => {
    console.log("Clearing all notifications");
    // Implementar lógica de limpar todas as notificações
  };

  const renderNotificationItem = ({ item }: { item: Notification }) => (
    <NotificationCard notification={item} onMarkAsRead={handleMarkAsRead} />
  );

  const renderFilterOption = ({
    item,
  }: {
    item: (typeof filterOptions)[0];
  }) => {
    const isSelected = selectedFilter === item.key;
    const count =
      item.key === "all"
        ? notifications.length
        : item.key === "unread"
          ? notifications.filter((n) => !n.read).length
          : notifications.filter((n) => n.read).length;

    return (
      <TouchableOpacity
        onPress={() => setSelectedFilter(item.key)}
        className={`mr-3 px-4 py-3 rounded-full border flex-row items-center ${
          isSelected ? "bg-primary border-primary" : "bg-white border-gray-200"
        }`}
      >
        <Ionicons
          name={item.icon as any}
          size={16}
          color={isSelected ? "white" : "#7A8450"}
        />
        <Text
          className={`ml-2 font-medium ${
            isSelected ? "text-white" : "text-black"
          }`}
        >
          {item.label}
        </Text>
        <View
          className={`ml-2 px-2 py-1 rounded-full ${
            isSelected ? "bg-white/20" : "bg-gray-100"
          }`}
        >
          <Text
            className={`text-xs font-bold ${
              isSelected ? "text-white" : "text-gray-600"
            }`}
          >
            {count}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderTypeFilterOption = ({
    item,
  }: {
    item: (typeof typeFilters)[0];
  }) => {
    const isSelected = selectedTypeFilter === item.key;
    const count =
      item.key === "all"
        ? notifications.length
        : notifications.filter((n) => n.type === item.key).length;

    return (
      <TouchableOpacity
        onPress={() => setSelectedTypeFilter(item.key)}
        className={`mr-3 px-4 py-3 rounded-full border flex-row items-center ${
          isSelected
            ? "bg-secondary border-secondary"
            : "bg-white border-gray-200"
        }`}
      >
        <Ionicons
          name={item.icon as any}
          size={16}
          color={isSelected ? "white" : "#E6A57E"}
        />
        <Text
          className={`ml-2 font-medium ${
            isSelected ? "text-white" : "text-secondary"
          }`}
        >
          {item.label}
        </Text>
        {count > 0 && (
          <View
            className={`ml-2 px-2 py-1 rounded-full ${
              isSelected ? "bg-white/20" : "bg-gray-100"
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                isSelected ? "text-white" : "text-gray-600"
              }`}
            >
              {count}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white px-5 py-6 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <Ionicons name="arrow-back" size={24} color="#7A8450" />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-black">Notificações</Text>
            {unreadCount > 0 && (
              <View className="ml-3 bg-red-500 rounded-full w-6 h-6 items-center justify-center">
                <Text className="text-white text-xs font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            )}
          </View>
          <View className="flex-row items-center">
            {unreadCount > 0 && (
              <TouchableOpacity onPress={handleMarkAllAsRead} className="mr-3">
                <Ionicons
                  name="checkmark-done-outline"
                  size={24}
                  color="#7A8450"
                />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={handleClearAll}>
              <Ionicons name="trash-outline" size={24} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Estatísticas */}
        {notifications.length > 0 && (
          <View className="flex-row justify-around mt-6 bg-gray-50 rounded-xl p-4">
            <View className="items-center">
              <Text className="text-lg font-bold text-primary">
                {notifications.length}
              </Text>
              <Text className="text-gray-600 text-sm">Total</Text>
            </View>
            <View className="items-center">
              <Text className="text-lg font-bold text-red-600">
                {unreadCount}
              </Text>
              <Text className="text-gray-600 text-sm">Não Lidas</Text>
            </View>
            <View className="items-center">
              <Text className="text-lg font-bold text-green-600">
                {notifications.filter((n) => n.read).length}
              </Text>
              <Text className="text-gray-600 text-sm">Lidas</Text>
            </View>
          </View>
        )}
      </View>

      {/* Filtros */}
      {notifications.length > 0 && (
        <View className="bg-white px-5 py-4 border-b border-gray-100">
          <Text className="text-base font-semibold text-primary mb-3">
            Status
          </Text>
          <FlatList
            data={filterOptions}
            renderItem={renderFilterOption}
            keyExtractor={(item) => item.key}
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-4"
          />

          <Text className="text-base font-semibold text-primary mb-3">
            Tipo
          </Text>
          <FlatList
            data={typeFilters}
            renderItem={renderTypeFilterOption}
            keyExtractor={(item) => item.key}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      )}

      {/* Lista de notificações */}
      <View className="flex-1 px-5 py-6">
        {filteredNotifications.length > 0 ? (
          <FlatList
            data={filteredNotifications}
            renderItem={renderNotificationItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        ) : notifications.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Ionicons
                name="notifications-outline"
                size={32}
                color="#A3B18A"
              />
            </View>
            <Text className="text-xl font-semibold text-primary mb-2">
              Nenhuma notificação
            </Text>
            <Text className="text-gray-600 text-center mb-6 px-8">
              Suas notificações aparecerão aqui quando você tiver atualizações.
            </Text>
          </View>
        ) : (
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="filter-outline" size={32} color="#A3B18A" />
            </View>
            <Text className="text-xl font-semibold text-primary mb-2">
              Nenhuma notificação encontrada
            </Text>
            <Text className="text-gray-600 text-center mb-6 px-8">
              Nenhuma notificação corresponde aos filtros selecionados.
            </Text>
            <TouchableOpacity
              onPress={() => {
                setSelectedFilter("all");
                setSelectedTypeFilter("all");
              }}
              className="bg-primary px-6 py-3 rounded-full"
            >
              <Text className="text-white font-medium">Limpar Filtros</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
