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

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres");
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
      style={{ flex: 1, backgroundColor: "#fff" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text style={{ fontWeight: "bold", fontSize: 20, marginBottom: 16 }}>
          {t("forgotPassword.newPasswordTitle") || "Nova Senha"}
        </Text>
        <Text style={{ color: "#555", marginBottom: 32 }}>
          {t("forgotPassword.newPasswordInstruction") ||
            "Digite sua nova senha"}
        </Text>
        <View style={{ marginBottom: 20 }}>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: "#eee",
              borderRadius: 8,
              paddingHorizontal: 12,
              height: 48,
              marginBottom: 8,
            }}
            placeholder={
              t("forgotPassword.passwordPlaceholder") || "Nova senha"
            }
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            style={{ position: "absolute", right: 16, top: 12 }}
            onPress={() => setShowPassword((v) => !v)}
          >
            <Text style={{ color: "#bbb" }}>{showPassword ? "🙈" : "👁️"}</Text>
          </TouchableOpacity>
        </View>
        <View style={{ marginBottom: 32 }}>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: "#eee",
              borderRadius: 8,
              paddingHorizontal: 12,
              height: 48,
              marginBottom: 8,
            }}
            placeholder={
              t("forgotPassword.confirmPasswordPlaceholder") ||
              "Confirmar senha"
            }
            secureTextEntry={!showConfirm}
            value={confirm}
            onChangeText={setConfirm}
          />
          <TouchableOpacity
            style={{ position: "absolute", right: 16, top: 12 }}
            onPress={() => setShowConfirm((v) => !v)}
          >
            <Text style={{ color: "#bbb" }}>{showConfirm ? "🙈" : "👁️"}</Text>
          </TouchableOpacity>
        </View>
        {error && (
          <Text style={{ color: "red", marginBottom: 16, textAlign: "center" }}>
            {error}
          </Text>
        )}
        <TouchableOpacity
          style={{
            backgroundColor: isLoading ? "#888" : "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleConfirm}
          disabled={!password || !confirm || password !== confirm || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
              {t("forgotPassword.confirm") || "Confirmar"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
