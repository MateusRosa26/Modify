import React from 'react';
import { View, Text, Image } from 'react-native';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: 'small' | 'medium' | 'large' | number;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  avatarUrl,
  size = 'large',
  className = "",
}) => {
  console.log('🎭 UserAvatar renderizado - nome:', name, 'avatar:', avatarUrl);
  
  // Converter size string para número
  const getSize = (sizeInput: 'small' | 'medium' | 'large' | number) => {
    if (typeof sizeInput === 'number') return sizeInput;
    
    switch (sizeInput) {
      case 'small': return 40; // w-10 h-10
      case 'medium': return 64; // w-16 h-16  
      case 'large': return 96; // w-24 h-24
      default: return 96;
    }
  };

  const avatarSize = getSize(size);
  // Função para gerar iniciais do nome
  const getInitials = (fullName: string) => {
    console.log('🎭 UserAvatar - Nome recebido:', fullName);
    const names = fullName.trim().split(' ');
    if (names.length === 0 || !fullName.trim()) {
      console.log('🎭 UserAvatar - Nome vazio, usando "U"');
      return 'U';
    }
    if (names.length === 1) {
      const initial = names[0].charAt(0).toUpperCase();
      console.log('🎭 UserAvatar - Nome único, inicial:', initial);
      return initial;
    }
    const initials = `${names[0].charAt(0)}${names[names.length - 1].charAt(0)}`.toUpperCase();
    console.log('🎭 UserAvatar - Nome completo, iniciais:', initials);
    return initials;
  };

  // Função para gerar cor baseada no nome (determinística)
  const getAvatarColor = (fullName: string) => {
    const colors = [
      '#7A8450', // brand verde
      '#3B82F6', // azul
      '#EF4444', // vermelho
      '#F59E0B', // amarelo/laranja
      '#8B5CF6', // roxo
      '#10B981', // verde esmeralda
      '#F97316', // laranja
      '#6366F1', // índigo
    ];
    
    // Usar o hash do nome para escolher uma cor consistente
    let hash = 0;
    for (let i = 0; i < fullName.length; i++) {
      hash = fullName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  const initials = getInitials(name);
  const backgroundColor = getAvatarColor(name);

  console.log('🎭 UserAvatar - Iniciais:', initials, 'Cor:', backgroundColor, 'Tamanho:', avatarSize);

  // Se tem avatar, mostrar imagem
  if (avatarUrl && avatarUrl !== "https://via.placeholder.com/150") {
    console.log('🎭 UserAvatar - Renderizando imagem:', avatarUrl);
    return (
      <Image
        source={{ uri: avatarUrl }}
        style={{ width: avatarSize, height: avatarSize }}
        className={`rounded-full border-3 border-primary-500 ${className}`}
      />
    );
  }

  // Se não tem avatar, mostrar iniciais com cor de fundo
  console.log('🎭 UserAvatar - Renderizando iniciais:', initials);
  return (
    <View
      style={{ 
        width: avatarSize, 
        height: avatarSize, 
        backgroundColor 
      }}
      className={`rounded-full border-3 border-primary-500 items-center justify-center ${className}`}
    >
      <Text 
        style={{ 
          fontSize: avatarSize * 0.4, // 40% do tamanho do avatar
          color: 'white',
          fontWeight: 'bold'
        }}
      >
        {initials}
      </Text>
    </View>
  );
};
