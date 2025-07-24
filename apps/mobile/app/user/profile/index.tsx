import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { useUser } from "../../../mock/hooks/useUser";

// Types matching backend model (simplified)
interface ProfileForm {
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone: string;
  birth_date: string; // yyyy-mm-dd
  preferred_language: string;
  marketing_emails: boolean;
}

export default function EditProfile() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user } = useUser();

  const [form, setForm] = useState<ProfileForm | null>(null);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.name.split(" ")[0] || "",
        last_name: user.name.split(" ").slice(1).join(" ") || "",
        username: user.username || "",
        email: user.email,
        phone: user.phone || "",
        birth_date: user.birth_date || "",
        preferred_language: user.preferred_language || "pt-br",
        marketing_emails: !!user.marketing_emails,
      } as ProfileForm);
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: async (data: ProfileForm) => {
      // Aqui faríamos: await apiClient.request("/users/profile", { method: "PUT", body: JSON.stringify(data) })
      // Como ainda estamos em mock, apenas resolvemos a Promise e atualizamos o cache.
      return new Promise((resolve) => setTimeout(() => resolve(data), 500));
    },
    onSuccess: (data) => {
      // Atualiza cache mock
      queryClient.setQueryData(["user"], (prev: any) => ({ ...prev, ...data }));
      Alert.alert("Sucesso", "Dados atualizados.");
      router.back();
    },
    onError: () => Alert.alert("Erro", "Não foi possível atualizar seus dados."),
  });

  if (!form) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Ionicons name="person-circle-outline" size={48} color="#7A8450" />
        <Text className="text-gray-500 mt-2">Carregando...</Text>
      </View>
    );
  }

  const handleChange = (key: keyof ProfileForm, value: any) =>
    setForm((prev) => ({ ...(prev as ProfileForm), [key]: value }));

  const handleSave = () => {
    updateMutation.mutate(form);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView className="pt-4" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <View className="flex-row items-center mb-6">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Ionicons name="arrow-back" size={24} color="#7A8450" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-primary">Dados Pessoais</Text>
        </View>

        {/* PERSONAL INFO CARD */}
        <View className="bg-white rounded-3xl p-6 shadow-lg/5 border border-gray-100 mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="person-outline" size={20} color="#7A8450" className="mr-2" />
            <Text className="text-base font-semibold text-primary">Informações Pessoais</Text>
          </View>

          {/* Nome completo */}
          <Text className="text-xs uppercase tracking-wide text-gray-500 mb-1">Nome completo</Text>
          <TextInput
            className="px-0 py-3 mb-4 border-0 border-b border-gray-200 focus:border-primary"
            value={`${form.first_name} ${form.last_name}`}
            onChangeText={(text) => {
              const parts = text.trim().split(" ");
              handleChange("first_name", parts[0]);
              handleChange("last_name", parts.slice(1).join(" "));
            }}
            placeholder="Seu nome"
          />

          {/* Username */}
          <Text className="text-xs uppercase tracking-wide text-gray-500 mb-1">Usuário</Text>
          <TextInput
            className="px-0 py-3 mb-4 border-0 border-b border-gray-200 focus:border-primary"
            value={form.username}
            onChangeText={(v) => handleChange("username", v)}
            placeholder="@usuario"
          />

          {/* Email */}
          <Text className="text-xs uppercase tracking-wide text-gray-500 mb-1">E-mail</Text>
          <View className="px-0 py-3 mb-4 border-0 border-b border-gray-100">
            <Text className="text-gray-500">{form.email}</Text>
          </View>

          {/* Telefone */}
          <Text className="text-xs uppercase tracking-wide text-gray-500 mb-1">Telefone</Text>
          <TextInput
            keyboardType="phone-pad"
            className="px-0 py-3 mb-4 border-0 border-b border-gray-200 focus:border-primary"
            value={form.phone}
            onChangeText={(v) => handleChange("phone", v.replace(/[^0-9+\- ]/g, ""))}
            placeholder="+55 11 91234-5678"
          />

          {/* Data nascimento */}
          <Text className="text-xs uppercase tracking-wide text-gray-500 mb-1">Data de nascimento</Text>
          <TextInput
            className="px-0 py-3 mb-4 border-0 border-b border-gray-200 focus:border-primary"
            value={form.birth_date}
            placeholder="YYYY-MM-DD"
            onChangeText={(v) => handleChange("birth_date", v)}
          />
        </View>

        {/* PREFERÊNCIAS */}
        <View className="bg-white rounded-3xl p-6 shadow-lg/5 border border-gray-100 mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="settings-outline" size={20} color="#7A8450" className="mr-2" />
            <Text className="text-base font-semibold text-primary">Preferências</Text>
          </View>

          {/* Idioma */}
          <Text className="text-xs uppercase tracking-wide text-gray-500 mb-1">Idioma</Text>
          <TextInput
            className="px-0 py-3 mb-4 border-0 border-b border-gray-200 focus:border-primary"
            value={form.preferred_language}
            onChangeText={(v) => handleChange("preferred_language", v)}
            placeholder="pt-br"
          />

          {/* Marketing */}
          <TouchableOpacity
            onPress={() => handleChange("marketing_emails", !form.marketing_emails)}
            className="flex-row items-center"
          >
            <Ionicons
              name={form.marketing_emails ? "checkbox" : "square-outline"}
              size={24}
              color="#7A8450"
              className="mr-2"
            />
            <Text className="text-sm text-gray-700">Receber e-mails promocionais</Text>
          </TouchableOpacity>
        </View>

        {/* SAVE BUTTON */}
        <TouchableOpacity
          onPress={handleSave}
          disabled={updateMutation.isPending}
          className={`py-4 rounded-full items-center mx-auto w-full max-w-[340px] mb-10 ${updateMutation.isPending ? "bg-primary/60" : "bg-primary"}`}
        >
          <Text className="text-white font-bold">
            {updateMutation.isPending ? "Salvando..." : "Salvar Alterações"}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
} 