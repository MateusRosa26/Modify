import React, { useState, useMemo } from "react";
import { View, Text, FlatList, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { OrderCard } from "../../../components/OrderCard";
import { useUserOrders } from "../../../hooks/use-user-orders";
import type { UIOrder as Order } from "../../../hooks/use-user-orders";

const statusFilters = [
  { key: "all", label: "Todos", icon: "list-outline" },
  { key: "pending", label: "Pendentes", icon: "time-outline" },
  { key: "processing", label: "Processando", icon: "build-outline" },
  { key: "shipped", label: "Enviados", icon: "car-outline" },
  { key: "delivered", label: "Entregues", icon: "checkmark-circle-outline" },
  { key: "cancelled", label: "Cancelados", icon: "close-circle-outline" },
];

export default function OrdersList() {
  const router = useRouter();
  const { data: orders = [] } = useUserOrders();
  const [selectedFilter, setSelectedFilter] = useState("all");

  const filteredOrders = useMemo(() => {
    if (selectedFilter === "all") return orders;
    return orders.filter((order: Order) => order.status === selectedFilter);
  }, [orders, selectedFilter]);

  const getOrdersCountByStatus = (status: string) => {
    if (status === "all") return orders.length;
    return orders.filter((order: Order) => order.status === status).length;
  };

  const renderFilterItem = ({ item }: { item: (typeof statusFilters)[0] }) => {
    const isSelected = selectedFilter === item.key;
    const count = getOrdersCountByStatus(item.key);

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

  const renderOrderItem = ({ item }: { item: Order }) => (
    <OrderCard order={item} showReorderButton={true} />
  );

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white px-5 py-6 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <Ionicons name="arrow-back" size={24} color="#7A8450" />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-black">Meus Pedidos</Text>
          </View>
          <TouchableOpacity>
            <Ionicons name="search-outline" size={24} color="#7A8450" />
          </TouchableOpacity>
        </View>

        {/* Estatísticas rápidas */}
        <View className="flex-row justify-around mt-6 bg-gray-50 rounded-xl p-4">
          <View className="items-center">
            <Text className="text-lg font-bold text-primary">
              {orders.length}
            </Text>
            <Text className="text-gray-600 text-sm">Total</Text>
          </View>
          <View className="items-center">
            <Text className="text-lg font-bold text-green-600">
              {orders.filter((o) => o.status === "delivered").length}
            </Text>
            <Text className="text-gray-600 text-sm">Entregues</Text>
          </View>
          <View className="items-center">
            <Text className="text-lg font-bold text-blue-600">
              {
                orders.filter((o) =>
                  ["pending", "processing", "shipped"].includes(o.status)
                ).length
              }
            </Text>
            <Text className="text-gray-600 text-sm">Em Andamento</Text>
          </View>
        </View>
      </View>

      {/* Filtros */}
      <View className="px-5 py-4">
        <FlatList
          data={statusFilters}
          renderItem={renderFilterItem}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 20 }}
        />
      </View>

      {/* Lista de pedidos */}
      <View className="flex-1 px-5">
        {filteredOrders.length > 0 ? (
          <FlatList
            data={filteredOrders}
            renderItem={renderOrderItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        ) : (
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="bag-outline" size={32} color="#A3B18A" />
            </View>
            <Text className="text-xl font-semibold text-primary mb-2">
              Nenhum pedido encontrado
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              {selectedFilter === "all"
                ? "Você ainda não fez nenhum pedido."
                : `Não há pedidos com status "${statusFilters.find((f) => f.key === selectedFilter)?.label}".`}
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/sellers")}
              className="bg-primary px-6 py-3 rounded-full"
            >
              <Text className="text-white font-medium">Começar a Comprar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}
