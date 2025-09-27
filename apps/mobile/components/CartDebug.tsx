import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useCart } from '../hooks/use-cart';

export const CartDebug: React.FC = () => {
  const { items, addItem, getTotalItems, getTotalPrice } = useCart();

  const testAddItem = async () => {
    try {
      await addItem({
        productId: '847fc204-e81a-4ab0-91bb-78eaddb403e1',
        name: 'Produto Teste',
        price: 99.99,
        quantity: 1,
        size: 'M', // Nome real do tamanho
        color: 'azul' // Nome real da cor
      });
      console.log('✅ Test item added successfully');
    } catch (error) {
      console.error('❌ Failed to add test item:', error);
    }
  };

  return (
    <View className="p-4 bg-background-subtle m-4 rounded-lg border border-neutral-200">
      <Text className="text-lg font-bold mb-2 text-text-primary">Cart Debug</Text>
      <Text className="mb-2 text-text-secondary">Items: {getTotalItems()}</Text>
      <Text className="mb-2 text-text-secondary">Total: R$ {getTotalPrice().toFixed(2)}</Text>
      <Text className="mb-4 text-text-secondary">Items in cart: {items.length}</Text>
      
      <TouchableOpacity
        onPress={testAddItem}
        className="bg-brand-500 p-3 rounded-lg"
      >
        <Text className="text-white text-center font-medium">Test Add Item</Text>
      </TouchableOpacity>
      
      {items.map((item, index) => (
        <View key={index} className="mt-2 p-2 bg-background-surface rounded border border-neutral-200">
          <Text className="font-semibold text-text-primary">{item.name}</Text>
          <Text className="text-text-secondary">Price: R$ {item.price}</Text>
          <Text className="text-text-secondary">Qty: {item.quantity}</Text>
          <Text className="text-text-secondary">Size: {item.size || 'N/A'}</Text>
          <Text className="text-text-secondary">Color: {item.color || 'N/A'}</Text>
        </View>
      ))}
    </View>
  );
};
