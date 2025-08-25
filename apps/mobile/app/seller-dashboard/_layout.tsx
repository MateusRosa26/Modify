import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function SellerDashboardLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#E6A57E',
        tabBarInactiveTintColor: '#6B7280',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          paddingBottom: 8,
          paddingTop: 8,
          height: 84,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 4,
        },
      }}
    >
      {/* Abas visíveis (apenas estas devem aparecer) */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="products/index"
        options={{
          title: 'Produtos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cube-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="guide"
        options={{
          title: 'Guia',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="library-outline" size={size} color={color} />
          ),
        }}
      />

      {/* Ocultar TODAS as outras rotas */}
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="settings/index" options={{ href: null }} />
      <Tabs.Screen name="analytics" options={{ href: null }} />
      <Tabs.Screen name="chat" options={{ href: null }} />
      <Tabs.Screen name="reviews" options={{ href: null }} />
      <Tabs.Screen name="orders" options={{ href: null }} />
      <Tabs.Screen name="orders/index" options={{ href: null }} />
      <Tabs.Screen name="orders/[id]" options={{ href: null }} />
      <Tabs.Screen name="products/add" options={{ href: null }} />
      <Tabs.Screen name="products/[id]" options={{ href: null }} />
      <Tabs.Screen name="products/[id]/index" options={{ href: null }} />
      <Tabs.Screen name="products/[id]/edit" options={{ href: null }} />
      <Tabs.Screen name="size-tables" options={{ href: null }} />
      <Tabs.Screen name="size-tables/index" options={{ href: null }} />
      <Tabs.Screen name="size-tables/add" options={{ href: null }} />
      <Tabs.Screen name="size-tables/add/index" options={{ href: null }} />
      <Tabs.Screen name="size-tables/[id]" options={{ href: null }} />
      <Tabs.Screen name="size-tables/[id]/edit" options={{ href: null }} />
      <Tabs.Screen name="size-tables/[id]/edit/index" options={{ href: null }} />
      <Tabs.Screen name="guide" options={{ href: null }} />
      <Tabs.Screen name="guide/index" options={{ href: null }} />

    </Tabs>
  );
} 