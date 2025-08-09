import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { Address } from "../../../../mock/types/user";
import { useAddress } from "../../../../mock/hooks/useAddresses";

export default function EditAddressPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: address } = useAddress(id);
  const [form, setForm] = useState<Partial<Address>>({});

  useEffect(() => {
    if (address) {
      setForm(address);
    }
  }, [address]);

  const handleChange = (key: keyof Address, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (!form.label || !form.recipientName || !form.street || !form.city) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha pelo menos Label, Nome, Rua e Cidade."
      );
      return;
    }
    const current = queryClient.getQueryData<Address[]>(["addresses"]) || [];
    const updated = current.map((addr) =>
      addr.id === id ? { ...(addr as Address), ...form } : addr
    );
    queryClient.setQueryData(["addresses"], updated);
    router.back();
  };

  if (!address) {
    return null;
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 20 }}
    >
      <View className="flex-row items-center mb-6">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#7A8450" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-black">Editar Endereço</Text>
      </View>

      {[
        { key: "label", placeholder: "Etiqueta (Casa, Trabalho...)" },
        { key: "recipientName", placeholder: "Nome do Destinatário" },
        { key: "street", placeholder: "Rua, número, complemento" },
        { key: "city", placeholder: "Cidade" },
        { key: "state", placeholder: "Estado" },
        { key: "zipCode", placeholder: "CEP" },
        { key: "country", placeholder: "País" },
        { key: "phone", placeholder: "Telefone" },
        { key: "instructions", placeholder: "Instruções (opcional)" },
      ].map((field) => (
        <TextInput
          key={field.key}
          className="w-full bg-white mb-4 border-b px-3 py-3 rounded-lg"
          placeholder={field.placeholder}
          value={(form as any)[field.key] as string}
          onChangeText={(val) => handleChange(field.key as keyof Address, val)}
        />
      ))}

      <TouchableOpacity
        onPress={handleSave}
        className="bg-primary py-4 rounded-full items-center mt-2"
      >
        <Text className="text-white font-bold text-base">
          Salvar Alterações
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
