import React from 'react';
import { View, Text } from 'react-native';

interface QualityBadgeProps {
  qualityLevel: string;
  size?: 'small' | 'medium' | 'large';
}

export const QualityBadge: React.FC<QualityBadgeProps> = ({ 
  qualityLevel, 
  size = 'medium' 
}) => {
  // Mapear níveis de qualidade para cores e estilos
  const getQualityConfig = (level: string) => {
    switch (level.toLowerCase()) {
      case 'luxo':
        return {
          backgroundColor: '#8B5CF6', // Purple
          textColor: '#FFFFFF',
          text: 'LUXO',
          icon: '👑'
        };
      case 'alta_qualidade':
      case 'premium':
        return {
          backgroundColor: '#F59E0B', // Amber
          textColor: '#FFFFFF',
          text: 'PREMIUM',
          icon: '⭐'
        };
      case 'qualidade':
        return {
          backgroundColor: '#10B981', // Emerald
          textColor: '#FFFFFF',
          text: 'QUALIDADE',
          icon: '✨'
        };
      case 'basico':
        return {
          backgroundColor: '#6B7280', // Gray
          textColor: '#FFFFFF',
          text: 'BÁSICO',
          icon: '📦'
        };
      default:
        return {
          backgroundColor: '#6B7280',
          textColor: '#FFFFFF',
          text: level.toUpperCase(),
          icon: '📦'
        };
    }
  };

  const config = getQualityConfig(qualityLevel);
  
  // Tamanhos responsivos
  const sizeConfig = {
    small: {
      paddingHorizontal: 6,
      paddingVertical: 3,
      fontSize: 10,
      borderRadius: 8
    },
    medium: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      fontSize: 11,
      borderRadius: 10
    },
    large: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      fontSize: 12,
      borderRadius: 12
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
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
      }}
    >
      <Text style={{ 
        color: config.textColor, 
        fontSize: currentSize.fontSize,
        fontWeight: 'bold',
        marginRight: 2
      }}>
        {config.icon}
      </Text>
      <Text style={{ 
        color: config.textColor, 
        fontSize: currentSize.fontSize,
        fontWeight: 'bold'
      }}>
        {config.text}
      </Text>
    </View>
  );
};


