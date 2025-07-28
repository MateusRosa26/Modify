import React from "react";
import { Stack } from "expo-router";
import { I18nextProvider } from "react-i18next";
import "../global.css";
import "../i18n";
import i18n from "../i18n";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CartProvider } from "../contexts/CartContext";
import { WishlistProvider } from "../contexts/WishlistContext";
import "../lib/supabase";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <WishlistProvider>
          <I18nextProvider i18n={i18n}>
            <Stack initialRouteName="welcome">
              <Stack.Screen name="welcome" options={{ headerShown: false }} />
              <Stack.Screen
                name="Onboarding"
                options={{ headerShown: false }}
              />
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
            </Stack>
            {/* @ts-ignore */}
            {require("react-native-toast-message").default && (
              <>{require("react-native-toast-message").default()}</>
            )}
          </I18nextProvider>
        </WishlistProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}
