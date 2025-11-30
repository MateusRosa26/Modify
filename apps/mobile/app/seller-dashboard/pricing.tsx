import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Dimensions, FlatList } from 'react-native';
import { SafeLayout } from '../../components/SafeLayout';
import { useRouter } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { useSubscriptionPlans, SubscriptionPlan } from '../../hooks/use-subscription-plans';
import { useAuthSupabase } from '../../hooks/use-auth-supabase';
import { supabase } from '../../lib/supabase';
import EmailService from '../../utils/email/EmailService';

export default function SellerPricingScreen() {
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const { data: plans, isLoading, error } = useSubscriptionPlans();
  const { user } = useAuthSupabase();
  
  const { width: screenWidth } = Dimensions.get('window');
  const cardWidth = screenWidth * 0.75; // 75% da largura da tela (mais fino)
  const cardSpacing = 20;
  const flatListRef = useRef<FlatList>(null);

  // Debug: Log dos planos recebidos
  React.useEffect(() => {
    if (plans && plans.length > 0) {
      console.log('🎯 Planos recebidos na tela:', plans);
      plans.forEach(plan => {
        console.log(`📱 ${plan.name}: Mensal R$ ${plan.price_monthly}, Anual R$ ${plan.price_yearly}`);
      });
    }
  }, [plans]);

  const handlePlanSelect = async (plan: SubscriptionPlan) => {
    if (plan.slug === 'free') {
      Alert.alert('Plano Free', 'Você já está no plano gratuito!');
      return;
    }

    if (!user) {
      Alert.alert('Erro', 'Você precisa estar autenticado para solicitar um plano.');
      return;
    }

    setIsSendingEmail(true);

    try {
      // Buscar dados do vendedor
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('email, first_name, last_name, phone')
        .eq('id', user.id)
        .single();

      if (userError || !userData) {
        throw new Error('Erro ao buscar dados do vendedor');
      }

      // Montar nome completo
      const sellerName = userData.first_name && userData.last_name
        ? `${userData.first_name} ${userData.last_name}`
        : userData.first_name || userData.last_name || 'Vendedor';

      // Preparar dados do plano
      const price = (selectedPeriod === 'monthly' ? plan.price_monthly : plan.price_yearly).toFixed(2);
      const periodLabel = selectedPeriod === 'monthly' ? 'Mensal' : 'Anual';

      // Enviar email
      const emailService = EmailService.getInstance();
      const emailSent = await emailService.sendPlanRequestEmail({
        planName: plan.name,
        planSlug: plan.slug,
        period: selectedPeriod,
        price: `R$ ${price} (${periodLabel})`,
        sellerName,
        sellerEmail: userData.email || '',
        sellerPhone: userData.phone || 'Não informado',
      });

      if (emailSent) {
        Alert.alert(
          'Solicitação Enviada!',
          `Sua solicitação para o plano ${plan.name} foi enviada com sucesso. Entraremos em contato em breve!`,
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } else {
        throw new Error('Falha ao enviar email');
      }
    } catch (error) {
      console.error('Erro ao solicitar plano:', error);
      Alert.alert(
        'Erro',
        'Não foi possível enviar sua solicitação. Por favor, tente novamente mais tarde.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsSendingEmail(false);
    }
  };

  const togglePeriod = () => {
    setSelectedPeriod(prev => prev === 'monthly' ? 'yearly' : 'monthly');
  };



  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  if (isLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center bg-background-DEFAULT">
          <Text className="text-text-primary text-lg">Carregando planos...</Text>
        </View>
      </SafeLayout>
    );
  }

  if (error) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center bg-background-DEFAULT px-4">
          <Text className="text-error-500 text-lg text-center mb-4">
            Erro ao carregar planos: {error.message}
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-brand-400 px-4 py-2 rounded-lg"
          >
            <Text className="text-cta-contrast font-medium">Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout>
      <ScrollView className="flex-1 bg-background-DEFAULT" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-background-surface px-6 py-8">
          <Text className="text-3xl font-bold text-text-primary text-center mb-2">
            Escolha seu Plano
          </Text>
          <Text className="text-lg text-text-secondary text-center mb-6">
            Desbloqueie todo o potencial do Modify
          </Text>

          {/* Toggle Mensal/Anual */}
          <View className="flex-row items-center justify-center mb-8">
            <Text className={`text-lg ${selectedPeriod === 'monthly' ? 'text-text-primary' : 'text-text-muted'}`}>
              Mensal
            </Text>
            <TouchableOpacity
              onPress={togglePeriod}
              className={`mx-4 rounded-full p-1 w-16 h-8 ${
                selectedPeriod === 'yearly' ? 'bg-brand-400' : 'bg-neutral-200'
              }`}
            >
              <View
                className="w-6 h-6 bg-background-surface rounded-full shadow-sm"
                style={{
                  marginLeft: selectedPeriod === 'yearly' ? 28 : 0
                }}
              />
            </TouchableOpacity>
            <View className="flex-row items-center">
              <Text className={`text-lg ${selectedPeriod === 'yearly' ? 'text-text-primary' : 'text-text-muted'}`}>
                Anual
              </Text>
              {selectedPeriod === 'yearly' && (
                <View className="ml-2 bg-success-100 px-2 py-1 rounded-full">
                  <Text className="text-xs text-success-800 font-medium">
                    -15%
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>



        {/* Indicadores de Página */}
        <View className="flex-row justify-center items-center mt-6 mb-6">
          {plans?.map((_, index) => (
            <View
              key={index}
              className={`w-3 h-3 rounded-full mx-2 ${
                index === currentIndex ? 'bg-brand-400' : 'bg-neutral-300'
              }`}
              style={{
                opacity: index === currentIndex ? 1 : 0.4,
              }}
            />
          ))}
        </View>

        {/* Carrossel de Planos */}
        <View className="mb-6 pt-4" style={{ minHeight: 600 }}>
          <FlatList
            ref={flatListRef}
            data={plans}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            snapToInterval={cardWidth + cardSpacing}
            decelerationRate="fast"
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
            keyExtractor={(item) => item.id}
            renderItem={({ item: plan }) => (
            <View style={{ width: cardWidth, marginRight: cardSpacing }}>
              <View className={`bg-background-surface rounded-2xl p-8 shadow-lg border-2 ${
                plan.is_popular ? 'border-brand-400' : 'border-neutral-100'
              }`} style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.12,
                shadowRadius: 16,
                elevation: 8,
                minHeight: 575, // Altura do card
              }}>
                                 {/* Badge Popular */}
                 {plan.is_popular && (
                   <View className="absolute -top-3 left-0 right-0 z-10">
                     <View 
                       className="bg-brand-400 rounded-full shadow-lg mx-auto w-fit"
                       style={{
                         paddingHorizontal: screenWidth * 0.035, // Reduzido de 4% para 3.5%
                         paddingVertical: screenWidth * 0.012   // Reduzido de 1.5% para 1.2%
                       }}
                     >
                       <Text 
                         className="text-cta-contrast font-semibold text-center"
                         style={{ 
                           fontSize: screenWidth * 0.027, // Reduzido de 3% para 2.7%
                           paddingTop: 4 // Abaixa o texto dentro do container
                         }}
                       >
                         Mais Popular
                       </Text>
                     </View>
                   </View>
                 )}

                {/* Badge de taxa - dentro do card */}
                {plan.slug === 'free' && (
                  <View className="absolute top-4 right-4 z-10">
                    <View 
                      className="bg-brand-400 rounded-full shadow-sm"
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6
                      }}
                    >
                      <Text 
                        className="text-cta-contrast font-semibold text-center text-xs"
                      >
                        15% DE TAXA
                      </Text>
                    </View>
                  </View>
                )}
                {plan.slug === 'plus' && (
                  <View className="absolute top-4 right-4 z-10">
                    <View 
                      className="bg-brand-400 rounded-full shadow-sm"
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6
                      }}
                    >
                      <Text 
                        className="text-cta-contrast font-semibold text-center text-xs"
                      >
                        12% DE TAXA
                      </Text>
                    </View>
                  </View>
                )}
                {(plan.slug === 'pro' || plan.slug === 'premium') && (
                  <View className="absolute top-4 right-4 z-10">
                    <View 
                      className="bg-brand-400 rounded-full shadow-sm"
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 6
                      }}
                    >
                      <Text 
                        className="text-cta-contrast font-semibold text-center text-xs"
                      >
                        10% DE TAXA
                      </Text>
                    </View>
                  </View>
                )}

                {/* Header do Plano */}
                <View className="text-center mb-4" style={{ marginTop: 20 }}>
                  <Text 
                    className="font-bold text-text-primary mb-2 text-center"
                    style={{ fontSize: 28 }}
                  >
                    {plan.slug === 'free' ? 'FREE' : plan.name.toUpperCase()}
                  </Text>
                  
                  {/* Texto introdutório para todos os planos */}
                  <Text 
                    className="text-text-secondary mb-4 text-center"
                    style={{ fontSize: 15 }}
                  >
                    {plan.slug === 'free' 
                      ? 'Descubra como a Modify pode ser o seu novo canal de vendas'
                      : plan.slug === 'plus'
                      ? 'Mais produtos na vitrine e mais vendas no carrinho'
                      : (plan.slug === 'pro' || plan.slug === 'premium')
                      ? 'O melhor da Modify com insights que viram ações e resultados'
                      : 'Máximo desempenho e recursos ilimitados para seu negócio'
                    }
                  </Text>
                </View>

                {/* Features */}
                <View className="mb-3 flex-1">
                  {(plan.slug === 'free' ? [
                    'Catálogo e perfil da marca',
                    'Pagamento e entrega integrados',
                    'Gestão de estoque',
                    'Dashboard com métricas básicas',
                    'Desconto em produtos',
                    'Tags visuais para destaque',
                    'Suporte',
                    'Até 20 produtos ativos*'
                  ] : plan.slug === 'plus' ? [
                    'Tudo do free+',
                    'Cupons e promoções',
                    'Suporte prioritário',
                    'Destaque elevado em buscas e seções',
                    'Até 50 produtos ativos'
                  ] : (plan.slug === 'pro' || plan.slug === 'premium') ? [
                    'Tudo do plus+',
                    'Dashboard com insights avançados',
                    'Marketing para clientes (push notification)',
                    'Superbanner rotativo na homepage',
                    'Posicionamento prioritário em toda plataforma',
                    'Onboarding 1:1',
                    'Produtos ativos ilimitados'
                  ] : plan.features).map((feature, index) => (
                    <View key={index} className="flex-row items-center mb-4">
                      <FontAwesome
                        name="check"
                        size={16}
                        color="#10B981" // success-500
                        className="mr-3"
                      />
                      <Text className="text-text-secondary flex-1">
                        {feature}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Preço - logo acima do botão para todos os planos */}
                <View style={{ marginBottom: 16 }}>
                  <View className="flex-row items-baseline justify-center">
                    <Text 
                      className="font-bold text-text-primary"
                      style={{ 
                        fontSize: screenWidth * 0.05, // 5% da largura da tela
                        lineHeight: screenWidth * 0.06 
                      }}
                    >
                      {plan.slug === 'free' 
                        ? 'R$0'
                        : plan.slug === 'plus'
                        ? `R$${(selectedPeriod === 'monthly' ? plan.price_monthly : plan.price_yearly).toFixed(2).replace('.', ',')}`
                        : (plan.slug === 'pro' || plan.slug === 'premium')
                        ? `R$${(selectedPeriod === 'monthly' ? plan.price_monthly : plan.price_yearly).toFixed(2).replace('.', ',')}`
                        : `R$ ${(selectedPeriod === 'monthly' ? plan.price_monthly : plan.price_yearly).toFixed(2)}`
                      }
                    </Text>
                    <Text className="text-lg text-text-muted ml-1">
                      /{plan.slug === 'free' ? 'MÊS' : plan.slug === 'plus' || plan.slug === 'pro' || plan.slug === 'premium' ? 'MÊS' : selectedPeriod === 'monthly' ? 'mês' : 'ano'}
                    </Text>
                  </View>
                  {/* Espaço fixo para economia anual - sempre mantém altura consistente */}
                  <View style={{ height: 28, marginTop: 8, justifyContent: 'center', alignItems: 'center' }}>
                    {selectedPeriod === 'yearly' && plan.slug !== 'free' ? (
                      <Text className="text-sm text-success-600 font-medium text-center">
                        Economia de R$ {((plan.price_monthly * 12) - plan.price_yearly).toFixed(2)} por ano
                      </Text>
                    ) : null}
                  </View>
                </View>

                {/* Botão */}
                <TouchableOpacity
                  onPress={() => handlePlanSelect(plan)}
                  className={`py-4 rounded-xl ${
                    plan.slug === 'free'
                      ? 'bg-neutral-200'
                      : 'bg-brand-400'
                  } ${isSendingEmail ? 'opacity-50' : ''}`}
                  disabled={plan.slug === 'free' || isSendingEmail} // Disable if already on free plan or sending email
                >
                  <Text
                    className={`text-center font-semibold text-lg ${
                      plan.slug === 'free' ? 'text-text-muted' : 'text-cta-contrast'
                    }`}
                  >
                    {isSendingEmail 
                      ? 'Enviando...' 
                      : plan.slug === 'free' 
                        ? 'Plano Atual' 
                        : 'Solicitar Plano'
                    }
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          />
        </View>
        
        {/* Padding extra no final para evitar corte */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeLayout>
  );
}
