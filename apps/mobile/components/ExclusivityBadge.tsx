import React from 'react';
import { View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

// Mapeamento dos tipos de exclusividade para classes Tailwind
const EXCLUSIVITY_STYLES = {
  open_collection: 'bg-exclusivityBadge-common',    // Cinza - Coleção aberta
  on_demand: 'bg-exclusivityBadge-onDemand',        // Azul - Feito para você
  drop: 'bg-exclusivityBadge-limited',              // Vermelho - Limitado/urgente  
  unique_piece: 'bg-exclusivityBadge-unique',       // Dourado - Raridade
  upcycling: 'bg-exclusivityBadge-sustainable',     // Verde - Sustentável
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
  const sizeClasses = {
    small: 'w-3 h-3',
    medium: 'w-4 h-4', 
    large: 'w-5 h-5',
  };

  const styleClass = EXCLUSIVITY_STYLES[type];
  const sizeClass = sizeClasses[size];

  if (!styleClass) {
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
      <View className="items-center justify-center">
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
      className={`${styleClass} ${sizeClass} rounded-full border border-white/20 shadow-sm`}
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
    <View className="flex-row gap-1">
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
