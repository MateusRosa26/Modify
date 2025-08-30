import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { UIOrder as Order } from "../hooks/use-user-orders";

interface OrderCardProps {
  order: Order;
  showReorderButton?: boolean;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  showReorderButton = true,
}) => {
  const router = useRouter();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-100 text-green-800";
      case "shipped":
        return "bg-blue-100 text-blue-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-orange-100 text-orange-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "returned":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "delivered":
        return "Entregue";
      case "shipped":
        return "Enviado";
      case "processing":
        return "Processando";
      case "pending":
        return "Pendente";
      case "cancelled":
        return "Cancelado";
      case "returned":
        return "Devolvido";
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  const handleViewOrder = () => {
    router.push(`/orders/${order.id}`);
  };

  const handleReorder = () => {
    // Implementar lógica de recompra
    console.log("Reordering:", order.id);
  };

  return (
    <TouchableOpacity
      onPress={handleViewOrder}
      className="bg-cardBg-primary rounded-xl p-4 mb-4 shadow-sm border border-neutral-100"
    >
      {/* Header do pedido */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <Text className="text-text-muted text-sm">Pedido </Text>
          <Text className="text-text-primary font-semibold">#{order.id.slice(-6)}</Text>
        </View>
        <View
          className={`px-3 py-1 rounded-full ${getStatusColor(order.status)}`}
        >
          <Text className="text-xs font-medium">
            {getStatusText(order.status)}
          </Text>
        </View>
      </View>

      {/* Informações do pedido */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-text-muted text-sm">
          {formatDate(order.orderDate)}
        </Text>
        <Text className="text-lg font-bold text-text-primary">
          R$ {order.totalAmount.toFixed(2)}
        </Text>
      </View>

      {/* Itens do pedido */}
      <View className="mb-4">
        {order.items.slice(0, 2).map((item, index) => (
          <View key={item.id} className="flex-row items-center mb-2">
            <Image
              source={{ uri: item.productImage || undefined }}
              className="w-12 h-12 rounded-lg mr-3"
            />
            <View className="flex-1">
              <Text className="text-text-primary font-medium text-sm" numberOfLines={1}>
                {item.productName}
              </Text>
              <Text className="text-text-muted text-xs">
                {item.sellerName} • Qtd: {item.quantity}
              </Text>
            </View>
          </View>
        ))}
        {order.items.length > 2 && (
          <Text className="text-text-muted text-xs ml-15">
            +{order.items.length - 2} item(s) adicional(is)
          </Text>
        )}
      </View>

      {/* Ações */}
      <View className="flex-row items-center justify-between border-t border-neutral-100 pt-3">
        <TouchableOpacity
          onPress={handleViewOrder}
          className="flex-row items-center"
        >
          <Text className="text-icon-primary">
            <Ionicons name="eye-outline" size={16} color="currentColor" />
          </Text>
          <Text className="text-text-secondary text-sm font-medium ml-2">Ver Detalhes</Text>
        </TouchableOpacity>

        {showReorderButton && order.status === "delivered" && (
          <TouchableOpacity
            onPress={handleReorder}
            className="flex-row items-center bg-cta px-4 py-2 rounded-full"
          >
            <Ionicons name="refresh-outline" size={16} color="white" />
            <Text className="text-white text-sm font-medium ml-2">
              Recomprar
            </Text>
          </TouchableOpacity>
        )}

        {order.trackingNumber && (
          <TouchableOpacity className="flex-row items-center">
            <Text className="text-icon-primary">
              <Ionicons name="location-outline" size={16} color="currentColor" />
            </Text>
            <Text className="text-text-secondary text-sm font-medium ml-2">Rastrear</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
};
