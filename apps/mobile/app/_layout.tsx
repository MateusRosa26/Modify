import React from "react";
import { Stack } from "expo-router";
import { I18nextProvider } from "react-i18next";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import "../global.css";
import "../i18n";
import i18n from "../i18n";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WishlistProvider } from "../contexts/WishlistContext";
import { CartProvider } from "../contexts/CartContext";
import { StatusBarConfig } from "../components/StatusBarConfig";
import "../lib/supabase";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <WishlistProvider>
          <I18nextProvider i18n={i18n}>
            <StatusBarConfig style="dark" />
            <Stack initialRouteName="welcome">
              <Stack.Screen name="welcome" options={{ headerShown: false }} />
              <Stack.Screen
                name="signup-type"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="signup"
                options={({ navigation }) => ({
                  title: i18n.t("signup.title"),
                  headerBackVisible: false,
                  headerLeft: () => (
                    <TouchableOpacity
                      onPress={() => navigation.goBack()}
                      style={{ marginLeft: 16, marginRight: 12 }}
                    >
                      <Ionicons name="arrow-back" size={24} color="#171717" />
                    </TouchableOpacity>
                  ),
                })}
              />
              <Stack.Screen
                name="seller-signup"
                options={({ navigation }) => ({
                  title: "Criar Conta de Vendedor",
                  headerBackVisible: false,
                  headerLeft: () => (
                    <TouchableOpacity
                      onPress={() => navigation.goBack()}
                      style={{ marginLeft: 16, marginRight: 12 }}
                    >
                      <Ionicons name="arrow-back" size={24} color="#171717" />
                    </TouchableOpacity>
                  ),
                })}
              />
              <Stack.Screen
                name="login"
                options={() => ({ title: i18n.t("login.title") })}
              />
              <Stack.Screen name="home" options={{ headerShown: false }} />
              <Stack.Screen
                name="seller-dashboard"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="forgot-password"
                options={{ headerShown: false }}
              />
              <Stack.Screen name="cart" options={{ headerShown: false }} />
              <Stack.Screen name="checkout" options={{ headerShown: false }} />
              <Stack.Screen name="user" options={{ headerShown: false }} />
              <Stack.Screen name="seller" options={{ headerShown: false }} />
              <Stack.Screen name="sellers" options={{ headerShown: false }} />
              <Stack.Screen
                name="search-results"
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="notifications"
                options={{ headerShown: false }}
              />
              <Stack.Screen name="user/support" options={{ headerShown: false }} />
              <Stack.Screen name="wishlist" options={{ headerShown: false }} />
              <Stack.Screen name="guide" options={{ headerShown: false }} />
              <Stack.Screen name="guide/storytelling" options={{ headerShown: false }} />
              <Stack.Screen name="trending" options={{ headerShown: false }} />
              <Stack.Screen name="novidades" options={{ headerShown: false }} />
              <Stack.Screen name="recomendados" options={{ headerShown: false }} />
              <Stack.Screen name="promocoes" options={{ headerShown: false }} />
              <Stack.Screen name="stores" options={{ headerShown: false }} />
              <Stack.Screen name="explore" options={{ headerShown: false }} />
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
