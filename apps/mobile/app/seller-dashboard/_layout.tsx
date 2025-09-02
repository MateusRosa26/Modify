import React from 'react';
import { Stack } from 'expo-router';
import { View, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';

// Componente de navbar customizada
function CustomNavbar() {
  const router = useRouter();
  const pathname = usePathname();

  const tabs = [
    { name: 'index', title: 'Dashboard', icon: 'home-outline', path: '/seller-dashboard' },
    { name: 'products', title: 'Produtos', icon: 'cube-outline', path: '/seller-dashboard/products' },
    { name: 'pricing', title: 'Planos', icon: 'card-outline', path: '/seller-dashboard/pricing' },
    { name: 'guide', title: 'Guia', icon: 'book-outline', path: '/seller-dashboard/guide' },
    { name: 'analytics', title: 'Analytics', icon: 'analytics-outline', path: '/seller-dashboard/analytics' },
  ];

  return (
    <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-neutral-200 px-4 py-2">
      <View className="flex-row justify-around items-center">
        {tabs.map((tab) => {
          const isActive = pathname === tab.path;
          return (
            <TouchableOpacity
              key={tab.name}
              onPress={() => router.push(tab.path)}
              className="items-center py-2"
            >
              <Ionicons
                name={tab.icon as any}
                size={24}
                color={isActive ? '#E6A57E' : '#6B7280'}
              />
              <Text
                className={`text-xs font-medium mt-1 ${
                  isActive ? 'text-brand-400' : 'text-neutral-500'
                }`}
              >
                {tab.title}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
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