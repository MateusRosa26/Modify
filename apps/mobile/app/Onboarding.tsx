import { useRouter } from "expo-router";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import { Dimensions, Image, Text, TouchableOpacity, View } from "react-native";

const { height } = Dimensions.get("window");
const BOTTOM_HEIGHT = height * 0.5;

const slides = [
  {
    image: require("../assets/images/screen1.png"),
    titleKey: "intro1.title",
    subtitleKey: "intro1.subtitle",
    buttonKey: "intro1.button",
  },
  {
    image: require("../assets/images/screen2.png"),
    titleKey: "intro2.title",
    subtitleKey: "intro2.subtitle",
    buttonKey: "intro2.button",
  },
  {
    image: require("../assets/images/screen3.png"),
    titleKey: "intro3.title",
    subtitleKey: "intro3.subtitle",
    buttonKey: "intro3.button",
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const { t } = useTranslation();
  const router = useRouter();

  const handleNext = async () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      try {
        await AsyncStorage.setItem("onboarding_done", "true");
      } catch {}
      router.replace("/login");
    }
  };

  const slide = slides[current];

  return (
    <View className="flex-1 bg-background relative">
      <View className="items-center mt-[10vh] mb-[8px]">
        <Text className="text-[22px] font-extrabold  text-center mb-[8px]">
          {t(slide.titleKey)}
        </Text>
        <Text className="text-[15px]  text-center mb-0">
          {t(slide.subtitleKey)}
        </Text>
      </View>
      <View className="items-center z-[2] absolute left-0 right-0 top-[22%]">
        <View className="bg-background rounded-[24px] p-0 w-[320px] h-[380px] justify-center items-center shadow-lg">
          <Image
            source={slide.image}
            className="w-[300px] h-[360px] rounded-[20px]"
            resizeMode="contain"
          />
        </View>
      </View>
      <View
        className="absolute left-0 right-0 bottom-0 bg-[#464447] z-0"
        style={{ height: BOTTOM_HEIGHT }}
      />
      <View
        className="absolute left-0 right-0 bottom-0 items-center justify-end pb-[122px] z-[1]"
        style={{ height: BOTTOM_HEIGHT }}
      >
        <View className="flex-row justify-center items-center mb-[32px]">
          {slides.map((_, i) => (
            <View
              key={i}
              className={`w-[10px] h-[10px] rounded-[5px] mx-[4px] ${
                i === current ? "bg-white" : "border border-white rounded-[5px]"
              }`}
            />
          ))}
        </View>
        <TouchableOpacity
          className="border-2 border-white bg-transparent py-[14px] px-[40px] rounded-[24px] mt-[24px]"
          onPress={handleNext}
        >
          <Text className="text-white font-bold text-[16px]">
            {t(slide.buttonKey)}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
