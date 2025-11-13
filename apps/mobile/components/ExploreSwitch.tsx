import React from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';

interface ExploreSwitchProps {
  currentView: 'stores' | 'products';
  onViewChange?: (view: 'stores' | 'products') => void;
}

export function ExploreSwitch({ currentView, onViewChange }: ExploreSwitchProps) {
  const router = useRouter();
  const { width: screenWidth } = Dimensions.get('window');
  const baseFontSize = screenWidth * 0.04;

  const handleSwitch = (targetView: 'stores' | 'products') => {
    // Não fazer nada se já estiver na view selecionada
    if (currentView === targetView) return;
    
    // Se há callback, usar ele (para transição suave dentro do mesmo componente)
    if (onViewChange) {
      onViewChange(targetView);
    } else {
      // Fallback para navegação tradicional
      if (targetView === 'products') {
        router.replace('/explore/products');
      } else {
        router.replace('/stores');
      }
    }
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: '#F5F5F5', // neutral-100
        borderRadius: screenWidth * 0.1,
        padding: 4,
        marginTop: screenWidth * 0.02,
        marginBottom: screenWidth * 0.01,
      }}
    >
      <TouchableOpacity
        onPress={() => handleSwitch('stores')}
        style={{
          flex: 1,
          paddingVertical: screenWidth * 0.02,
          paddingHorizontal: screenWidth * 0.04,
          borderRadius: screenWidth * 0.08,
          backgroundColor: currentView === 'stores' ? '#3B82F6' : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        activeOpacity={0.7}
      >
        <Text
          style={{
            fontSize: baseFontSize * 0.85,
            fontWeight: '600',
            color: currentView === 'stores' ? '#FFFFFF' : '#404040',
          }}
        >
          Lojas
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => handleSwitch('products')}
        style={{
          flex: 1,
          paddingVertical: screenWidth * 0.02,
          paddingHorizontal: screenWidth * 0.04,
          borderRadius: screenWidth * 0.08,
          backgroundColor: currentView === 'products' ? '#3B82F6' : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        activeOpacity={0.7}
      >
        <Text
          style={{
            fontSize: baseFontSize * 0.85,
            fontWeight: '600',
            color: currentView === 'products' ? '#FFFFFF' : '#404040',
          }}
        >
          Produtos
        </Text>
      </TouchableOpacity>
    </View>
  );
}

