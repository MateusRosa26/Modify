import React, { useRef, useState } from "react";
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

export default function VerificationCodeScreen() {
  const [code, setCode] = useState(["", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const inputs = useRef<(TextInput | null)[]>([]);
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  const { verifyResetCode, isVerifyResetCodeLoading, verifyResetCodeError } =
    useAuth();
  const { t } = useTranslation();

  React.useEffect(() => {
    const interval = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(interval);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (text: string, idx: number) => {
    if (/^\d?$/.test(text)) {
      const newCode = [...code];
      newCode[idx] = text;
      setCode(newCode);
      if (text && idx < 3) {
        inputs.current[idx + 1]?.focus();
      }
      if (!text && idx > 0) {
        inputs.current[idx - 1]?.focus();
      }
    }
  };

  const handleNext = async () => {
    try {
      await verifyResetCode({ email, code: code.join("") });
      router.push({
        pathname: "/forgot-password/new-password",
        params: { email, code: code.join("") },
      });
    } catch (err) {
      require("react-native-toast-message").show({
        type: "error",
        text1: t("forgotPassword.invalidCode"),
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
          {t("forgotPassword.codeTitle")}
        </Text>
        <Text style={{ color: "#555", marginBottom: 32 }}>
          {t("forgotPassword.codeInstruction")}
        </Text>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 24,
          }}
        >
          {code.map((digit, idx) => (
            <TextInput
              key={idx}
              ref={(el) => {
                inputs.current[idx] = el;
              }}
              style={{
                width: 56,
                height: 56,
                borderWidth: 1,
                borderColor: "#eee",
                borderRadius: 12,
                textAlign: "center",
                fontSize: 24,
                backgroundColor: "#fafafa",
              }}
              keyboardType="number-pad"
              maxLength={1}
              value={digit}
              onChangeText={(text) => handleChange(text, idx)}
              returnKeyType="next"
            />
          ))}
        </View>
        {verifyResetCodeError && (
          <Text style={{ color: "red", marginBottom: 16 }}>
            {verifyResetCodeError instanceof Error
              ? verifyResetCodeError.message
              : t("forgotPassword.invalidCode")}
          </Text>
        )}
        <Text style={{ color: "#bbb", marginBottom: 32 }}>
          {t("forgotPassword.resend", {
            seconds: timer.toString().padStart(2, "0"),
          }) || `Reenviar em ${timer}s`}
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: isVerifyResetCodeLoading ? "#888" : "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleNext}
          disabled={code.some((d) => !d) || isVerifyResetCodeLoading}
        >
          {isVerifyResetCodeLoading ? (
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
