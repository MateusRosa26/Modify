import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en/translation.json";
import es from "./locales/es/translation.json";
import pt from "./locales/pt/translation.json";

const LANGUAGES = { en, pt, es };
const LANGUAGE_DETECTOR = {
  type: "languageDetector",
  async: true,
  detect: async (callback: (lang: string) => void) => {
    // Para forçar sempre português:
    callback("pt");
    // --- Seleção automática de idioma (desativado, mas mantido para referência):
    // const savedData = await AsyncStorage.getItem("user-language");
    // if (savedData) {
    //   callback(savedData);
    //   return;
    // }
    // const locale = Localization.locale.split("-")[0];
    // callback(locale in LANGUAGES ? locale : "en");
  },
  init: () => {},
  cacheUserLanguage: async (lang: string) => {
    await AsyncStorage.setItem("user-language", lang);
  },
};

i18n
  .use(LANGUAGE_DETECTOR as any)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      pt: { translation: pt },
      es: { translation: es },
    },
    fallbackLng: "pt",
    compatibilityJSON: "v4",
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  });

export default i18n;
