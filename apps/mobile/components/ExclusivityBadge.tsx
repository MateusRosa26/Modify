import React from 'react';
import { View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

// Mapeamento dos tipos de exclusividade para cores
// Apenas unique_piece e upcycling são permitidos
const EXCLUSIVITY_STYLES = {
  unique_piece: '#F59E0B',       // Dourado - Raridade
  upcycling: '#10B981',          // Verde - Sustentável
} as const;

interface ExclusivityBadgeProps {
  type: keyof typeof EXCLUSIVITY_STYLES;
  size?: 'small' | 'medium' | 'large';
}

export const ExclusivityBadge: React.FC<ExclusivityBadgeProps> = ({ 
  type, 
  size = 'medium' 
}) => {
  // Definir tamanhos das bolinhas
  const sizeValues = {
    small: 12,
    medium: 16, 
    large: 20,
  };

  const color = EXCLUSIVITY_STYLES[type];
  const sizeValue = sizeValues[size];

  if (!color) {
    return null; // Não renderiza se tipo inválido
  }

  // Para upcycling, mostrar apenas o ícone de reciclagem verde (sem fundo)
  if (type === 'upcycling') {
    const iconSizes = {
      small: 14,
      medium: 16,
      large: 20,
    };

    return (
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        <MaterialIcons 
          name="recycling" 
          size={iconSizes[size]} 
          color="#10B981" // Verde sustentável
        />
      </View>
    );
  }

  // Para outros tipos, mostrar bolinha simples
  return (
    <View 
      style={{
        width: sizeValue,
        height: sizeValue,
        borderRadius: sizeValue / 2,
        backgroundColor: color,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
      }}
    />
  );
};

// Componente para múltiplos selos em um produto
interface ProductExclusivityBadgesProps {
  types: (keyof typeof EXCLUSIVITY_STYLES)[];
  size?: 'small' | 'medium' | 'large';
}

export const ProductExclusivityBadges: React.FC<ProductExclusivityBadgesProps> = ({ 
  types, 
  size = 'medium' 
}) => {
  if (!types || types.length === 0) {
    return null;
  }

  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {types.slice(0, 4).map((type, index) => (
        <ExclusivityBadge 
          key={`${type}-${index}`}
          type={type} 
          size={size}
        />
      ))}
    </View>
  );
};
