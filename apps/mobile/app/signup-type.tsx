import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Image, Text, TouchableOpacity, View } from "react-native";
import React from "react";

export default function SignUpType() {
  const router = useRouter();
  const { t } = useTranslation();

  const handleTypeSelection = (userType: "CLIENT" | "SELLER") => {
    // Navegar para a tela de registro com o tipo selecionado
    router.push({
      pathname: "/signup",
      params: { userType },
    });
  };

  return (
    <View className="flex-1 justify-center items-center px-5 py-8 bg-white">
      <View className="w-full items-center mb-4">
        <Image
          source={require("../assets/images/logo-modify-green.png")}
          className="w-[160px] h-[80px]"
          resizeMode="contain"
          accessibilityLabel="Logo Modify"
        />
      </View>

      <Text className="text-2xl font-bold mb-2 text-center text-black">
        Que tipo de conta você quer criar?
      </Text>

      <Text className="text-base text-gray-600 mb-6 text-center">
        Escolha o tipo de conta que melhor se adequa às suas necessidades
      </Text>

      {/* Opção Usuário */}
      <TouchableOpacity
        className="w-full max-w-[360px] bg-white border border-gray-200 rounded-2xl p-5 mb-4 items-center"
        onPress={() => handleTypeSelection("CLIENT")}
        activeOpacity={0.7}
      >
        <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-3">
          <Text className="text-3xl">👤</Text>
        </View>
        <Text className="text-lg font-bold text-gray-800 mb-1">Usuário</Text>
        <Text className="text-sm text-gray-600 text-center">
          Comprar produtos de designers e vendedores
        </Text>
      </TouchableOpacity>

      {/* Opção Vendedor */}
      <TouchableOpacity
        className="w-full max-w-[360px] bg-white border border-gray-200 rounded-2xl p-5 mb-4 items-center"
        onPress={() => handleTypeSelection("SELLER")}
        activeOpacity={0.7}
      >
        <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-3">
          <Text className="text-3xl">🏪</Text>
        </View>
        <Text className="text-lg font-bold text-gray-800 mb-1">Vendedor</Text>
        <Text className="text-sm text-gray-600 text-center">
          Vender seus próprios produtos na plataforma
        </Text>
      </TouchableOpacity>

      {/* Link para login */}
      <View className="flex-row items-center justify-center mt-4">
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
