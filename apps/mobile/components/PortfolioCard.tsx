import React from 'react';
import { View, Image, TouchableOpacity } from 'react-native';
import { PortfolioItem } from '../mock/types/seller';

interface Props {
  item: PortfolioItem;
  onPress?: () => void;
  width: number;
}

export const PortfolioCard: React.FC<Props> = ({ item, onPress, width }) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={{ width }} className="mr-4">
      <Image
        source={{ uri: item.image }}
        style={{ width: '100%', aspectRatio: 2/3 }}
        className="rounded-lg"
        resizeMode="cover"
      />
    </TouchableOpacity>
  );
}; 