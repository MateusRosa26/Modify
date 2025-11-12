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
import { EmailService } from "../../utils/email";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<any>(null);
  const router = useRouter();
  const { t } = useTranslation();
  const [success, setSuccess] = useState(false);

  const handleNext = async () => {
    setError(null);
    setIsLoading(true);

    try {
      // Usar a RPC personalizada para solicitar reset de senha
      const { data, error: resetError } = await supabase.rpc(
        "request_password_reset",
        {
          email_param: email.trim(),
        }
      );

      if (resetError) {
        throw resetError;
      }

      // Verificar se a função retornou sucesso
      if (data && data.success) {
        // Se a RPC retornou dados com código, enviar email
        if (data.data && data.data.code) {
          try {
            const emailService = EmailService.getInstance();
            const emailSent = await emailService.sendPasswordResetEmail(
              email.trim(),
              data.data.code
            );

            if (emailSent) {
              console.log("✅ Email enviado com sucesso");
            } else {
              console.log("⚠️ Erro ao enviar email, mas código foi gerado");
            }
          } catch (emailErr) {
            console.log("⚠️ Erro ao enviar email:", emailErr);
            // Continuar mesmo se o email falhar, o código foi gerado
          }
        }

        setSuccess(true);
        router.push({ pathname: "/forgot-password/code", params: { email } });
      } else {
        // Se não retornou sucesso, mostrar erro
        const errorMessage = data?.error || "Erro ao solicitar reset de senha";
        setError(new Error(errorMessage));
      }
    } catch (err) {
      console.error("Erro no reset de senha:", err);
      setError(err);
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
          {t("forgotPassword.title")}
        </Text>
        <Text className="text-text-muted mb-8">
          {t("forgotPassword.instruction")}
        </Text>
        <View className="flex-row items-center border border-neutral-200 rounded-lg px-3 mb-6">
          <Text className="text-icon-neutral mr-2">✉️</Text>
          <TextInput
            className="flex-1 h-12"
            placeholder={t("forgotPassword.emailPlaceholder")}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        {error && <Text className="text-error-500 mb-4">{error.message}</Text>}
        <TouchableOpacity
          className={`rounded-3xl py-3.5 items-center ${
            isLoading ? "bg-neutral-400" : "bg-cta"
          }`}
          onPress={handleNext}
          disabled={!email || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-base">
              {t("forgotPassword.next")}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-4 items-center"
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
