import React, { useState, useCallback, useMemo } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSellerOrders, SellerOrder } from "../../../hooks/use-seller-orders";

type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_CONFIRMED"
  | "IN_PRODUCTION"
  | "READY_TO_SHIP"
  | "SHIPPED"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "REFUNDED"
  | "DISPUTED";

const STATUS_FILTERS = [
  { key: "all", label: "Todos" },
  { key: "PENDING_PAYMENT", label: "Pendentes" },
  { key: "PAYMENT_CONFIRMED", label: "Confirmados" },
  { key: "IN_PRODUCTION", label: "Em produção" },
  { key: "COMPLETED", label: "Concluídos" },
];

export default function SellerOrders() {
  const router = useRouter();
  const { orders, isLoading, error, refetch } = useSellerOrders();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState("all");

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    if (filter === "all") return orders;
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const renderOrder = ({ item }: { item: SellerOrder }) => {
    // Preparar exibição dos produtos com tamanho e cor
    let productDisplay: string | React.ReactNode = "Produto não encontrado";
    
    if (item.items && item.items.length > 0) {
      // Se houver apenas um item, mostrar com tamanho e cor
      if (item.items.length === 1) {
        const orderItem = item.items[0];
        const quantity = orderItem.quantity || 1;
        const productName = orderItem.product?.name || "Produto não encontrado";
        let displayText = `${quantity}x ${productName}`;
        
        if (orderItem.selected_size) {
          displayText += ` - Tamanho: ${orderItem.selected_size}`;
        }
        if (orderItem.selected_color) {
          displayText += ` - Cor: ${orderItem.selected_color}`;
        }
        
        productDisplay = displayText;
      } else {
        // Múltiplos itens: mostrar cada item em uma linha com tamanho e cor
        productDisplay = item.items.map((orderItem, index) => {
          const quantity = orderItem.quantity || 1;
          const productName = orderItem.product?.name || "Produto não encontrado";
          let displayText = `${quantity}x ${productName}`;
          
          if (orderItem.selected_size) {
            displayText += ` - Tamanho: ${orderItem.selected_size}`;
          }
          if (orderItem.selected_color) {
            displayText += ` - Cor: ${orderItem.selected_color}`;
          }
          
          return (
            <Text key={index} className="text-sm text-text-secondary">
              {displayText}
            </Text>
          );
        });
      }
    }
    
    const statusColor: Record<OrderStatus, string> = {
      PENDING_PAYMENT: "bg-amber-100 text-amber-800",
      PAYMENT_CONFIRMED: "bg-green-100 text-green-800",
      IN_PRODUCTION: "bg-blue-100 text-blue-800",
      READY_TO_SHIP: "bg-purple-100 text-purple-800",
      SHIPPED: "bg-indigo-100 text-indigo-800",
      DELIVERED: "bg-gray-100 text-gray-800",
      COMPLETED: "bg-green-100 text-green-800",
      CANCELLED: "bg-red-100 text-red-800",
      REFUNDED: "bg-orange-100 text-orange-800",
      DISPUTED: "bg-yellow-100 text-yellow-800",
    };

    const statusText: Record<OrderStatus, string> = {
      PENDING_PAYMENT: "Pendente",
      PAYMENT_CONFIRMED: "Confirmado",
      IN_PRODUCTION: "Produção",
      READY_TO_SHIP: "Pronto",
      SHIPPED: "Enviado",
      DELIVERED: "Entregue",
      COMPLETED: "Concluído",
      CANCELLED: "Cancelado",
      REFUNDED: "Reembolsado",
      DISPUTED: "Disputado",
    };

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() =>
          router.push({
            pathname: "/seller-dashboard/orders/[id]",
            params: { id: item.id },
          })
        }
        className="bg-cardBg-primary rounded-lg p-4 mb-3 shadow-sm border border-neutral-100"
      >
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-1">
            <Text className="font-semibold text-text-primary">
              #{item.order_number || item.id.slice(0, 8)}
            </Text>
            <Text className="text-sm text-text-secondary mt-0.5">
              {item.customer_name || 'Cliente'}
            </Text>
          </View>
          <Text className="text-text-secondary text-xs">
            {item.order_date 
              ? new Date(item.order_date).toLocaleDateString("pt-BR")
              : item.created_at 
                ? new Date(item.created_at).toLocaleDateString("pt-BR")
                : "Data não disponível"}
          </Text>
        </View>
        {typeof productDisplay === 'string' ? (
          <Text className="text-sm text-text-secondary mb-2" numberOfLines={1}>
            {productDisplay}
          </Text>
        ) : (
          <View className="mb-2">
            {productDisplay}
          </View>
        )}
        <View className="flex-row items-center justify-between">
          <View
            className={`px-2 py-1 rounded-full ${statusColor[item.status] || "bg-gray-100 text-gray-800"}`}
          >
            <Text className="text-xs font-medium">
              {statusText[item.status] || "Desconhecido"}
            </Text>
          </View>
          <Text className="font-bold text-text-primary">
            R$ {(item.total_amount || 0).toFixed(2)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View className="items-center justify-center mt-20">
      <Text className="text-icon-neutral">
        <Ionicons name="receipt-outline" size={48} color="currentColor" />
      </Text>
      <Text className="mt-4 text-text-secondary">
        Nenhum pedido encontrado.
      </Text>
    </View>
  );

  const handleBack = () => {
    router.push('/seller-dashboard/' as any);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header simples */}
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity
          onPress={handleBack}
          className="p-2 rounded-full bg-neutral-100"
        >
          <Image
            source={require("../../../assets/Icons/Icones Principais/Voltar.webp")}
            style={{ 
              width: 32, 
              height: 32,
              tintColor: '#1F2937'
            }}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text-primary">Pedidos</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Filtros */}
      <View className="px-4 py-3 bg-cardBg-primary border-b border-neutral-100 flex-row gap-2">
        {STATUS_FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            onPress={() => setFilter(f.key)}
            className={`px-3 py-1 rounded-full ${filter === f.key ? "bg-cta" : "bg-neutral-100"}`}
          >
            <Text
              className={`${filter === f.key ? "text-white" : "text-text-secondary"} text-xs font-medium`}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        renderItem={renderOrder}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmpty}
      />
    </SafeAreaView>
  );
}
