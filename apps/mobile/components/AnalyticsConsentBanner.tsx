import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAnalyticsConsent } from '../hooks/use-analytics-consent';

interface AnalyticsConsentBannerProps {
  visible?: boolean;
  onDismiss?: () => void;
}

export const AnalyticsConsentBanner: React.FC<AnalyticsConsentBannerProps> = ({
  visible = true,
  onDismiss,
}) => {
  const { consent, requestConsent, isLoading } = useAnalyticsConsent();

  // Se usuário já decidiu ou banner foi dispensado, não mostrar
  if (consent !== null || !visible) {
    return null;
  }

  const handleAccept = async () => {
    await requestConsent('accept');
    onDismiss?.();
  };

  const handleReject = async () => {
    await requestConsent('reject');
    onDismiss?.();
  };

  return (
    <View className="absolute bottom-0 left-0 right-0 z-50">
      {/* Overlay sutil para destacar o banner */}
      <View className="bg-black/20 absolute inset-0" />
      
      {/* Banner principal */}
      <View className="bg-background-surface mx-4 mb-4 rounded-2xl shadow-xl border border-neutral-200">
        {/* Header com ícone e título */}
        <View className="flex-row items-start p-4 pb-3">
          <View className="w-10 h-10 bg-brand-50 rounded-full items-center justify-center mr-3 mt-0.5">
            <Ionicons name="analytics-outline" size={20} color="#7A8450" />
          </View>
          
          <View className="flex-1">
            <Text className="text-lg font-bold text-text-primary mb-1">
              🍪 Coleta de Dados para Analytics
            </Text>
            <Text className="text-sm text-text-muted leading-5">
              Coletamos dados anônimos para melhorar sua experiência. 
              Você pode recusar e ainda assim usar o app normalmente.
            </Text>
          </View>
        </View>

        {/* Botões de ação */}
        <View className="px-4 pb-4">
          <View className="flex-row">
            {/* Botão Recusar */}
            <TouchableOpacity
              onPress={handleReject}
              disabled={isLoading}
              className="flex-1 bg-neutral-100 py-3 px-4 rounded-xl items-center"
            >
              <Text className="text-neutral-700 font-semibold text-base">
                {isLoading ? 'Processando...' : 'Recusar'}
              </Text>
            </TouchableOpacity>

            {/* Botão Aceitar */}
            <TouchableOpacity
              onPress={handleAccept}
              disabled={isLoading}
              className="flex-1 bg-brand-500 py-3 px-4 rounded-xl items-center ml-3"
            >
              <Text className="text-white font-semibold text-base">
                {isLoading ? 'Processando...' : 'Aceitar'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Link para mais informações */}
          <TouchableOpacity className="mt-3 py-2 items-center">
            <Text className="text-brand-500 text-sm font-medium">
              Saiba mais sobre nossa política de privacidade
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
