import React, { useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useNavigation } from "@react-navigation/native";
import { SafeLayout, ScreenContainer } from "../../../components/SafeLayout";
import { useAnalyticsAccess } from "../../../hooks/use-analytics-access";

// Componente para tela de upgrade
const UpgradeScreen = ({ subscriptionPlan, onUpgrade }: { subscriptionPlan: string; onUpgrade: () => void }) => (
  <SafeLayout>
    <ScreenContainer>
      <View className="flex-1 items-center justify-center">
        <View className="bg-warning-50 border border-warning-200 rounded-xl p-6 mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="lock-closed" size={24} color="#f59e0b" />
            <Text className="text-warning-800 font-semibold ml-2">Acesso Restrito</Text>
          </View>
          <Text className="text-warning-700 text-center mb-4">
            Analytics Pro está disponível apenas para vendedores com plano {subscriptionPlan === 'FREE' ? 'PLUS ou PRO' : 'PRO'}.
          </Text>
          <TouchableOpacity
            className="bg-warning-500 py-3 px-6 rounded-lg"
            onPress={onUpgrade}
          >
            <Text className="text-white font-semibold text-center">
              {subscriptionPlan === 'FREE' ? 'Fazer Upgrade' : 'Contatar Suporte'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScreenContainer>
  </SafeLayout>
);

export default function Analytics() {
  const router = useRouter();
  const navigation = useNavigation();
  const { canAccessAnalyticsPro, subscriptionPlan } = useAnalyticsAccess();
  
  // Redirecionar para a página de 30 dias por padrão
  useEffect(() => {
    if (canAccessAnalyticsPro) {
      router.replace('/seller-dashboard/analytics/periods/30d');
    }
  }, [canAccessAnalyticsPro, router]);

  // Função para navegar para pricing
  const handleUpgrade = useCallback(() => {
    try {
      router.push('/seller-dashboard/pricing');
    } catch (error) {
      console.warn('Navigation error:', error);
    }
  }, [router]);
  
  // Apenas usuários PRO têm acesso à página Analytics PRO
  if (!canAccessAnalyticsPro) {
    return (
      <SafeLayout>
        <ScreenContainer>
          <UpgradeScreen 
            subscriptionPlan={subscriptionPlan || 'FREE'} 
            onUpgrade={handleUpgrade}
          />
        </ScreenContainer>
      </SafeLayout>
    );
  }

  // Loading state enquanto redireciona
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