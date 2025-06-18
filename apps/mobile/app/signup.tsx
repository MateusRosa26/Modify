import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Image, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function SignUp() {
  const router = useRouter();
  const { t } = useTranslation();
  return (
    <View className="flex-1 justify-center items-center p-[24px] bg-background">
      <View className="w-full items-center">
        <Image
          source={require("../assets/images/logo-modify.png")}
          className="w-[120px] h-[120px] mb-2"
          resizeMode="contain"
          accessibilityLabel="Logo Modify"
        />
      </View>
      <Text className="text-[24px] font-bold text-primary mb-[24px] text-center">
        {t("signup.title").replace(
          /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
          "Modify"
        )}
      </Text>
      <TextInput
        className="w-full max-w-[340px] h-[48px] border border-primary-light rounded-[12px] px-[16px] mb-[14px] bg-white/80 text-primary"
        placeholder={t("signup.name")}
        placeholderTextColor="#7A8450"
      />
      <TextInput
        className="w-full max-w-[340px] h-[48px] border border-primary-light rounded-[12px] px-[16px] mb-[14px] bg-white/80 text-primary"
        placeholder={t("signup.email")}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#7A8450"
      />
      <TextInput
        className="w-full max-w-[340px] h-[48px] border border-primary-light rounded-[12px] px-[16px] mb-[14px] bg-white/80 text-primary"
        placeholder={t("signup.password")}
        secureTextEntry
        placeholderTextColor="#7A8450"
      />
      <TextInput
        className="w-full max-w-[340px] h-[48px] border border-primary-light rounded-[12px] px-[16px] mb-[14px] bg-white/80 text-primary"
        placeholder={t("signup.confirmPassword")}
        secureTextEntry
        placeholderTextColor="#7A8450"
      />
      <TouchableOpacity
        className="w-full max-w-[340px] bg-secondary py-[14px] rounded-[24px] items-center mt-[8px] mb-[16px]"
        onPress={() => {}}
      >
        <Text className="text-primary font-bold text-[16px]">
          {t("signup.button")}
        </Text>
      </TouchableOpacity>
      <View className="flex-row justify-center items-center mb-[18px]">
        <View className="w-[40px] h-[40px] rounded-[20px] bg-primary-light mx-[8px]" />
        <View className="w-[40px] h-[40px] rounded-[20px] bg-primary-light mx-[8px]" />
        <View className="w-[40px] h-[40px] rounded-[20px] bg-primary-light mx-[8px]" />
      </View>
      <View className="flex-row items-center justify-center">
        <Text className="text-primary text-[14px]">
          {t("signup.alreadyAccount").replace(
            /(\bempresa\b|\bapp\b|\bplataforma\b)/gi,
            "Modify"
          )}
        </Text>
        <TouchableOpacity onPress={() => router.push("/login")}>
          <Text className="text-secondary font-bold ml-[6px] text-[14px]">
            {t("signup.login")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
