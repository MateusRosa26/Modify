import React from 'react';
import { View, ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SafeLayoutProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
  showTopPadding?: boolean;
}

export function SafeLayout({ 
  children, 
  className = "flex-1 bg-background", 
  showTopPadding = true,
  ...props 
}: SafeLayoutProps) {
  return (
    <SafeAreaView className={className} {...props}>
      {children}
    </SafeAreaView>
  );
}

// Componente para telas que precisam de padding horizontal consistente
export function ScreenContainer({ 
  children, 
  className = "flex-1", 
  paddingHorizontal = 18,
  ...props 
}: ViewProps & { paddingHorizontal?: number }) {
  return (
    <View 
      className={className} 
      style={{ paddingHorizontal }}
      {...props}
    >
      {children}
    </View>
  );
}
