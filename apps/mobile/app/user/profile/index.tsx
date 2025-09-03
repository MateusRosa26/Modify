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
import { useProfile } from "../../../hooks/use-profile";
import { SafeLayout } from "../../../components/SafeLayout";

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
  const { profile, isLoading, updateProfile, isUpdating, updateError } =
    useProfile();

  const [form, setForm] = useState<ProfileForm | null>(null);

  useEffect(() => {
    console.log("📱 Profile data changed:", profile);
    if (profile) {
      const formData = {
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        username: profile.username || "",
        email: profile.email,
        phone: profile.phone || "",
        birth_date: profile.birth_date || "",
        preferred_language: profile.preferred_language || "pt-br",
        marketing_emails: !!profile.marketing_emails,
      } as ProfileForm;

      console.log("📝 Setting form data:", formData);
      setForm(formData);
    }
  }, [profile]);

  const handleChange = (key: keyof ProfileForm, value: any) =>
    setForm((prev) => ({ ...(prev as ProfileForm), [key]: value }));

  const handleSave = async () => {
    if (!form) return;

    try {
      await updateProfile({
        first_name: form.first_name,
        last_name: form.last_name,
        username: form.username,
        phone: form.phone,
        birth_date: form.birth_date,
        preferred_language: form.preferred_language,
        marketing_emails: form.marketing_emails,
      });

      Alert.alert("Sucesso", "Dados atualizados.");
      router.back();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível atualizar seus dados.");
    }
  };

  if (isLoading || !form) {
    return (
      <SafeLayout className="flex-1 items-center justify-center bg-background">
        <Text className="text-icon-primary">
          <Ionicons name="person-circle-outline" size={48} color="currentColor" />
        </Text>
        <Text className="text-text-muted mt-2">Carregando...</Text>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="pt-4"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        >
          <View className="flex-row items-center mb-6">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <Text className="text-icon-primary">
                <Ionicons name="arrow-back" size={24} color="currentColor" />
              </Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-text-primary">
              Dados Pessoais
            </Text>
          </View>

          {/* PERSONAL INFO CARD */}
          <View className="bg-cardBg-primary rounded-3xl p-6 shadow-lg/5 border border-neutral-100 mb-6">
            <View className="flex-row items-center mb-4">
              <Text className="text-icon-primary mr-2">
                <Ionicons
                  name="person-outline"
                  size={20}
                  color="currentColor"
                />
              </Text>
              <Text className="text-base font-semibold text-text-primary">
                Informações Pessoais
              </Text>
            </View>

            {/* Nome completo */}
            <Text className="text-xs uppercase tracking-wide text-text-muted mb-1">
              Nome completo
            </Text>
            <TextInput
              className="px-0 py-3 mb-4 border-0 border-b border-neutral-200 focus:border-text-primary"
              value={`${form.first_name} ${form.last_name}`}
              onChangeText={(text) => {
                const parts = text.trim().split(" ");
                handleChange("first_name", parts[0]);
                handleChange("last_name", parts.slice(1).join(" "));
              }}
              placeholder="Seu nome"
            />

            {/* Username */}
            <Text className="text-xs uppercase tracking-wide text-text-muted mb-1">
              Usuário
            </Text>
            <TextInput
              className="px-0 py-3 mb-4 border-0 border-b border-neutral-200 focus:border-text-primary"
              value={form.username}
              onChangeText={(v) => handleChange("username", v)}
              placeholder="@usuario"
            />

            {/* Email */}
            <Text className="text-xs uppercase tracking-wide text-text-muted mb-1">
              E-mail
            </Text>
            <View className="px-0 py-3 mb-4 border-0 border-b border-neutral-100">
              <Text className="text-text-muted">{form.email}</Text>
            </View>

            {/* Telefone */}
            <Text className="text-xs uppercase tracking-wide text-text-muted mb-1">
              Telefone
            </Text>
            <TextInput
              keyboardType="phone-pad"
              className="px-0 py-3 mb-4 border-0 border-b border-neutral-200 focus:border-text-primary"
              value={form.phone}
              onChangeText={(v) =>
                handleChange("phone", v.replace(/[^0-9+\- ]/g, ""))
              }
              placeholder="+55 11 91234-5678"
            />

            {/* Data nascimento */}
            <Text className="text-xs uppercase tracking-wide text-text-muted mb-1">
              Data de nascimento
            </Text>
            <TextInput
              className="px-0 py-3 mb-4 border-0 border-b border-neutral-200 focus:border-text-primary"
              value={form.birth_date}
              placeholder="YYYY-MM-DD"
              onChangeText={(v) => handleChange("birth_date", v)}
            />
          </View>

          {/* PREFERÊNCIAS */}
          <View className="bg-cardBg-primary rounded-3xl p-6 shadow-lg/5 border border-neutral-100 mb-6">
            <View className="flex-row items-center mb-4">
              <Text className="text-icon-primary mr-2">
                <Ionicons
                  name="settings-outline"
                  size={20}
                  color="currentColor"
                />
              </Text>
              <Text className="text-base font-semibold text-text-primary">
                Preferências
              </Text>
            </View>

            {/* Idioma */}
            <Text className="text-xs uppercase tracking-wide text-text-muted mb-1">
              Idioma
            </Text>
            <TextInput
              className="px-0 py-3 mb-4 border-0 border-b border-neutral-200 focus:border-text-primary"
              value={form.preferred_language}
              onChangeText={(v) => handleChange("preferred_language", v)}
              placeholder="pt-br"
            />

            {/* Marketing */}
            <TouchableOpacity
              onPress={() =>
                handleChange("marketing_emails", !form.marketing_emails)
              }
              className="flex-row items-center"
            >
              <Text className="text-icon-primary mr-2">
                <Ionicons
                  name={form.marketing_emails ? "checkbox" : "square-outline"}
                  size={24}
                  color="currentColor"
                />
              </Text>
              <Text className="text-sm text-text-primary">
                Receber e-mails promocionais
              </Text>
            </TouchableOpacity>
          </View>

          {/* SAVE BUTTON */}
          <TouchableOpacity
            onPress={handleSave}
            disabled={isUpdating}
            className={`py-4 rounded-full items-center mx-auto w-full max-w-[340px] mb-10 ${isUpdating ? "bg-cta/60" : "bg-cta"}`}
          >
            <Text className="text-white font-bold">
              {isUpdating ? "Salvando..." : "Salvar Alterações"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeLayout>
  );
}
