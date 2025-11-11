import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import React from "react";
import {
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { SafeLayout } from "../components/SafeLayout";
import { AnalyticsConsentBanner } from "../components/AnalyticsConsentBanner";
import { useAuthNavigation } from "../hooks/use-auth-navigation";

export default function Welcome() {
  const router = useRouter();
  const { t } = useTranslation();
  const { navigateWithoutLogin } = useAuthNavigation();
  return (
    <SafeLayout className="flex-1 bg-background">
      <ImageBackground
        source={{ uri: "https://ubbihsxoyvkprmtaqile.supabase.co/storage/v1/object/public/Imagens-Do-App/welcome%20page%20app.webp" }}
        className="flex-1 w-full h-full"
        resizeMode="cover"
      >
        <View className="absolute inset-0 bg-black/50" />
        {/* Logo centralizada absoluta */}
        <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center pointer-events-none">
          <Image
            source={require("../assets/images/logo-modify.png")}
            className="w-[240px] h-[100px]"
            resizeMode="contain"
            accessibilityLabel="Logo Modify"
          />
        </View>
        
        {/* Textos no topo com fundo escuro */}
        <View className="absolute top-0 left-0 right-0 pt-[20vh] px-6">
          <View className="bg-black/40 rounded-2xl p-6 backdrop-blur-sm">
            <Text className="text-[28px] font-bold text-white text-center mb-3">
              {t("welcome.title")}
            </Text>
            <Text className="text-[15px] text-white text-center font-semibold leading-5">
              {t("welcome.subtitle")}
            </Text>
          </View>
        </View>
        
        {/* Botões na parte inferior */}
        <View className="flex-1 justify-end items-center pb-[15vh]">
          
          {/* Botões de ação */}
          <View className="w-full max-w-[320px]">
            {/* Botão de Login */}
            <TouchableOpacity
              className="w-full py-[14px] rounded-[24px] mb-4"
              style={{ 
                borderWidth: 2,
                borderColor: '#FFA368',
                backgroundColor: 'transparent'
              }}
              onPress={() => router.push("/login")}
            >
              <Text className="text-white font-bold text-[16px] text-center">
                Fazer Login
              </Text>
            </TouchableOpacity>
            
            {/* Botão de Cadastro */}
            <TouchableOpacity
              className="w-full py-[14px] rounded-[24px] mb-4"
              style={{ 
                borderWidth: 2,
                borderColor: '#FFA368',
                backgroundColor: 'transparent'
              }}
              onPress={() => router.push("/signup-type")}
            >
              <Text className="text-white font-bold text-[16px] text-center">
                Criar Conta
              </Text>
            </TouchableOpacity>
            
            {/* Botão de Continuar sem Login */}
            <TouchableOpacity
              className="w-full py-[14px] rounded-[24px]"
              style={{ 
                borderWidth: 2,
                borderColor: '#FFA368',
                backgroundColor: 'transparent'
              }}
              onPress={() => navigateWithoutLogin("/home")}
            >
              <Text className="text-white font-bold text-[16px] text-center">
                Continuar sem login
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>

      {/* Banner de consentimento para analytics */}
      <AnalyticsConsentBanner />
    </SafeLayout>
  );
}
