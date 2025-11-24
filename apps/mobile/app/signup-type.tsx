import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Image, Text, TouchableOpacity, View, Dimensions } from "react-native";
import React, { useState } from "react";
import { Ionicons } from "@expo/vector-icons";

export default function SignUpType() {
  const router = useRouter();
  const { t } = useTranslation();
  const [pressedCard, setPressedCard] = useState<"CLIENT" | "SELLER" | null>(null);

  // Dimensões responsivas
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const isSmallScreen = screenWidth < 375;
  const isMediumScreen = screenWidth >= 375 && screenWidth < 414;
  const isLargeScreen = screenWidth >= 414;
  
  // Tamanhos responsivos para o botão
  const iconSize = isSmallScreen ? 28 : isMediumScreen ? 32 : 36;
  const fontSize = isSmallScreen ? 16 : isMediumScreen ? 18 : 20;
  const buttonPadding = isSmallScreen ? 12 : isMediumScreen ? 14 : 16;
  const topPadding = screenHeight * 0.05; // 5% da altura da tela do topo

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
    <View className="flex-1 justify-center items-center px-6 py-8 bg-background-surface">
      {/* Botão Voltar - Posicionado no topo absoluto */}
      <View 
        className="absolute left-0 right-0"
        style={{ 
          top: topPadding,
          paddingLeft: 8,
          paddingRight: 24,
          zIndex: 10
        }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          className="flex-row items-center self-start"
          style={{
            paddingVertical: buttonPadding,
            paddingHorizontal: buttonPadding,
          }}
        >
          <Ionicons name="arrow-back" size={iconSize} color="#171717" />
          <Text 
            className="ml-2 text-text-secondary font-medium"
            style={{ fontSize }}
          >
            Voltar
          </Text>
        </TouchableOpacity>
      </View>

      <View className="w-full items-center mb-8">
        <Image
          source={require("../assets/images/logo-modify-green.png")}
          className="w-32 h-16 mb-4"
          resizeMode="contain"
          accessibilityLabel="Logo Modify"
        />
      </View>

      <Text className="text-2xl font-bold mb-3 text-center text-text-primary">
        Que tipo de conta você quer criar?
      </Text>

      <Text className="text-base text-text-muted mb-8 text-center px-4">
        Escolha o tipo de conta que melhor se adequa às suas necessidades
      </Text>

      {/* Opção Usuário */}
      <TouchableOpacity
        className="w-full max-w-sm border-2 rounded-2xl p-6 mb-6 items-center"
        style={{ 
          backgroundColor: pressedCard === "CLIENT" 
            ? 'rgba(255, 163, 104, 0.1)' 
            : '#FFFFFF',
          borderColor: '#a3a3a3',
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 3
        }}
        onPress={() => handleTypeSelection("CLIENT")}
        onPressIn={() => setPressedCard("CLIENT")}
        onPressOut={() => setPressedCard(null)}
        activeOpacity={1}
      >
        <View className="w-16 h-16 bg-neutral-100 rounded-full items-center justify-center mb-4">
          <Text className="text-3xl">👤</Text>
        </View>
        <Text className="text-xl font-bold text-text-primary mb-2">
          Usuário
        </Text>
        <Text className="text-sm text-text-muted text-center leading-5">
          Comprar produtos de vendedores
        </Text>
      </TouchableOpacity>

      {/* Opção Vendedor */}
      <TouchableOpacity
        className="w-full max-w-sm border-2 rounded-2xl p-6 mb-6 items-center"
        style={{ 
          backgroundColor: pressedCard === "SELLER" 
            ? 'rgba(255, 163, 104, 0.1)' 
            : '#FFFFFF',
          borderColor: '#a3a3a3',
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 3
        }}
        onPress={() => handleTypeSelection("SELLER")}
        onPressIn={() => setPressedCard("SELLER")}
        onPressOut={() => setPressedCard(null)}
        activeOpacity={1}
      >
        <View className="w-16 h-16 bg-neutral-100 rounded-full items-center justify-center mb-4">
          <Text className="text-3xl">🏪</Text>
        </View>
        <Text className="text-xl font-bold text-text-primary mb-2">
          Vendedor
        </Text>
        <Text className="text-sm text-text-muted text-center leading-5">
          Vender seus próprios produtos na plataforma
        </Text>
      </TouchableOpacity>

      {/* Link para login */}
      <View className="flex-row items-center justify-center mt-6">
        <Text className="text-sm text-text-muted">Já tem uma conta?</Text>
        <TouchableOpacity onPress={() => router.push("/login")}>
          <Text className="font-bold ml-2 text-sm text-brand-500">
            Fazer login
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
