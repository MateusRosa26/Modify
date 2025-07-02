import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

export default function PasswordChangedSuccessScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const handleGoHome = () => {
    router.push("/login");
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
          {t("forgotPassword.successTitle")}
        </Text>
        <Text style={{ color: "#555", marginBottom: 32, textAlign: "center" }}>
          {t("forgotPassword.successSubtitle")}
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
            {t("forgotPassword.browseHome")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
