import React from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAddresses } from "../../../mock/hooks/useAddresses";
import { AddressCard } from "../../../components/AddressCard";

export default function AddressList() {
  const router = useRouter();
  const { data: addresses = [] } = useAddresses();

  const handleAddAddress = () => {
    router.push("/user/addresses/add");
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-background-surface px-5 py-6 border-b border-neutral-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <Text className="text-icon-primary">
                <Ionicons name="arrow-back" size={24} color="currentColor" />
              </Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-text-primary">Meus Endereços</Text>
          </View>
          <TouchableOpacity onPress={handleAddAddress}>
            <Text className="text-icon-primary">
              <Ionicons name="add" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
        </View>

        {/* Info rápida */}
        <View className="mt-4 bg-info-50 rounded-xl p-4">
          <View className="flex-row items-center">
            <Text className="text-info-600">
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="currentColor"
              />
            </Text>
            <Text className="text-info-800 text-sm font-medium ml-2">Dica</Text>
          </View>
          <Text className="text-info-700 text-sm mt-2">
            Gerencie seus endereços de entrega para facilitar suas compras futuras.
          </Text>
        </View>
      </View>

      {/* Estatísticas rápidas */}
      <View className="px-5 py-6">
        <View className="bg-cardBg-primary rounded-xl p-6 shadow-sm border border-neutral-100 w-full max-w-[300px] self-center">
          <Text className="text-center text-text-primary font-bold text-lg mb-4">Resumo de Endereços</Text>
          <View className="flex-row justify-around">
            <View className="items-center">
              <Text className="text-xl font-bold text-brand-500">{addresses.length}</Text>
              <Text className="text-text-muted text-sm">Total</Text>
            </View>
            <View className="items-center">
              <Text className="text-xl font-bold text-success-600">
                {addresses.filter((addr) => addr.isDefault).length}
              </Text>
              <Text className="text-text-muted text-sm">Padrão</Text>
            </View>
            <View className="items-center">
              <Text className="text-xl font-bold text-info-600">
                {new Set(addresses.map((addr) => addr.city)).size}
              </Text>
              <Text className="text-text-muted text-sm">Cidades</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Lista simples de endereços */}
      <View className="flex-1 px-5">
        <FlatList
          data={addresses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <AddressCard address={item} />}
          ListEmptyComponent={
            <View className="items-center justify-center mt-20">
              <Text className="text-icon-secondary">
                <Ionicons name="location-outline" size={32} color="currentColor" />
              </Text>
              <Text className="text-text-muted mt-4">Nenhum endereço cadastrado</Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      </View>

      {/* Botão flutuante para adicionar */}
      <TouchableOpacity
        onPress={handleAddAddress}
        className="absolute bottom-8 right-5 w-14 h-14 bg-cta rounded-full items-center justify-center shadow-lg"
        style={{ elevation: 5 }}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>
    </View>
  );
}
