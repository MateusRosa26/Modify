import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ExploreSwitch } from '../ExploreSwitch';
import { SafeLayout } from '../SafeLayout';
import { ExploreStoresContent } from './ExploreStoresContent';
import { ExploreProductsContent } from './ExploreProductsContent';

interface ExploreContentProps {
  initialView?: 'stores' | 'products';
}

export function ExploreContent({ initialView = 'stores' }: ExploreContentProps) {
  const router = useRouter();
  const [currentView, setCurrentView] = useState<'stores' | 'products'>(initialView);
  
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const baseFontSize = screenWidth * 0.04;
  
  // Animações para transição suave do conteúdo
  const storesOpacity = useRef(new Animated.Value(initialView === 'stores' ? 1 : 0)).current;
  const productsOpacity = useRef(new Animated.Value(initialView === 'products' ? 1 : 0)).current;
  const storesTranslateX = useRef(new Animated.Value(initialView === 'stores' ? 0 : screenWidth)).current;
  const productsTranslateX = useRef(new Animated.Value(initialView === 'products' ? 0 : -screenWidth)).current;
  
  const handleViewChange = (newView: 'stores' | 'products') => {
    if (newView === currentView) return;
    
    // Determinar direção da animação
    const isMovingToProducts = newView === 'products';
    
    // Resetar posições antes de animar
    if (isMovingToProducts) {
      productsTranslateX.setValue(screenWidth);
      storesTranslateX.setValue(0);
    } else {
      storesTranslateX.setValue(-screenWidth);
      productsTranslateX.setValue(0);
    }
    
    // Animar transição com slide e fade
    Animated.parallel([
      // Fade out e slide out da view atual
      Animated.parallel([
        Animated.timing(
          currentView === 'stores' ? storesOpacity : productsOpacity,
          {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }
        ),
        Animated.timing(
          currentView === 'stores' ? storesTranslateX : productsTranslateX,
          {
            toValue: isMovingToProducts ? -screenWidth : screenWidth,
            duration: 200,
            useNativeDriver: true,
          }
        ),
      ]),
      // Fade in e slide in da nova view
      Animated.parallel([
        Animated.timing(
          newView === 'stores' ? storesOpacity : productsOpacity,
          {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }
        ),
        Animated.timing(
          newView === 'stores' ? storesTranslateX : productsTranslateX,
          {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }
        ),
      ]),
    ]).start();
    
    setCurrentView(newView);
  };

  return (
    <>
      <Stack.Screen 
        options={{
          headerShown: false,
        }}
      />
      <SafeLayout>
        <View className="flex-1 bg-background-DEFAULT">
          {/* Header fixo - sempre presente */}
          <View 
            className="bg-background-surface border-b border-neutral-200"
            style={{
              paddingTop: screenHeight * 0.04,
              paddingBottom: screenHeight * 0.02,
              paddingHorizontal: screenWidth * 0.04,
            }}
          >
            <View 
              className="flex-row items-center justify-between"
              style={{ marginBottom: screenHeight * 0.015 }}
            >
              <TouchableOpacity
                onPress={() => router.back()}
                style={{
                  padding: screenWidth * 0.02,
                  marginLeft: -screenWidth * 0.02,
                }}
              >
                <Ionicons 
                  name="arrow-back" 
                  size={screenWidth * 0.06} 
                  color="#404040" 
                />
              </TouchableOpacity>
              <View className="flex-1 items-center">
                <Text 
                  style={{
                    fontSize: baseFontSize * 1.8,
                    fontWeight: 'bold',
                    color: '#171717',
                  }}
                >
                  Explorar
                </Text>
              </View>
              <View style={{ width: screenWidth * 0.1 }} />
            </View>
            
            {/* Switch fixo - sempre presente */}
            <View style={{ paddingHorizontal: screenWidth * 0.04 }}>
              <ExploreSwitch 
                currentView={currentView}
                onViewChange={handleViewChange}
              />
            </View>
          </View>
          
          {/* Conteúdo animado - apenas filtros e lista mudam */}
          <View className="flex-1" style={{ overflow: 'hidden' }}>
            {/* Conteúdo de Lojas */}
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: storesOpacity,
                transform: [{ translateX: storesTranslateX }],
                zIndex: currentView === 'stores' ? 10 : 0,
              }}
              pointerEvents={currentView === 'stores' ? 'auto' : 'none'}
            >
              <ExploreStoresContent />
            </Animated.View>
            
            {/* Conteúdo de Produtos */}
            <Animated.View
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: productsOpacity,
                transform: [{ translateX: productsTranslateX }],
                zIndex: currentView === 'products' ? 10 : 0,
              }}
              pointerEvents={currentView === 'products' ? 'auto' : 'none'}
            >
              <ExploreProductsContent />
            </Animated.View>
          </View>
        </View>
      </SafeLayout>
    </>
  );
}

