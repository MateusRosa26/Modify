import React from "react";
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAddresses } from "../../../hooks/use-addresses-supabase";
import { AddressCard } from "../../../components/AddressCard";
import { SafeLayout } from "../../../components/SafeLayout";

export default function AddressList() {
  const router = useRouter();
  const { addresses, isLoading, error, deleteAddress, setDefaultAddress, isDeleting } = useAddresses();

  const handleAddAddress = () => {
    router.push("/user/addresses/add");
  };

  const handleDeleteAddress = (addressId: string) => {
    deleteAddress(addressId);
  };

  const handleSetDefault = (addressId: string) => {
    setDefaultAddress(addressId);
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#FFA368" />
          <Text className="text-text-secondary mt-4">Carregando endereços...</Text>
        </View>
      </SafeLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-error-600 text-center mb-4">Erro ao carregar endereços</Text>
          <Text className="text-text-secondary text-center">
            {error instanceof Error ? error.message : 'Erro desconhecido'}
          </Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout>
      <View className="flex-1 bg-background">
        {/* Header */}
        <View className="bg-background-surface px-5 py-6 border-b border-neutral-100">
          <View className="flex-row items-center justify-center relative">
            <TouchableOpacity onPress={() => router.back()} className="absolute left-0">
              <Text className="text-icon-primary">
                <Ionicons name="arrow-back" size={24} color="currentColor" />
              </Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-text-primary">Meus Endereços</Text>
          </View>
        </View>

        {/* Lista de endereços */}
        <View className="flex-1 px-5">
          <FlatList
            data={addresses}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <AddressCard 
                address={item} 
                onDelete={() => handleDeleteAddress(item.id)}
                onSetDefault={handleSetDefault}
              />
            )}
            ListEmptyComponent={
              <View className="items-center justify-center mt-20">
                <Text className="text-icon-secondary">
                  <Ionicons name="location-outline" size={32} color="currentColor" />
                </Text>
                <Text className="text-text-muted mt-4">Nenhum endereço cadastrado</Text>
                <TouchableOpacity 
                  onPress={handleAddAddress}
                  className="mt-6 bg-brand-400 px-6 py-3 rounded-lg"
                >
                  <Text className="text-white font-medium">Adicionar Primeiro Endereço</Text>
                </TouchableOpacity>
              </View>
            }
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
          />
        </View>

        {/* Botão flutuante para adicionar */}
        <TouchableOpacity
          onPress={handleAddAddress}
          className="absolute bottom-8 right-5 w-14 h-14 bg-brand-400 rounded-full items-center justify-center shadow-lg"
          style={{ elevation: 5 }}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      </View>
    </SafeLayout>
  );
}