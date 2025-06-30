import React from 'react';
import { View, Image, Text, TouchableOpacity } from 'react-native';
import { Product } from '../mock/types/seller';

interface Props {
  product: Product;
  onPress?: () => void;
  width: number;
}

export const ProductCard: React.FC<Props> = ({ product, onPress, width }) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={{ width }} className="mr-3">
      <Image source={{ uri: product.image }} style={{ width: '100%', aspectRatio: 1 }} className="rounded-lg mb-1" />
      <Text numberOfLines={1} className="text-sm text-gray-800">
        R$ {product.price.toFixed(2)}
      </Text>
    </TouchableOpacity>
  );
}; 