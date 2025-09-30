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
import {
  validateStrongPassword,
  validatePasswordConfirmation,
  useValidation,
} from "../../utils/validation";

export default function NewPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const router = useRouter();
  const searchParams = useLocalSearchParams();
  const { t } = useTranslation();
  const { validateForm } = useValidation();

  // Funções para limpar erros quando o usuário digita
  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (formErrors.password) {
      setFormErrors((prev) => ({ ...prev, password: "" }));
    }
  };

  const handleConfirmChange = (value: string) => {
    setConfirm(value);
    if (formErrors.confirmPassword) {
      setFormErrors((prev) => ({ ...prev, confirmPassword: "" }));
    }
  };

  const handleConfirm = async () => {
    setError(null);
    setFormErrors({});

    // Validação usando o sistema centralizado
    const validationFields = {
      password: { value: password, validator: validateStrongPassword },
      confirmPassword: {
        value: confirm,
        validator: (value: string) =>
          validatePasswordConfirmation(password, value),
      },
    };

    const { isValid, errors } = validateForm(validationFields);

    if (!isValid) {
      setFormErrors(errors);
      return;
    }

    try {
      setIsLoading(true);
      console.log("🔄 Atualizando senha...");

      // Usar a RPC do Supabase para atualizar senha com token
      const token = searchParams.token as string;

      if (!token) {
        throw new Error("Token não encontrado");
      }

      const { data, error: updateError } = await supabase.rpc(
        "update_password_with_token",
        {
          p_token: token,
          p_new_password: password,
        }
      );

      if (updateError) {
        console.log("❌ Erro ao atualizar senha:", updateError);
        setError(
          updateError.message || "Erro ao atualizar senha. Tente novamente."
        );
        setIsLoading(false);
        return;
      }

      // A função retorna um objeto direto, não um array
      if (data && typeof data === "object") {
        if (!data.success) {
          throw new Error(data.error || "Erro ao atualizar senha");
        }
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
      // Se o erro tem uma mensagem específica, usar ela; senão usar mensagem genérica
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Erro inesperado. Tente novamente.";
      setError(errorMessage);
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
            className={`border rounded-lg px-3 h-12 mb-2 ${
              formErrors.password ? "border-error-500" : "border-neutral-200"
            }`}
            placeholder={
              t("forgotPassword.passwordPlaceholder") || "Nova senha"
            }
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={handlePasswordChange}
          />
          <TouchableOpacity
            className="absolute right-4 top-3"
            onPress={() => setShowPassword((v) => !v)}
          >
            <Text className="text-icon-neutral">
              {showPassword ? "🙈" : "👁️"}
            </Text>
          </TouchableOpacity>
          {formErrors.password && (
            <Text className="text-error-500 text-sm mt-1">
              {formErrors.password}
            </Text>
          )}
        </View>

        <View className="mb-8">
          <TextInput
            className={`border rounded-lg px-3 h-12 mb-2 ${
              formErrors.confirmPassword
                ? "border-error-500"
                : "border-neutral-200"
            }`}
            placeholder={
              t("forgotPassword.confirmPasswordPlaceholder") ||
              "Confirmar senha"
            }
            secureTextEntry={!showConfirm}
            value={confirm}
            onChangeText={handleConfirmChange}
          />
          <TouchableOpacity
            className="absolute right-4 top-3"
            onPress={() => setShowConfirm((v) => !v)}
          >
            <Text className="text-icon-neutral">
              {showConfirm ? "🙈" : "👁️"}
            </Text>
          </TouchableOpacity>
          {formErrors.confirmPassword && (
            <Text className="text-error-500 text-sm mt-1">
              {formErrors.confirmPassword}
            </Text>
          )}
        </View>
        {error && (
          <Text className="text-error-500 mb-4 text-center">{error}</Text>
        )}
        <TouchableOpacity
          className={`rounded-3xl py-3.5 items-center ${
            !password ||
            !confirm ||
            isLoading ||
            Object.keys(formErrors).length > 0
              ? "bg-neutral-400"
              : "bg-cta"
          }`}
          onPress={handleConfirm}
          disabled={
            !password ||
            !confirm ||
            isLoading ||
            Object.keys(formErrors).length > 0
          }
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
