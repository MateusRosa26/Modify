import React from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { View, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

// Componente de navbar customizada
function CustomNavbar() {
  const router = useRouter();
  const segments = useSegments();

  const tabs = [
    { name: 'index', title: 'Dashboard', icon: 'home-outline', path: '/seller-dashboard' },
    { name: 'products', title: 'Produtos', icon: 'cube-outline', path: '/seller-dashboard/products' },
    { name: 'pricing', title: 'Planos', icon: 'card-outline', path: '/seller-dashboard/pricing' },
    { name: 'guide', title: 'Guia', icon: 'book-outline', path: '/seller-dashboard/guide' },
    { name: 'analytics', title: 'Analytics', icon: 'analytics-outline', path: '/seller-dashboard/analytics' },
  ];

  return (
    <SafeAreaView edges={['bottom']} className="bg-background-surface">
      <View className="h-[68px] bg-background-surface flex-row items-center justify-around border-t border-primary-400 shadow-lg">
        {tabs.map((tab) => {
          const currentPath = segments.join('/');
          const isActive = currentPath === tab.name || (tab.name === 'index' && currentPath === 'seller-dashboard');
          
          if (isActive) {
            return (
              <View key={tab.name} className="items-center flex-1">
                <Text className="text-icon-primary">
                  <Ionicons
                    name={tab.icon as any}
                    size={26}
                    color="currentColor"
                  />
                </Text>
                <Text className="text-[11px] text-text-primary mt-[2px]">
                  {tab.title}
                </Text>
              </View>
            );
          }
          
          return (
            <TouchableOpacity
              key={tab.name}
              onPress={() => router.push(tab.path)}
              className="items-center flex-1"
            >
              <Text className="text-icon-secondary">
                <Ionicons
                  name={tab.icon as any}
                  size={26}
                  color="currentColor"
                />
              </Text>
              <Text className="text-[11px] text-text-secondary mt-[2px]">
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
        <Stack.Screen name="size-tables" />
      </Stack>
      
      {/* Navbar customizada */}
      <CustomNavbar />
    </View>
  );
} 