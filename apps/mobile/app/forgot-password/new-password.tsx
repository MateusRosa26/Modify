import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../hooks/use-auth";
import { useTranslation } from "react-i18next";

export default function NewPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();
  const { email, code } = useLocalSearchParams<{
    email: string;
    code: string;
  }>();
  const { resetPassword, isResetPasswordLoading, resetPasswordError } =
    useAuth();
  const { t } = useTranslation();

  const handleConfirm = async () => {
    try {
      await resetPassword({ email, code, new_password: password });
      router.push("/forgot-password/success");
    } catch (err) {
      require("react-native-toast-message").show({
        type: "error",
        text1: t("forgotPassword.resetPasswordError"),
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text style={{ fontWeight: "bold", fontSize: 20, marginBottom: 16 }}>
          {t("forgotPassword.newPasswordTitle")}
        </Text>
        <Text style={{ color: "#555", marginBottom: 32 }}>
          {t("forgotPassword.newPasswordInstruction")}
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
            placeholder={t("forgotPassword.passwordPlaceholder")}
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
            placeholder={t("forgotPassword.confirmPasswordPlaceholder")}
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
        {resetPasswordError && (
          <Text style={{ color: "red", marginBottom: 16 }}>
            {resetPasswordError instanceof Error
              ? resetPasswordError.message
              : t("forgotPassword.resetPasswordError")}
          </Text>
        )}
        <TouchableOpacity
          style={{
            backgroundColor: isResetPasswordLoading ? "#888" : "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleConfirm}
          disabled={
            !password ||
            !confirm ||
            password !== confirm ||
            isResetPasswordLoading
          }
        >
          {isResetPasswordLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
              {t("forgotPassword.confirm")}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
