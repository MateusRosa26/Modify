// Switch para alternar entre produtos e lojas na wishlist
// Baseado no design do switch mensal/anual existente
import React from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { WishlistTypeSwitchProps } from '../types/wishlist';

const { width } = Dimensions.get('window');

export const WishlistTypeSwitch: React.FC<WishlistTypeSwitchProps> = ({
  selectedType,
  onTypeChange
}) => {
  // Calcula offset responsivo para alinhar com o título centralizado
  // Compensa o botão de voltar e ajusta para alinhar com o título
  const offset = (24) * (width / 375); // Ajusta o offset para alinhar com o título
  
  return (
    <View 
      className="flex-row items-center mb-6"
      style={{
        alignSelf: 'center',
        marginLeft: -offset
      }}
    >
      <Text className={`text-lg ${selectedType === 'product' ? 'text-text-primary' : 'text-text-muted'}`}>
        Produtos
      </Text>
      <TouchableOpacity
        onPress={() => onTypeChange(selectedType === 'product' ? 'store' : 'product')}
        className={`mx-4 rounded-full p-1 w-16 h-8 ${
          selectedType === 'store' ? 'bg-brand-400' : 'bg-neutral-200'
        }`}
      >
        <View
          className="w-6 h-6 bg-background-surface rounded-full shadow-sm"
          style={{
            marginLeft: selectedType === 'store' ? 28 : 0
          }}
        />
      </TouchableOpacity>
      <Text className={`text-lg ${selectedType === 'store' ? 'text-text-primary' : 'text-text-muted'}`}>
        Lojas
      </Text>
    </View>
  );
};
