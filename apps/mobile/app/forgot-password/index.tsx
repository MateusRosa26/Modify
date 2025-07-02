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
import { useRouter } from "expo-router";
import { useAuth } from "../../hooks/use-auth";
import { useTranslation } from "react-i18next";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const router = useRouter();
  const { forgotPassword, isForgotPasswordLoading, forgotPasswordError } =
    useAuth();
  const { t } = useTranslation();
  const [success, setSuccess] = useState(false);

  const handleNext = async () => {
    try {
      await forgotPassword(email);
      setSuccess(true);
      router.push({ pathname: "/forgot-password/code", params: { email } });
    } catch (err) {
      require("react-native-toast-message").show({
        type: "error",
        text1: t("forgotPassword.sendCodeError"),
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
          {t("forgotPassword.title")}
        </Text>
        <Text style={{ color: "#555", marginBottom: 32 }}>
          {t("forgotPassword.instruction")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#eee",
            borderRadius: 8,
            paddingHorizontal: 12,
            marginBottom: 24,
          }}
        >
          <Text style={{ color: "#bbb", marginRight: 8 }}>✉️</Text>
          <TextInput
            style={{ flex: 1, height: 48 }}
            placeholder={t("forgotPassword.emailPlaceholder")}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        {forgotPasswordError && (
          <Text style={{ color: "red", marginBottom: 16 }}>
            {forgotPasswordError instanceof Error
              ? forgotPasswordError.message
              : t("forgotPassword.sendCodeError")}
          </Text>
        )}
        <TouchableOpacity
          style={{
            backgroundColor: isForgotPasswordLoading ? "#888" : "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleNext}
          disabled={!email || isForgotPasswordLoading}
        >
          {isForgotPasswordLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
              {t("forgotPassword.next")}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
