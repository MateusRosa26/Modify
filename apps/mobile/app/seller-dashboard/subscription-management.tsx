import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { SafeLayout } from '../../components/SafeLayout';
import { NotificationToast } from '../../components/NotificationToast';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSubscriptionManagement } from '../../hooks/use-subscription-management';
import { useSubscriptionPlans } from '../../hooks/use-subscription-plans';

export default function SubscriptionManagementScreen() {
  const router = useRouter();
  const [showCancelConfirmation, setShowCancelConfirmation] = useState(false);
  const [showDowngradeOptions, setShowDowngradeOptions] = useState(false);
  const [notification, setNotification] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'info';
    title: string;
    message: string;
  }>({
    show: false,
    type: 'info',
    title: '',
    message: '',
  });
  
  const {
    currentSubscription,
    subscriptionHistory,
    isLoadingSubscription,
    isLoadingHistory,
    cancelSubscription,
    downgradeSubscription,
    reactivateSubscription,
  } = useSubscriptionManagement();

  const { data: availablePlans } = useSubscriptionPlans();

  const handleCancelSubscription = () => {
    cancelSubscription.mutate(undefined, {
      onSuccess: () => {
        setNotification({
          show: true,
          type: 'success',
          title: 'Assinatura Cancelada',
          message: 'Sua assinatura foi cancelada com sucesso. Você continuará com acesso até o final do período atual.',
        });
        setShowCancelConfirmation(false);
      },
      onError: () => {
        setNotification({
          show: true,
          type: 'error',
          title: 'Erro',
          message: 'Não foi possível cancelar sua assinatura. Tente novamente ou entre em contato com o suporte.',
        });
      },
    });
  };

  const handleDowngrade = (newPlanSlug: string) => {
    const newPlan = availablePlans?.find(plan => plan.slug === newPlanSlug);
    
    downgradeSubscription.mutate({
      new_plan_slug: newPlanSlug,
      reason: 'Downgrade solicitado pelo usuário',
    }, {
      onSuccess: (data) => {
        setNotification({
          show: true,
          type: 'success',
          title: 'Downgrade Realizado',
          message: `Sua assinatura foi alterada para o plano ${data.newPlan.name} com sucesso.`,
        });
        setShowDowngradeOptions(false);
      },
      onError: () => {
        setNotification({
          show: true,
          type: 'error',
          title: 'Erro',
          message: 'Não foi possível alterar sua assinatura. Tente novamente ou entre em contato com o suporte.',
        });
      },
    });
  };

  const handleReactivate = () => {
    reactivateSubscription.mutate(undefined, {
      onSuccess: () => {
        setNotification({
          show: true,
          type: 'success',
          title: 'Assinatura Reativada',
          message: 'Sua assinatura foi reativada com sucesso!',
        });
      },
      onError: () => {
        setNotification({
          show: true,
          type: 'error',
          title: 'Erro',
          message: 'Não foi possível reativar sua assinatura. Tente novamente ou entre em contato com o suporte.',
        });
      },
    });
  };

  const getPlanInfo = (planSlug: string) => {
    const plans = {
      'free': {
        name: 'Free',
        color: 'text-neutral-600',
        bgColor: 'bg-neutral-100',
        icon: 'gift-outline' as const,
      },
      'plus': {
        name: 'Plus',
        color: 'text-info-600',
        bgColor: 'bg-info-100',
        icon: 'star-outline' as const,
      },
      'premium': {
        name: 'Pro',
        color: 'text-brand-600',
        bgColor: 'bg-brand-100',
        icon: 'diamond-outline' as const,
      },
      'pro': {
        name: 'Pro',
        color: 'text-brand-600',
        bgColor: 'bg-brand-100',
        icon: 'diamond-outline' as const,
      }
    };
    return plans[planSlug as keyof typeof plans] || plans.free;
  };

  const getAvailableDowngrades = () => {
    if (!currentSubscription || !availablePlans || !currentSubscription.plan) return [];
    
    const currentPlanSlug = currentSubscription.plan.slug;
    const planOrder = { 'free': 1, 'plus': 2, 'premium': 3, 'pro': 3 };
    const currentOrder = planOrder[currentPlanSlug as keyof typeof planOrder] || 0;
    
    return availablePlans.filter(plan => {
      const planOrderValue = planOrder[plan.slug as keyof typeof planOrder] || 0;
      return planOrderValue < currentOrder && plan.slug !== 'free';
    });
  };

  const getAvailableUpgrades = () => {
    if (!availablePlans) return [];
    
    // Se não há assinatura ativa, considera como 'free'
    const currentPlanSlug = currentSubscription?.plan?.slug || 'free';
    const planOrder = { 'free': 1, 'plus': 2, 'premium': 3, 'pro': 3 };
    const currentOrder = planOrder[currentPlanSlug as keyof typeof planOrder] || 0;
    
    return availablePlans.filter(plan => {
      const planOrderValue = planOrder[plan.slug as keyof typeof planOrder] || 0;
      return planOrderValue > currentOrder;
    });
  };

  if (isLoadingSubscription) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center bg-background">
          <ActivityIndicator size="large" color="#E6A57E" />
          <Text className="mt-4 text-text-secondary">Carregando assinatura...</Text>
        </View>
      </SafeLayout>
    );
  }

  const planSlug = currentSubscription?.plan?.slug || 'free';
  const planInfo = getPlanInfo(planSlug);
  const isActive = currentSubscription?.status === 'active';
  const isCancelled = currentSubscription?.status === 'cancelled';
  const availableDowngrades = getAvailableDowngrades();
  const availableUpgrades = getAvailableUpgrades();
  const canUpgrade = availableUpgrades.length > 0;
  const canDowngrade = availableDowngrades.length > 0;

  return (
    <SafeLayout>
      <ScrollView className="flex-1 bg-background" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 pt-2 pb-6 flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mr-3"
            activeOpacity={0.7}
          >
            <Image
              source={require("../../assets/Icons/Icones Principais/Voltar.webp")}
              style={{ 
                width: 32, 
                height: 32,
                tintColor: '#1F2937'
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-text-primary">
            Gerenciar Assinatura
          </Text>
        </View>

        {/* Status da Assinatura Atual */}
        <View className="px-4 mb-6">
          <Text className="text-lg font-semibold text-text-primary mb-3">
            Plano Atual
          </Text>
          
          <View className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center">
                <View className={`w-12 h-12 ${planInfo.bgColor} rounded-xl items-center justify-center mr-4`}>
                  {planSlug === 'premium' || planSlug === 'pro' ? (
                    <Image
                      source={require("../../assets/Icons/Cadastro de Produto/Peca Unica.webp")}
                      style={{ 
                        width: 48, 
                        height: 48,
                        tintColor: '#F87B2B'
                      }}
                      resizeMode="contain"
                    />
                  ) : planSlug === 'free' ? (
                    <Image
                      source={require("../../assets/Icons/Icones Principais/Presente.webp")}
                      style={{ 
                        width: 24, 
                        height: 24,
                        tintColor: '#737373'
                      }}
                      resizeMode="contain"
                    />
                  ) : (
                    <Ionicons 
                      name={planInfo.icon} 
                      size={24} 
                      color={planInfo.color.replace('text-', '#').replace('-600', '')} 
                    />
                  )}
                </View>
                <View>
                  <Text className={`text-2xl font-bold ${planInfo.color}`}>
                    {planInfo.name}
                  </Text>
                  <Text className="text-text-secondary">
                    {currentSubscription?.plan?.description || 'Plano gratuito'}
                  </Text>
                </View>
              </View>
              
              {isCancelled && (
                <View className="bg-warning-100 px-3 py-1 rounded-full">
                  <Text className="text-xs text-warning-800 font-medium">
                    Cancelado
                  </Text>
                </View>
              )}
            </View>

            {/* Informações do plano */}
            {currentSubscription && planSlug !== 'free' && (
              <View className="space-y-2">
                <View className="flex-row justify-between">
                  <Text className="text-text-muted">Status</Text>
                  <Text className={`font-medium ${
                    isActive ? 'text-success-600' : 'text-warning-600'
                  }`}>
                    {isActive ? 'Ativa' : 'Cancelada'}
                  </Text>
                </View>
                
                <View className="flex-row justify-between">
                  <Text className="text-text-muted">Valor mensal</Text>
                  <Text className="font-medium text-text-primary">
                    R$ {currentSubscription.plan?.price_monthly?.toFixed(2) || '0.00'}
                  </Text>
                </View>
                
                <View className="flex-row justify-between">
                  <Text className="text-text-muted">Comissão</Text>
                  <Text className="font-medium text-text-primary">
                    {currentSubscription.plan?.fee_percent || '0'}%
                  </Text>
                </View>
                
                {currentSubscription.end_date && (
                  <View className="flex-row justify-between">
                    <Text className="text-text-muted">
                      {isActive ? 'Próxima cobrança' : 'Expira em'}
                    </Text>
                    <Text className="font-medium text-text-primary">
                      {new Date(currentSubscription.end_date).toLocaleDateString('pt-BR')}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>
        </View>

        {/* Ações Disponíveis */}
        <View className="px-4 mb-6">
          <Text className="text-lg font-semibold text-text-primary mb-3">
            Ações
          </Text>
          
          <View className="space-y-3">
            {/* Reativar assinatura (se cancelada) */}
            {isCancelled && (
              <TouchableOpacity
                onPress={handleReactivate}
                disabled={reactivateSubscription.isPending}
                className="bg-success-500 rounded-xl p-4 flex-row items-center justify-center"
              >
                {reactivateSubscription.isPending ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <>
                    <Image
                      source={require("../../assets/Icons/Icones Principais/Processando.webp")}
                      style={{ 
                        width: 20, 
                        height: 20,
                        tintColor: '#FFFFFF',
                        marginRight: 8
                      }}
                      resizeMode="contain"
                    />
                    <Text className="text-white font-semibold text-lg">
                      Reativar Assinatura
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            {/* Fazer downgrade ou upgrade (se ativa e não é free) */}
            {isActive && planSlug !== 'free' && (
              <>
                {canDowngrade && (
                  <TouchableOpacity
                    onPress={() => setShowDowngradeOptions(!showDowngradeOptions)}
                    className="bg-blue-500 rounded-xl p-4 flex-row items-center justify-center mb-3"
                  >
                    <Image
                      source={require("../../assets/Icons/Icones Principais/Downgrade.webp")}
                      style={{ 
                        width: 20, 
                        height: 20,
                        tintColor: '#FFFFFF',
                        marginRight: 8
                      }}
                      resizeMode="contain"
                    />
                    <Text className="text-white font-semibold text-lg">
                      Fazer Downgrade
                    </Text>
                  </TouchableOpacity>
                )}
                {canUpgrade && (
                  <TouchableOpacity
                    onPress={() => router.push('/seller-dashboard/pricing')}
                    className="bg-brand-500 rounded-xl p-4 flex-row items-center justify-center mb-3"
                  >
                    <Image
                      source={require("../../assets/Icons/Icones Principais/Avancar.webp")}
                      style={{ 
                        width: 20, 
                        height: 20,
                        tintColor: '#FFFFFF',
                        marginRight: 8
                      }}
                      resizeMode="contain"
                    />
                    <Text className="text-white font-semibold text-lg">
                      Fazer Upgrade
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            )}

            {/* Cancelar assinatura (se ativa e não é free) */}
            {isActive && planSlug !== 'free' && (
              <TouchableOpacity
                onPress={() => setShowCancelConfirmation(true)}
                className="bg-warning-500 rounded-xl p-4 flex-row items-center justify-center"
              >
                <Image
                  source={require("../../assets/Icons/Icones Principais/Fechar.webp")}
                  style={{ 
                    width: 24, 
                    height: 24,
                    tintColor: '#FFFFFF',
                    marginRight: 8
                  }}
                  resizeMode="contain"
                />
                <Text className="text-white font-semibold text-lg">
                  Cancelar Assinatura
                </Text>
              </TouchableOpacity>
            )}

            {/* Upgrade (se free) */}
            {planSlug === 'free' && (
              <TouchableOpacity
                onPress={() => router.push('/seller-dashboard/pricing')}
                className="bg-brand-500 rounded-xl p-4 flex-row items-center justify-center"
              >
                <Image
                  source={require("../../assets/Icons/Icones Principais/Avancar.webp")}
                  style={{ 
                    width: 20, 
                    height: 20,
                    tintColor: '#FFFFFF',
                    marginRight: 8
                  }}
                  resizeMode="contain"
                />
                <Text className="text-white font-semibold text-lg">
                  Fazer Upgrade
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Opções de Downgrade */}
        {showDowngradeOptions && availableDowngrades.length > 0 && (
          <View className="px-4 mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Escolher Plano
            </Text>
            
            {availableDowngrades.map((plan) => {
              const downgradePlanInfo = getPlanInfo(plan.slug);
              return (
                <TouchableOpacity
                  key={plan.id}
                  onPress={() => handleDowngrade(plan.slug)}
                  className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100 mb-3"
                >
                    <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <View className={`w-10 h-10 ${downgradePlanInfo.bgColor} rounded-lg items-center justify-center mr-3`}>
                        {plan.slug === 'premium' || plan.slug === 'pro' ? (
                          <Image
                            source={require("../../assets/Icons/Cadastro de Produto/Peca Unica.webp")}
                            style={{ 
                              width: 40, 
                              height: 40,
                              tintColor: '#F87B2B'
                            }}
                            resizeMode="contain"
                          />
                        ) : plan.slug === 'free' ? (
                          <Image
                            source={require("../../assets/Icons/Icones Principais/Presente.webp")}
                            style={{ 
                              width: 20, 
                              height: 20,
                              tintColor: '#737373'
                            }}
                            resizeMode="contain"
                          />
                        ) : (
                          <Ionicons 
                            name={downgradePlanInfo.icon} 
                            size={20} 
                            color={downgradePlanInfo.color.replace('text-', '#').replace('-600', '')} 
                          />
                        )}
                      </View>
                      <View>
                        <Text className={`text-lg font-bold ${downgradePlanInfo.color}`}>
                          {downgradePlanInfo.name}
                        </Text>
                        <Text className="text-text-secondary">
                          R$ {plan.price_monthly.toFixed(2)}/mês
                        </Text>
                      </View>
                    </View>
                    <Image
                      source={require("../../assets/Icons/Icones Principais/Avancar.webp")}
                      style={{ 
                        width: 16, 
                        height: 16,
                        tintColor: '#9CA3AF'
                      }}
                      resizeMode="contain"
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Histórico de Assinaturas */}
        {subscriptionHistory && subscriptionHistory.length > 0 && (
          <View className="px-4 mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Histórico
            </Text>
            
            {isLoadingHistory ? (
              <View className="bg-cardBg-primary rounded-xl p-4 items-center">
                <ActivityIndicator size="small" color="#E6A57E" />
                <Text className="mt-2 text-text-secondary">Carregando histórico...</Text>
              </View>
            ) : (
              <View className="space-y-3">
                {subscriptionHistory.map((subscription) => {
                  const historyPlanInfo = getPlanInfo(subscription.plan.slug);
                  return (
                    <View
                      key={subscription.id}
                      className="bg-cardBg-primary rounded-xl p-4 shadow-sm border border-neutral-100"
                    >
                      <View className="flex-row items-center justify-between mb-2">
                        <View className="flex-row items-center">
                          <View className={`w-8 h-8 ${historyPlanInfo.bgColor} rounded-lg items-center justify-center mr-3`}>
                            {subscription.plan.slug === 'premium' || subscription.plan.slug === 'pro' ? (
                              <Image
                                source={require("../../assets/Icons/Cadastro de Produto/Peca Unica.webp")}
                                style={{ 
                                  width: 32, 
                                  height: 32,
                                  tintColor: '#F87B2B'
                                }}
                                resizeMode="contain"
                              />
                            ) : subscription.plan.slug === 'free' ? (
                              <Image
                                source={require("../../assets/Icons/Icones Principais/Presente.webp")}
                                style={{ 
                                  width: 16, 
                                  height: 16,
                                  tintColor: '#737373'
                                }}
                                resizeMode="contain"
                              />
                            ) : (
                              <Ionicons 
                                name={historyPlanInfo.icon} 
                                size={16} 
                                color={historyPlanInfo.color.replace('text-', '#').replace('-600', '')} 
                              />
                            )}
                          </View>
                          <Text className={`font-bold ${historyPlanInfo.color}`}>
                            {historyPlanInfo.name}
                          </Text>
                        </View>
                        <Text className={`text-xs px-2 py-1 rounded-full ${
                          subscription.status === 'active' 
                            ? 'bg-success-100 text-success-800'
                            : subscription.status === 'cancelled'
                            ? 'bg-warning-100 text-warning-800'
                            : 'bg-neutral-100 text-neutral-600'
                        }`}>
                          {subscription.status === 'active' ? 'Ativa' : 
                           subscription.status === 'cancelled' ? 'Cancelada' : 
                           subscription.status}
                        </Text>
                      </View>
                      
                      <View className="flex-row justify-between text-sm">
                        <Text className="text-text-muted">
                          {new Date(subscription.created_at).toLocaleDateString('pt-BR')}
                        </Text>
                        {subscription.end_date && (
                          <Text className="text-text-muted">
                            até {new Date(subscription.end_date).toLocaleDateString('pt-BR')}
                          </Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {/* Informações de Suporte */}
        <View className="px-4 mb-6">
          <View className="bg-blue-50 rounded-xl p-4">
            <View className="flex-row items-center mb-2">
              <Image
                source={require("../../assets/Icons/Icones Principais/Help.webp")}
                style={{ 
                  width: 20, 
                  height: 20,
                  tintColor: '#3B82F6'
                }}
                resizeMode="contain"
              />
              <Text className="text-blue-800 font-semibold ml-2">
                Precisa de Ajuda?
              </Text>
            </View>
            <Text className="text-blue-700 text-sm">
              Se você tiver dúvidas sobre sua assinatura ou precisar de suporte, 
              entre em contato conosco através do chat de suporte.
            </Text>
          </View>
        </View>
      </ScrollView>
      
      {/* Notification Toast */}
      <NotificationToast
        visible={notification.show}
        type={notification.type}
        title={notification.title}
        message={notification.message}
        onClose={() => setNotification(prev => ({ ...prev, show: false }))}
      />
    </SafeLayout>
  );
}
