import React from 'react';
import { Stack, useRouter, useSegments, usePathname } from 'expo-router';
import { View, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAnalyticsAccess } from '../../hooks/use-analytics-access';
import SvgIcon from '../../components/SvgIcon';
import TotalPedidosIcon from '../../assets/Icons/Dashboard/Total de pedidos.svg';
import CartaoIcon from '../../assets/Icons/Icones Principais/Cartao.svg';
import GuiaDoAppIcon from '../../assets/Icons/Icones Principais/Guia do app.svg';
import AnalyticsIcon from '../../assets/Icons/Icones Principais/Analytics.svg';

// Função helper para renderizar ícone SVG com espessura aumentada (otimizada para navbar)
const renderBoldIconImage = (
  SvgComponent: React.ComponentType<any>,
  size: number,
  tintColor: string
) => {
  return (
    <SvgIcon
      Svg={SvgComponent}
      width={size}
      height={size}
      color={tintColor}
    />
  );
};

// Componente de navbar customizada
function CustomNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { canAccessAnalyticsPro, userType } = useAnalyticsAccess();

  const tabs = [
    { 
      name: 'index', 
      title: 'Início', 
      icon: 'home-outline',
      path: '/seller-dashboard' 
    },
    { 
      name: 'products', 
      title: 'Produtos', 
      iconSvg: TotalPedidosIcon,
      path: '/seller-dashboard/products' 
    },
    { 
      name: 'pricing', 
      title: 'Planos', 
      iconSvg: CartaoIcon,
      iconSize: 28,
      boldIcon: true,
      path: '/seller-dashboard/pricing' 
    },
    { 
      name: 'guide', 
      title: 'Guia', 
      iconSvg: GuiaDoAppIcon,
      iconSize: 28,
      boldIcon: true,
      path: '/seller-dashboard/guide' 
    },
    // Botão Analytics sempre visível para sellers (estratégia de upsell)
    ...(userType === 'SELLER' ? [{
      name: 'analytics', 
      title: 'Analytics', 
      iconSvg: AnalyticsIcon,
      iconSize: 28,
      boldIcon: true,
      path: '/seller-dashboard/analytics',
      disabled: !canAccessAnalyticsPro // Apenas PRO pode acessar
    }] : []),
  ];

  // Rota oculta para descontos (não aparece na navbar)
  const hiddenRoutes = [
    { name: 'products-discounts', path: '/seller-dashboard/products/discounts' }
  ];

  return (
    <SafeAreaView edges={['bottom']} className="bg-background-surface">
      <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-primary-400 shadow-lg">
        {tabs.map((tab) => {
          // Lógica de detecção de rota ativa
          let isActive = false;
          if (pathname === tab.path) {
            // Match exato
            isActive = true;
          } else if (pathname.startsWith(tab.path + '/')) {
            // Para rotas aninhadas, verifica se não é outro path de tab
            // Ex: /seller-dashboard/analytics/periods/30d deve ativar Analytics
            // Mas /seller-dashboard/products não deve ativar Início
            const otherTabPaths = tabs
              .filter(t => t.path !== tab.path)
              .map(t => t.path);
            const isOtherTabPath = otherTabPaths.some(otherPath => 
              pathname === otherPath || pathname.startsWith(otherPath + '/')
            );
            // Só ativa se não for outro path de tab
            isActive = !isOtherTabPath;
          }
          
          const isDisabled = tab.disabled;
          const iconSize = tab.iconSize || 24;
          
          return (
            <TouchableOpacity
              key={tab.name}
              onPress={() => !isDisabled && router.push(tab.path)}
              className={`items-center py-2 ${isDisabled ? 'opacity-50' : ''}`}
              disabled={isDisabled}
            >
              {tab.iconSvg ? (
                tab.boldIcon ? (
                  renderBoldIconImage(
                    tab.iconSvg,
                    iconSize,
                    isActive ? '#E6A57E' : isDisabled ? '#9CA3AF' : '#6B7280'
                  )
                ) : (
                  <SvgIcon
                    Svg={tab.iconSvg}
                    width={iconSize}
                    height={iconSize}
                    color={isActive ? '#E6A57E' : isDisabled ? '#9CA3AF' : '#6B7280'}
                  />
                )
              ) : tab.icon ? (
                <Ionicons
                  name={tab.icon as any}
                  size={iconSize}
                  color={isActive ? '#E6A57E' : isDisabled ? '#9CA3AF' : '#6B7280'}
                />
              ) : null}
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