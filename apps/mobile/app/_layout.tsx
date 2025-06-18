import { Stack } from "expo-router";
import { I18nextProvider } from "react-i18next";
import "../global.css";
import "../i18n";
import i18n from "../i18n";

export default function RootLayout() {
  return (
    <I18nextProvider i18n={i18n}>
      <Stack initialRouteName="welcome">
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="Onboarding" options={{ headerShown: false }} />
        <Stack.Screen
          name="signup"
          options={() => ({
            title: i18n.t("signup.title"),
            headerBackVisible: false,
          })}
        />
        <Stack.Screen
          name="login"
          options={() => ({ title: i18n.t("login.title") })}
        />
        <Stack.Screen name="index" options={{ headerShown: false }} />
      </Stack>
    </I18nextProvider>
  );
}
