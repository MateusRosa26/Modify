import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function PasswordChangedSuccessScreen() {
  const router = useRouter();

  const handleGoHome = () => {
    router.push("/home");
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
      }}
    >
      <View
        style={{
          backgroundColor: "#fafafa",
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          padding: 32,
          alignItems: "center",
          width: "100%",
          position: "absolute",
          bottom: 0,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: "#fff",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 24,
            borderWidth: 1,
            borderColor: "#eee",
          }}
        >
          <Text style={{ fontSize: 32 }}>🎉</Text>
        </View>
        <Text
          style={{
            fontWeight: "bold",
            fontSize: 18,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          Your password has been changed
        </Text>
        <Text style={{ color: "#555", marginBottom: 32, textAlign: "center" }}>
          Welcome back! Discover now!
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: "#111",
            borderRadius: 24,
            paddingVertical: 14,
            alignItems: "center",
            width: "100%",
          }}
          onPress={handleGoHome}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Browse home
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
