import React, { useEffect } from "react";
import { useRouter } from "expo-router";
import { ActivityIndicator, View, Text } from "react-native";
import { SafeLayout, ScreenContainer } from "../../../components/SafeLayout";

export default function Analytics() {
  const router = useRouter();

  useEffect(() => {
    // Redirecionar para a página padrão de 30 dias
    router.replace('/seller-dashboard/analytics/periods/30d');
  }, [router]);

  return (
    <SafeLayout>
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text className="text-text-secondary mt-4">Carregando analytics...</Text>
        </View>
      </ScreenContainer>
    </SafeLayout>
  );
}