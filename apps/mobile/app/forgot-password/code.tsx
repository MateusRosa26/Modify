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
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { supabase } from "../../lib/supabase";

export default function VerificationCodeScreen() {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { t } = useTranslation();

  const handleVerifyCode = async () => {
    if (!code.trim()) {
      setError("Por favor, digite o código");
      return;
    }

    if (!email) {
      setError("Email não encontrado");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: verifyError } = await supabase.rpc(
        "verify_password_reset_code",
        {
          p_email: email,
          p_code: code.trim(),
        }
      );

      if (verifyError) {
        console.error("Erro na verificação:", verifyError);
        setError(verifyError.message || "Erro ao verificar código");
        return;
      }

      // A função retorna um objeto direto, não um array
      if (data && typeof data === "object") {
        if (data.success) {
          // Redirecionar para nova senha com o token
          router.push({
            pathname: "/forgot-password/new-password",
            params: { token: data.reset_token },
          });
        } else {
          setError(data.error || "Código inválido");
        }
      } else {
        setError("Código inválido");
      }
    } catch (err) {
      console.error("Erro na verificação:", err);
      setError("Erro ao verificar código");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!email) {
      setError("Email não encontrado");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: resetError } = await supabase.rpc(
        "request_password_reset",
        {
          email_param: email,
        }
      );

      if (resetError) {
        console.error("Erro ao reenviar:", resetError);
        setError(resetError.message || "Erro ao reenviar código");
        return;
      }

      Alert.alert(
        "Código reenviado",
        "Um novo código foi enviado para seu email."
      );
    } catch (err) {
      console.error("Erro ao reenviar:", err);
      setError("Erro ao reenviar código");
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
          Digite o código
        </Text>

        <Text className="text-text-muted mb-8">
          Digite o código de 6 dígitos que enviamos para:
        </Text>

        <Text className="text-base font-semibold text-brand-500 mb-8">
          {email}
        </Text>

        <View className="flex-row items-center border border-neutral-200 rounded-lg px-3 mb-6">
          <TextInput
            className="flex-1 h-12 text-center text-lg font-mono"
            placeholder="000000"
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            maxLength={6}
            autoFocus
          />
        </View>

        {error && (
          <Text className="text-error-500 mb-4 text-center">{error}</Text>
        )}

        <TouchableOpacity
          className={`rounded-3xl py-3.5 items-center mb-4 ${
            isLoading || !code.trim() ? "bg-neutral-400" : "bg-cta"
          }`}
          onPress={handleVerifyCode}
          disabled={!code.trim() || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-base">
              Verificar Código
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="items-center mb-4"
          onPress={handleResendCode}
          disabled={isLoading}
        >
          <Text className="text-brand-500 font-semibold text-base">
            Reenviar código
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="items-center"
          onPress={() => router.push("/login")}
        >
          <Text className="text-text-muted font-medium">
            <Text className="text-brand-500">←</Text> Voltar para o{" "}
            <Text className="text-brand-500">Login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
