import React from 'react';
import { View, Text } from 'react-native';

interface QualityBadgeProps {
  qualityLevel: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
}

export const QualityBadge: React.FC<QualityBadgeProps> = ({ 
  qualityLevel, 
  size = 'medium' 
}) => {
  // Mapear níveis de qualidade para cores e estilos usando as cores centralizadas
  const getQualityConfig = (level: string) => {
    switch (level.toLowerCase()) {
      case 'luxo':
        return {
          backgroundColor: 'rgba(11, 31, 58, 0.85)', // #0b1f3a com 85% opacidade
          textColor: '#FFFFFF',
          text: 'LUXO'
        };
      case 'alta_qualidade':
        return {
          backgroundColor: 'rgba(17, 35, 0, 0.85)', // #112300 com 85% opacidade
          textColor: '#FFFFFF',
          text: 'ALTA QUALIDADE'
        };
      case 'premium':
        return {
          backgroundColor: 'rgba(197, 143, 92, 0.85)', // #c58f5c com 85% opacidade
          textColor: '#0A0A0A', // Preto escuro
          text: 'PREMIUM'
        };
      case 'qualidade':
        return {
          backgroundColor: '#a3b18a', // Verde oliva
          textColor: '#0A0A0A', // Preto escuro
          text: 'QUALIDADE'
        };
      case 'basico':
        return {
          backgroundColor: 'rgba(158, 158, 158, 0.85)', // #9e9e9e com 85% opacidade
          textColor: '#0A0A0A', // Preto escuro
          text: 'BÁSICO'
        };
      default:
        return {
          backgroundColor: 'rgba(158, 158, 158, 0.85)',
          textColor: '#FFFFFF',
          text: level.toUpperCase()
        };
    }
  };

  const config = getQualityConfig(qualityLevel);
  
  // Tamanhos responsivos - Menores e mais elegantes
  const sizeConfig = {
    small: {
      paddingHorizontal: 2,
      paddingVertical: 1,
      fontSize: 8,
      borderRadius: 4,
      minHeight: 14
    },
    medium: {
      paddingHorizontal: 3,
      paddingVertical: 2,
      fontSize: 9,
      borderRadius: 6,
      minHeight: 16
    },
    large: {
      paddingHorizontal: 4,
      paddingVertical: 3,
      fontSize: 10,
      borderRadius: 8,
      minHeight: 18
    },
    xlarge: {
      paddingHorizontal: 6,
      paddingVertical: 4,
      fontSize: 14,
      borderRadius: 12,
      minHeight: 24
    }
  };

  const currentSize = sizeConfig[size];

  return (
    <View
      style={{
        backgroundColor: config.backgroundColor,
        paddingHorizontal: currentSize.paddingHorizontal,
        paddingVertical: currentSize.paddingVertical,
        borderRadius: currentSize.borderRadius,
        minHeight: currentSize.minHeight,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.15,
        shadowRadius: 1,
        elevation: 1,
        // Layout responsivo
        maxWidth: '100%',
        flexShrink: 1,
      }}
    >
      <Text 
        style={{ 
          color: config.textColor, 
          fontSize: currentSize.fontSize,
          fontWeight: 'bold',
          textAlign: 'center',
          letterSpacing: 0.2,
          // Layout responsivo para texto
          flexShrink: 1,
          numberOfLines: 1,
        }}
        numberOfLines={1}
        adjustsFontSizeToFit={true}
        minimumFontScale={0.7}
      >
        {config.text}
      </Text>
    </View>
  );
};


