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

export default function NewPasswordScreen() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const handleConfirm = () => {
    // Aqui você pode validar e salvar a nova senha
    router.push("/forgot-password/success");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text style={{ fontWeight: "bold", fontSize: 20, marginBottom: 16 }}>
          Create new password
        </Text>
        <Text style={{ color: "#555", marginBottom: 32 }}>
          Your new password must be different from previously used password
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
            placeholder="Password"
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
            placeholder="Confirm Password"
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
        <TouchableOpacity
          style={{
            backgroundColor: "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
          }}
          onPress={handleConfirm}
          disabled={!password || !confirm || password !== confirm}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Confirm
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
