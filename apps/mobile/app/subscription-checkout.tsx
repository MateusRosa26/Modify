// mp-integration checkout subscription


import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSubscriptionManagement } from '../hooks/use-subscription-management';

export default function SubscriptionCheckout() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { upgradeSubscription } = useSubscriptionManagement();
  
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Parâmetros da URL
  const planSlug = params.planSlug as string;
  const period = params.period as string;
  const price = params.price as string;
  
  const planInfo = {
    'free': { name: 'Free', description: 'Plano gratuito' },
    'plus': { name: 'Plus', description: 'Plano intermediário' },
    'premium': { name: 'Premium', description: 'Plano avançado' }
  }[planSlug] || { name: 'Plano', description: 'Plano selecionado' };

  const handlePayment = async () => {
    if (!planSlug) {
      Alert.alert('Erro', 'Plano não especificado');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Simular processamento de pagamento
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Fazer upgrade da assinatura
      await upgradeSubscription.mutateAsync({
        new_plan_slug: planSlug,
        reason: 'upgrade'
      });
      
      Alert.alert(
        'Sucesso!', 
        `Assinatura ${planInfo.name} ativada com sucesso!`,
        [
          {
            text: 'OK',
            onPress: () => router.push('/seller-dashboard')
          }
        ]
      );
    } catch (error) {
      console.error('Erro no checkout:', error);
      Alert.alert('Erro', 'Falha ao processar pagamento. Tente novamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-background">
      <View className="p-6">
        {/* Header */}
        <View className="flex-row items-center mb-6">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mr-4"
          >
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-text-primary">
            Checkout - Assinatura
          </Text>
        </View>

        {/* Resumo do Plano */}
        <View className="bg-cardBg-primary rounded-xl p-6 mb-6 border border-neutral-100">
          <Text className="text-lg font-semibold text-text-primary mb-2">
            {planInfo.name}
          </Text>
          <Text className="text-text-secondary mb-4">
            {planInfo.description}
          </Text>
          
          <View className="flex-row items-center justify-between">
            <Text className="text-2xl font-bold text-brand-600">
              R$ {price}
            </Text>
            <Text className="text-text-muted">
              {period === 'monthly' ? '/mês' : '/ano'}
            </Text>
          </View>
        </View>

        {/* Benefícios */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-text-primary mb-4">
            Benefícios incluídos:
          </Text>
          
          {planSlug === 'plus' && (
            <View className="space-y-3">
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text className="ml-3 text-text-secondary">Até 50 produtos ativos</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text className="ml-3 text-text-secondary">Analytics básicos</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text className="ml-3 text-text-secondary">Suporte por email</Text>
              </View>
            </View>
          )}
          
          {planSlug === 'premium' && (
            <View className="space-y-3">
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text className="ml-3 text-text-secondary">Produtos ilimitados</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text className="ml-3 text-text-secondary">Analytics avançados</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text className="ml-3 text-text-secondary">Destaque na plataforma</Text>
              </View>
              <View className="flex-row items-center">
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text className="ml-3 text-text-secondary">Suporte prioritário</Text>
              </View>
            </View>
          )}
        </View>

        {/* Botão de Pagamento */}
        <TouchableOpacity
          onPress={handlePayment}
          disabled={isProcessing}
          className={`bg-brand-600 rounded-xl p-4 ${
            isProcessing ? 'opacity-50' : ''
          }`}
        >
          <View className="flex-row items-center justify-center">
            {isProcessing ? (
              <>
                <Ionicons name="hourglass-outline" size={20} color="#fff" />
                <Text className="text-white font-semibold ml-2">
                  Processando...
                </Text>
              </>
            ) : (
              <>
                <Ionicons name="card-outline" size={20} color="#fff" />
                <Text className="text-white font-semibold ml-2">
                  Confirmar Pagamento
                </Text>
              </>
            )}
          </View>
        </TouchableOpacity>

        {/* Aviso sobre simulação */}
        <View className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <Text className="text-yellow-800 text-sm text-center">
            ⚠️ Este é um checkout simulado para demonstração. 
            A integração com Mercado Pago será implementada posteriormente.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}
