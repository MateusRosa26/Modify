import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  ImageBackground,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import { SafeLayout } from "../components/SafeLayout";

export default function Welcome() {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <SafeLayout className="flex-1 bg-background">
      <ImageBackground
        source={require("../assets/images/welcome.png")}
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
        {/* Textos e botão */}
        <View className="flex-1 justify-end items-center pb-[15vh]">
          <Text className="text-[28px] font-bold text-white text-center mb-[8px]">
            {t("welcome.title")}
          </Text>
          <Text className="text-[15px] text-white text-center mb-[5vh] font-semibold">
            {t("welcome.subtitle")}
          </Text>
          <TouchableOpacity
            className="w-full max-w-[320px] border-2 border-white bg-white/10 py-[14px] rounded-[24px] mb-[48px]"
            onPress={() => router.push("/Onboarding")}
          >
            <Text className="text-white font-bold text-[16px] text-center">
              {t("welcome.button")}
            </Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </SafeLayout>
  );
}
