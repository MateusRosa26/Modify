import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Image, Text, TouchableOpacity, View } from "react-native";
import React from "react";

export default function SignUpType() {
  const router = useRouter();
  const { t } = useTranslation();

  const handleTypeSelection = (userType: "CLIENT" | "SELLER") => {
    // Navegar para a tela de registro com o tipo selecionado
    if (userType === "SELLER") {
      router.push("/seller-signup");
    } else {
      router.push({
        pathname: "/signup",
        params: { userType },
      });
    }
  };

  return (
    <View className="flex-1 justify-center items-center px-6 py-8 bg-white">
      <View className="w-full items-center mb-8">
        <Image
          source={require("../assets/images/logo-modify-green.png")}
          className="w-32 h-16 mb-4"
          resizeMode="contain"
          accessibilityLabel="Logo Modify"
        />
      </View>

      <Text className="text-2xl font-bold mb-3 text-center text-gray-800">
        Que tipo de conta você quer criar?
      </Text>

      <Text className="text-base text-gray-600 mb-8 text-center px-4">
        Escolha o tipo de conta que melhor se adequa às suas necessidades
      </Text>

      {/* Opção Usuário */}
      <TouchableOpacity
        className="w-full max-w-sm bg-white border-2 border-gray-200 rounded-2xl p-6 mb-6 items-center shadow-sm"
        onPress={() => handleTypeSelection("CLIENT")}
        activeOpacity={0.7}
      >
        <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
          <Text className="text-3xl">👤</Text>
        </View>
        <Text className="text-xl font-bold text-gray-800 mb-2">
          Usuário
        </Text>
        <Text className="text-sm text-gray-600 text-center leading-5">
          Comprar produtos de designers e vendedores
        </Text>
      </TouchableOpacity>

      {/* Opção Vendedor */}
      <TouchableOpacity
        className="w-full max-w-sm bg-white border-2 border-gray-200 rounded-2xl p-6 mb-6 items-center shadow-sm"
        onPress={() => handleTypeSelection("SELLER")}
        activeOpacity={0.7}
      >
        <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
          <Text className="text-3xl">🏪</Text>
        </View>
        <Text className="text-xl font-bold text-gray-800 mb-2">
          Vendedor
        </Text>
        <Text className="text-sm text-gray-600 text-center leading-5">
          Vender seus próprios produtos na plataforma
        </Text>
      </TouchableOpacity>

      {/* Link para login */}
      <View className="flex-row items-center justify-center mt-6">
        <Text className="text-sm text-gray-600">Já tem uma conta?</Text>
        <TouchableOpacity onPress={() => router.push("/login")}>
          <Text className="font-bold ml-2 text-sm text-primary">
            Fazer login
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
