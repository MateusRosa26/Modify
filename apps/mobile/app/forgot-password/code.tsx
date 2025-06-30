import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";

export default function VerificationCodeScreen() {
  const [code, setCode] = useState(["", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const inputs = useRef<(TextInput | null)[]>([]);
  const router = useRouter();

  React.useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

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

  const handleNext = () => {
    // Aqui você pode validar o código
    router.push("/forgot-password/new-password");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text style={{ fontWeight: "bold", fontSize: 20, marginBottom: 16 }}>
          Verification code
        </Text>
        <Text style={{ color: "#555", marginBottom: 32 }}>
          Please enter the verification code we sent to your email address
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
        <Text style={{ color: "#bbb", marginBottom: 32 }}>
          Resend in 0:{timer.toString().padStart(2, "0")}
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleNext}
          disabled={code.some((d) => !d)}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Next
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
