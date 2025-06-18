import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ImageBackground, Text, TouchableOpacity, View } from "react-native";

export default function Welcome() {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <View className="flex-1 bg-background">
      <ImageBackground
        source={require("../assets/images/welcome.png")}
        className="flex-1 w-full h-full justify-center items-center"
        resizeMode="cover"
      >
        <View className="absolute inset-0 bg-black/50" />
        <View className="flex-1 justify-center items-center p-[32px]">
          <Text className="text-[28px] font-bold text-white text-center mb-[16px]">
            {t("welcome.title")}
          </Text>
          <Text className="text-[16px] text-white text-center mb-[32px]">
            {t("welcome.subtitle")}
          </Text>
          <TouchableOpacity
            className="bg-secondary py-[14px] px-[32px] rounded-[24px]"
            onPress={() => router.push("/Onboarding")}
          >
            <Text className="text-primary font-bold text-[16px]">
              {t("welcome.button")}
            </Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
}
