import React from "react";
import { Stack } from "expo-router";
import { I18nextProvider } from "react-i18next";
import "../global.css";
import "../i18n";
import i18n from "../i18n";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <Stack initialRouteName="welcome" />
        {/* @ts-ignore */}
        {require("react-native-toast-message").default && (
          <>{require("react-native-toast-message").default()}</>
        )}
      </I18nextProvider>
    </QueryClientProvider>
  );
}
