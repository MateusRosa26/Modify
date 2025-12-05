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
  
  // Tratamento seguro do hook
  let canAccessAnalyticsPro = false;
  let userType: string | null = null;
  
  try {
    const analyticsAccess = useAnalyticsAccess();
    canAccessAnalyticsPro = analyticsAccess?.canAccessAnalyticsPro ?? false;
    userType = analyticsAccess?.userType ?? null;
  } catch (error) {
    console.warn('Erro ao acessar useAnalyticsAccess:', error);
  }

  // Validação do pathname
  const currentPath = pathname || '/seller-dashboard';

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

  // Função para determinar se uma tab está ativa
  const isTabActive = (tabPath: string): boolean => {
    try {
      // Match exato - sempre ativa
      if (currentPath === tabPath) {
        return true;
      }
      
      // Para rotas aninhadas: verifica se o pathname começa com o path da tab + '/'
      // Exemplo: /seller-dashboard/products/123 deve ativar "Produtos"
      if (currentPath.startsWith(tabPath + '/')) {
        // Encontra todos os outros paths de tabs que são mais longos
        const longerPaths = tabs
          .filter(t => t.path !== tabPath && t.path.length > tabPath.length)
          .map(t => t.path);
        
        // Verifica se algum path mais longo também corresponde
        const hasLongerMatch = longerPaths.some(longerPath => 
          currentPath.startsWith(longerPath + '/') || currentPath === longerPath
        );
        
        // Esta tab está ativa apenas se não houver um path mais longo que também corresponde
        return !hasLongerMatch;
      }
      
      return false;
    } catch (error) {
      console.warn('Erro ao verificar se tab está ativa:', error);
      return false;
    }
  };

  // Função para navegar com tratamento de erros
  const handleNavigation = (path: string) => {
    try {
      if (path && typeof path === 'string') {
        router.push(path as any);
      }
    } catch (error) {
      console.error('Erro ao navegar:', error);
    }
  };

  return (
    <SafeAreaView edges={['bottom']} className="bg-background-surface">
      <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-primary-400 shadow-lg">
        {tabs.map((tab) => {
          // Lógica de detecção de tab ativa reativada
          const isActive = isTabActive(tab.path);
          const isDisabled = tab.disabled ?? false;
          const iconSize = tab.iconSize || 24;
          
          // Cor: terracota quando ativo, preto quando inativo
          const iconColor = isActive ? '#E6A57E' : (isDisabled ? '#9CA3AF' : '#000000');
          const textColorClass = isActive ? 'text-brand-400' : (isDisabled ? 'text-neutral-400' : 'text-black');
          
          return (
            <TouchableOpacity
              key={tab.name}
              onPress={() => !isDisabled && handleNavigation(tab.path)}
              className={`items-center py-2 ${isDisabled ? 'opacity-50' : ''}`}
              disabled={isDisabled}
              activeOpacity={0.7}
            >
              {tab.iconSvg ? (
                tab.boldIcon ? (
                  renderBoldIconImage(
                    tab.iconSvg,
                    iconSize,
                    iconColor
                  )
                ) : (
                  <SvgIcon
                    Svg={tab.iconSvg}
                    width={iconSize}
                    height={iconSize}
                    color={iconColor}
                  />
                )
              ) : tab.icon ? (
                <Ionicons
                  name={tab.icon as any}
                  size={iconSize}
                  color={iconColor}
                />
              ) : null}
              <Text
                className={`text-xs font-medium mt-1 ${textColorClass}`}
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