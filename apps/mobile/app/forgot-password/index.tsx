import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const router = useRouter();

  const handleNext = () => {
    // Aqui você pode adicionar lógica para enviar o email
    router.push("/forgot-password/code");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text style={{ fontWeight: "bold", fontSize: 20, marginBottom: 16 }}>
          Forgot password?
        </Text>
        <Text style={{ color: "#555", marginBottom: 32 }}>
          Enter email associated with your account and we'll send an email with
          instructions to reset your password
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
            placeholder="enter your email here"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
        <TouchableOpacity
          style={{
            backgroundColor: "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleNext}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Next
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
