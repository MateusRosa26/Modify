import React from 'react';
import { StatusBar } from 'expo-status-bar';

interface StatusBarConfigProps {
  style?: 'light' | 'dark' | 'auto';
  backgroundColor?: string;
}

export function StatusBarConfig({ 
  style = 'dark', 
  backgroundColor = 'transparent' 
}: StatusBarConfigProps) {
  return (
    <StatusBar 
      style={style} 
      backgroundColor={backgroundColor}
      translucent={true}
    />
  );
}
