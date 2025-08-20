import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { Address } from "../../../mock/types/user";

export default function AddAddressPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [form, setForm] = useState<Partial<Address>>({
    label: "",
    recipientName: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "Brasil",
    phone: "",
    instructions: "",
  });

  const handleChange = (key: keyof Address, value: string) => {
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

    const newAddress: Address = {
      id: `addr_${Date.now()}`,
      userId: "user_001",
      label: form.label!,
      recipientName: form.recipientName!,
      street: form.street!,
      city: form.city!,
      state: form.state || "",
      zipCode: form.zipCode || "",
      country: form.country || "Brasil",
      phone: form.phone,
      isDefault: false,
      instructions: form.instructions,
    };

    const current = queryClient.getQueryData<Address[]>(["addresses"]) || [];
    queryClient.setQueryData(["addresses"], [...current, newAddress]);
    router.back();
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ padding: 20 }}
    >
      <View className="flex-row items-center mb-6">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="arrow-back" size={24} color="#7A8450" />
        </TouchableOpacity>
        <Text className="text-2xl font-bold text-black">Novo Endereço</Text>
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
        <Text className="text-white font-bold text-base">Salvar Endereço</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
