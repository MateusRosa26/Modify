import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { supabase } from "../../lib/supabase";

// Função para validar senha forte
const validatePassword = (password: string) => {
  if (password.length < 8) {
    return "Senha deve ter pelo menos 8 caracteres";
  }
  
  if (!/[A-Z]/.test(password)) {
    return "Senha deve conter pelo menos uma letra maiúscula";
  }
  
  if (!/[a-z]/.test(password)) {
    return "Senha deve conter pelo menos uma letra minúscula";
  }
  
  if (!/\d/.test(password)) {
    return "Senha deve conter pelo menos um número";
  }
  
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    return "Senha deve conter pelo menos um símbolo (!@#$%^&*...)";
  }
  
  return "";
};

export default function NewPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { t } = useTranslation();

  const handleConfirm = async () => {
    setError(null);

    // Validações
    if (!password || !confirm) {
      setError("Por favor, preencha todos os campos");
      return;
    }

    if (password !== confirm) {
      setError("As senhas não coincidem");
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    try {
      setIsLoading(true);
      console.log("🔄 Atualizando senha...");

      // Atualizar a senha do usuário autenticado
      const { error: updateError } = await supabase.auth.updateUser({
        password: password,
      });

      if (updateError) {
        console.log("❌ Erro ao atualizar senha:", updateError);
        setError("Erro ao atualizar senha. Tente novamente.");
        setIsLoading(false);
        return;
      }

      console.log("✅ Senha atualizada com sucesso");

      // Mostrar sucesso e redirecionar
      Alert.alert("Sucesso!", "Sua senha foi atualizada com sucesso.", [
        {
          text: "OK",
          onPress: () => router.push("/login"),
        },
      ]);
    } catch (err) {
      console.log("❌ Erro inesperado:", err);
      setError("Erro inesperado. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background-surface"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View className="flex-1 p-6 justify-center">
        <Text className="font-bold text-xl mb-4 text-text-primary">
          {t("forgotPassword.newPasswordTitle") || "Nova Senha"}
        </Text>
        <Text className="text-text-muted mb-8">
          {t("forgotPassword.newPasswordInstruction") ||
            "Digite sua nova senha"}
        </Text>
        <View className="mb-5">
          <TextInput
            className="border border-neutral-200 rounded-lg px-3 h-12 mb-2"
            placeholder={
              t("forgotPassword.passwordPlaceholder") || "Nova senha"
            }
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            className="absolute right-4 top-3"
            onPress={() => setShowPassword((v) => !v)}
          >
            <Text className="text-icon-neutral">{showPassword ? "🙈" : "👁️"}</Text>
          </TouchableOpacity>
        </View>
                <View className="mb-8">
          <TextInput
            className="border border-neutral-200 rounded-lg px-3 h-12 mb-2"
            placeholder={
              t("forgotPassword.confirmPasswordPlaceholder") ||
                "Confirmar senha"
            }
            secureTextEntry={!showConfirm}
            value={confirm}
            onChangeText={setConfirm}
          />
          <TouchableOpacity
            className="absolute right-4 top-3"
            onPress={() => setShowConfirm((v) => !v)}
          >
            <Text className="text-icon-neutral">{showConfirm ? "🙈" : "👁️"}</Text>
          </TouchableOpacity>
        </View>
        {error && (
          <Text className="text-error-500 mb-4 text-center">
            {error}
          </Text>
        )}
        <TouchableOpacity
          className={`rounded-3xl py-3.5 items-center ${
            isLoading ? 'bg-neutral-400' : 'bg-cta'
          }`}
          onPress={handleConfirm}
          disabled={!password || !confirm || password !== confirm || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-base">
              {t("forgotPassword.confirm") || "Confirmar"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
