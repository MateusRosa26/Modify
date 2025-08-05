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
    <View className="flex-1 justify-center items-center p-[6vw] bg-white">
      <View className="w-full items-center">
        <Image
          source={require("../assets/images/logo-modify-green.png")}
          className="w-[32vw] h-[16vh] mb-[2vh]"
          resizeMode="contain"
          accessibilityLabel="Logo Modify"
        />
      </View>

      <Text className="text-[6vw] font-bold mb-[3vh] text-center">
        Que tipo de conta você quer criar?
      </Text>

      <Text className="text-[4vw] text-gray-600 mb-[6vh] text-center">
        Escolha o tipo de conta que melhor se adequa às suas necessidades
      </Text>

      {/* Opção Usuário */}
      <TouchableOpacity
        className="w-full max-w-[340px] bg-white border-2 border-gray-200 rounded-[6vw] p-[4vh] mb-[3vh] items-center"
        onPress={() => handleTypeSelection("CLIENT")}
        activeOpacity={0.7}
      >
        <View className="w-[15vw] h-[15vw] bg-blue-100 rounded-full items-center justify-center mb-[2vh]">
          <Text className="text-[8vw]">👤</Text>
        </View>
        <Text className="text-[5vw] font-bold text-gray-800 mb-[1vh]">
          Usuário
        </Text>
        <Text className="text-[3.5vw] text-gray-600 text-center">
          Comprar produtos de designers e vendedores
        </Text>
      </TouchableOpacity>

      {/* Opção Vendedor */}
      <TouchableOpacity
        className="w-full max-w-[340px] bg-white border-2 border-gray-200 rounded-[6vw] p-[4vh] mb-[3vh] items-center"
        onPress={() => handleTypeSelection("SELLER")}
        activeOpacity={0.7}
      >
        <View className="w-[15vw] h-[15vw] bg-green-100 rounded-full items-center justify-center mb-[2vh]">
          <Text className="text-[8vw]">🏪</Text>
        </View>
        <Text className="text-[5vw] font-bold text-gray-800 mb-[1vh]">
          Vendedor
        </Text>
        <Text className="text-[3.5vw] text-gray-600 text-center">
          Vender seus próprios produtos na plataforma
        </Text>
      </TouchableOpacity>

      {/* Link para login */}
      <View className="flex-row items-center justify-center mt-[4vh]">
        <Text className="text-[3.5vw] text-gray-600">Já tem uma conta?</Text>
        <TouchableOpacity onPress={() => router.push("/login")}>
          <Text className="font-bold ml-[1.5vw] text-[3.5vw] text-primary">
            Fazer login
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
