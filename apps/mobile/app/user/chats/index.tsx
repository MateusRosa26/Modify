import React from "react";
import { View, Text, TouchableOpacity, Image, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useChats } from "../../../mock/hooks/useChats";
import { ChatThread } from "../../../mock/types/chat";

export default function ChatList() {
  const router = useRouter();
  const { data: threads = [] } = useChats();

  const renderItem = ({ item }: { item: ChatThread }) => (
    <TouchableOpacity
      onPress={() => router.push(`/user/chats/${item.id}`)}
      className="flex-row items-center bg-white p-4 mb-3 rounded-2xl shadow-sm border border-gray-100"
    >
      <Image
        source={{ uri: item.sellerAvatar }}
        className="w-12 h-12 rounded-full mr-3"
      />
      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-1">
          <Text className="text-primary font-semibold text-base" numberOfLines={1}>
            {item.sellerName}
          </Text>
          <Text className="text-xs text-gray-400">
            {new Date(item.updatedAt).toLocaleDateString("pt-BR", {
              month: "2-digit",
              day: "2-digit",
            })}
          </Text>
        </View>
        <Text className="text-gray-600 text-sm" numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
      {item.unreadCount > 0 && (
        <View className="ml-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center">
          <Text className="text-white text-xs font-bold">
            {item.unreadCount > 9 ? "9+" : item.unreadCount}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center px-5 py-6 border-b border-gray-100 bg-white">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#7A8450" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-primary flex-1">Chats</Text>
      </View>

      {/* Lista de conversas */}
      <FlatList
        data={threads}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        className="px-5 py-6"
        ListFooterComponent={null}
      />
    </View>
  );
} 