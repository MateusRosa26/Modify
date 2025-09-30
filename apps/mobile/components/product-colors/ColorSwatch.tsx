import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface ColorSwatchProps {
  color: {
    id: string;
    name: string;
    displayName: string;
    hexCode: string;
    category: 'standard' | 'custom' | 'product';
    isCustom: boolean;
    isAvailable: boolean;
    sellerId?: string;
  };
  isSelected: boolean;
  onSelect: (color: any) => void;
  showLabel?: boolean;
  showHexCode?: boolean;
  showCategory?: boolean;
  size?: 'small' | 'medium' | 'large';
  variant?: 'circle' | 'square' | 'rounded';
  showActions?: boolean;
  onEdit?: (color: any) => void;
  onDelete?: (color: any) => void;
  onToggleStatus?: (color: any) => void;
}

export default function ColorSwatch({
  color,
  isSelected,
  onSelect,
  showLabel = true,
  showHexCode = false,
  showCategory = false,
  size = 'medium',
  variant = 'circle',
  showActions = false,
  onEdit,
  onDelete,
  onToggleStatus
}: ColorSwatchProps) {
  
  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'w-8 h-8';
      case 'large':
        return 'w-16 h-16';
      default:
        return 'w-12 h-12';
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'square':
        return 'rounded-lg';
      case 'rounded':
        return 'rounded-xl';
      default:
        return 'rounded-full';
    }
  };

  const getCategoryColor = () => {
    switch (color.category) {
      case 'standard':
        return 'bg-info-100 text-info-700';
      case 'custom':
        return 'bg-brand-100 text-brand-700';
      case 'product':
        return 'bg-success-100 text-success-700';
      default:
        return 'bg-neutral-100 text-neutral-700';
    }
  };

  const getCategoryIcon = () => {
    switch (color.category) {
      case 'standard':
        return 'star';
      case 'custom':
        return 'create';
      case 'product':
        return 'cube';
      default:
        return 'color-palette';
    }
  };

  const getCategoryText = () => {
    switch (color.category) {
      case 'standard':
        return 'Padrão';
      case 'custom':
        return 'Custom';
      case 'product':
        return 'Produto';
      default:
        return 'Cor';
    }
  };

  return (
    <TouchableOpacity
      onPress={() => onSelect(color)}
      className={`relative ${getSizeClasses()} ${getVariantClasses()} border-2 ${
        isSelected ? 'border-cta' : 'border-neutral-200'
      } ${!color.isAvailable ? 'opacity-50' : ''}`}
      style={{ backgroundColor: color.hexCode }}
      disabled={!color.isAvailable}
    >
      {/* Overlay para indicar seleção */}
      {isSelected && (
        <View className="absolute inset-0 bg-black bg-opacity-20 items-center justify-center">
          <Ionicons name="checkmark" size={size === 'small' ? 12 : size === 'large' ? 24 : 16} color="white" />
        </View>
      )}

      {/* Indicador de indisponibilidade */}
      {!color.isAvailable && (
        <View className="absolute inset-0 bg-neutral-400 items-center justify-center">
          <Ionicons name="close" size={size === 'small' ? 8 : size === 'large' ? 16 : 12} color="white" />
        </View>
      )}

      {/* Label da cor */}
      {showLabel && (
        <View className="absolute -bottom-6 left-0 right-0">
          <Text 
            className="text-xs text-center font-medium text-text-primary"
            numberOfLines={1}
          >
            {color.displayName}
          </Text>
        </View>
      )}

      {/* Hex code */}
      {showHexCode && (
        <View className="absolute -bottom-8 left-0 right-0">
          <Text 
            className="text-xs text-center font-mono text-text-muted"
            numberOfLines={1}
          >
            {color.hexCode}
          </Text>
        </View>
      )}

      {/* Categoria */}
      {showCategory && (
        <View className="absolute -top-2 -right-2">
          <View className={`px-1 py-0.5 rounded-full ${getCategoryColor()}`}>
            <Ionicons 
              name={getCategoryIcon() as any} 
              size={8} 
              color="currentColor" 
            />
          </View>
        </View>
      )}

      {/* Ações (edit, delete, toggle) */}
      {showActions && (
        <View className="absolute -top-1 -right-1 flex-row space-x-1">
          {onEdit && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                onEdit(color);
              }}
              className="w-4 h-4 bg-info-500 rounded-full items-center justify-center"
            >
              <Ionicons name="create" size={8} color="white" />
            </TouchableOpacity>
          )}
          
          {onToggleStatus && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                onToggleStatus(color);
              }}
              className={`w-4 h-4 rounded-full items-center justify-center ${
                color.isAvailable ? 'bg-success-500' : 'bg-neutral-400'
              }`}
            >
              <Ionicons 
                name={color.isAvailable ? 'eye' : 'eye-off'} 
                size={8} 
                color="white" 
              />
            </TouchableOpacity>
          )}
          
          {onDelete && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                onDelete(color);
              }}
              className="w-4 h-4 bg-error-500 rounded-full items-center justify-center"
            >
              <Ionicons name="trash" size={8} color="white" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}
