import React, { useMemo } from 'react';
import { Stack, useRouter, useSegments, usePathname } from 'expo-router';
import { View, TouchableOpacity, Text, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAnalyticsAccess } from '../../hooks/use-analytics-access';

// Otimização: Carregar ícones uma vez fora do componente
const NAVBAR_ICONS = {
  cartao: require('../../assets/Icons/Icones Principais/Cartao.webp'),
  guia: require('../../assets/Icons/Icones Principais/Guia do app.webp'),
  analytics: require('../../assets/Icons/Icones Principais/Analytics.webp'),
} as const;

// Componente de navbar customizada
function CustomNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { canAccessAnalyticsPro, userType } = useAnalyticsAccess();

  const tabs = useMemo(() => [
    { name: 'index', title: 'Dashboard', icon: 'home-outline', iconImage: null, path: '/seller-dashboard' },
    { name: 'products', title: 'Produtos', icon: 'cube-outline', iconImage: null, path: '/seller-dashboard/products' },
    { name: 'pricing', title: 'Planos', icon: null, iconImage: NAVBAR_ICONS.cartao, path: '/seller-dashboard/pricing' },
    { name: 'guide', title: 'Guia', icon: null, iconImage: NAVBAR_ICONS.guia, path: '/seller-dashboard/guide' },
    // Botão Analytics sempre visível para sellers (estratégia de upsell)
    ...(userType === 'SELLER' ? [{
      name: 'analytics', 
      title: 'Analytics', 
      icon: null,
      iconImage: NAVBAR_ICONS.analytics,
      path: '/seller-dashboard/analytics',
      disabled: !canAccessAnalyticsPro // Apenas PRO pode acessar
    }] : []),
  ], [userType, canAccessAnalyticsPro]);

  // Rota oculta para descontos (não aparece na navbar)
  const hiddenRoutes = [
    { name: 'products-discounts', path: '/seller-dashboard/products/discounts' }
  ];

  return (
    <SafeAreaView edges={['bottom']} className="bg-background-surface">
      <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-primary-400 shadow-lg">
        {tabs.map((tab) => {
          const isActive = pathname === tab.path;
          const isDisabled = tab.disabled;
          
          return (
            <TouchableOpacity
              key={tab.name}
              onPress={() => !isDisabled && router.push(tab.path)}
              className={`items-center py-2 ${isDisabled ? 'opacity-50' : ''}`}
              disabled={isDisabled}
            >
              {tab.iconImage ? (
                <Image
                  source={tab.iconImage}
                  style={{ 
                    width: 24, 
                    height: 24,
                    tintColor: isActive ? '#E6A57E' : isDisabled ? '#9CA3AF' : '#6B7280'
                  }}
                  resizeMode="contain"
                />
              ) : (
                <Ionicons
                  name={tab.icon as any}
                  size={24}
                  color={isActive ? '#E6A57E' : isDisabled ? '#9CA3AF' : '#6B7280'}
                />
              )}
              <Text
                className={`text-xs font-medium mt-1 ${
                  isActive ? 'text-brand-400' : isDisabled ? 'text-neutral-400' : 'text-neutral-500'
                }`}
              >
                {tab.title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export default function SellerDashboardLayout() {
  return (
    <View className="flex-1">
      <Stack screenOptions={{ headerShown: false }}>
        {/* Todas as rotas funcionais */}
        <Stack.Screen name="index" />
        <Stack.Screen name="products" />
        <Stack.Screen name="pricing" />
        <Stack.Screen name="guide" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="personal-data" />
        <Stack.Screen name="analytics" />
        <Stack.Screen name="chat" />
        <Stack.Screen name="reviews" />
        <Stack.Screen name="orders" />
        <Stack.Screen name="products/add" />
        <Stack.Screen name="products/[id]" />
        <Stack.Screen name="products/discounts" />
        <Stack.Screen name="subscription-management" />
        <Stack.Screen name="store-sections" />
        <Stack.Screen name="store-sections/[id]" />
      </Stack>
      
      {/* Navbar customizada */}
      <CustomNavbar />
    </View>
  );
} 