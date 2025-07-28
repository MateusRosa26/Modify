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
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: "modify://forgot-password/code",
      });

      if (error) {
        setError(error);
        setIsLoading(false);
        return;
      }

      setSuccess(true);
      router.push({ pathname: "/forgot-password/code", params: { email } });
    } catch (err) {
      setError(err);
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
        {error && (
          <Text style={{ color: "red", marginBottom: 16 }}>
            {error.message}
          </Text>
        )}
        <TouchableOpacity
          style={{
            backgroundColor: isLoading ? "#888" : "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleNext}
          disabled={!email || isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
              {t("forgotPassword.next")}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            marginTop: 16,
            alignItems: "center",
          }}
          onPress={() => router.push("/login")}
        >
          <Text style={{ color: "#666" }}>
            {t("forgotPassword.backToLogin")}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
