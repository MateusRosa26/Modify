import React from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { height: screenHeight } = Dimensions.get('window');

interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  image?: string;
  isAvailable: boolean;
  availabilityReason?: string;
  reservationId?: string;
  addedAt: string;
}

interface CartItemDetailsProps {
  visible: boolean;
  item: CartItem | null;
  onClose: () => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
}

export const CartItemDetails: React.FC<CartItemDetailsProps> = ({
  visible,
  item,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
}) => {
  if (!item) return null;

  const handleQuantityChange = (newQuantity: number) => {
    // Garantir que a quantidade mínima é 1
    if (newQuantity < 1) {
      return;
    }
    onUpdateQuantity(item.id, newQuantity);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-background-subtle">
        {/* Header */}
        <View className="flex-row items-center justify-between p-4 bg-background-surface border-b border-neutral-200">
          <TouchableOpacity onPress={onClose} className="p-2">
            <Ionicons name="close" size={24} color="#404040" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-text-primary">Detalhes do Item</Text>
          <View className="w-10" />
        </View>

        <ScrollView 
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 0 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Product Image */}
          {item.image && (
            <View className="aspect-square bg-background-surface">
              <Image
                source={{ uri: item.image }}
                className="w-full h-full"
                resizeMode="cover"
              />
            </View>
          )}

          {/* Product Info */}
          <View className="px-5 py-5 bg-background-surface">
            <Text 
              className="text-xl font-bold text-text-primary mb-3"
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {item.name}
            </Text>
            
            <View className="flex-row items-center justify-between mb-5">
              <Text className="text-2xl font-bold text-brand-500">
                R$ {item.price.toFixed(2)}
              </Text>
              <View className={`px-3 py-1.5 rounded-full ${
                item.isAvailable 
                  ? 'bg-accent-100' 
                  : 'bg-red-100'
              }`}>
                <Text className={`text-sm font-medium ${
                  item.isAvailable 
                    ? 'text-accent-700' 
                    : 'text-red-700'
                }`}>
                  {item.isAvailable ? 'Disponível' : 'Indisponível'}
                </Text>
              </View>
            </View>

            {/* Product Details */}
            <View className="space-y-4">
              {item.size && (
                <View className="flex-row items-center">
                  <Text className="text-text-secondary w-24 mr-2">Tamanho:</Text>
                  <Text 
                    className="text-text-primary font-medium flex-1"
                    numberOfLines={1}
                  >
                    {item.size}
                  </Text>
                </View>
              )}
              
              {item.color && (
                <View className="flex-row items-center">
                  <Text className="text-text-secondary w-24 mr-2">Cor:</Text>
                  <Text 
                    className="text-text-primary font-medium flex-1"
                    numberOfLines={1}
                  >
                    {item.color}
                  </Text>
                </View>
              )}
              
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text 
                  className="text-text-secondary" 
                  style={{ width: 90, flexShrink: 0 }}
                  numberOfLines={1}
                >
                  Quantidade:
                </Text>
                <View 
                  style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center',
                    flex: 1,
                    justifyContent: 'flex-start'
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      const newQuantity = item.quantity - 1;
                      if (newQuantity >= 1) {
                        handleQuantityChange(newQuantity);
                      }
                    }}
                    disabled={item.quantity <= 1}
                    activeOpacity={0.7}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: item.quantity <= 1 ? '#D1D1D1' : '#E5E5E5',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                      opacity: item.quantity <= 1 ? 0.5 : 1
                    }}
                  >
                    <Ionicons name="remove" size={16} color={item.quantity <= 1 ? "#808080" : "#404040"} />
                  </TouchableOpacity>
                  
                  <Text 
                    className="text-lg font-semibold text-text-primary"
                    style={{ 
                      minWidth: 40,
                      textAlign: 'center',
                      marginHorizontal: 12
                    }}
                    numberOfLines={1}
                  >
                    {item.quantity}
                  </Text>
                  
                  <TouchableOpacity
                    onPress={() => {
                      const newQuantity = item.quantity + 1;
                      handleQuantityChange(newQuantity);
                    }}
                    activeOpacity={0.7}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: '#E5E5E5',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Ionicons name="add" size={17} color="#404040" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Availability Status */}
            {!item.isAvailable && item.availabilityReason && (
              <View className="mt-5 p-3 bg-red-50 rounded-lg border border-red-200">
                <Text 
                  className="text-red-700 text-sm"
                  numberOfLines={3}
                >
                  {item.availabilityReason}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Total Price */}
        <View className="px-4 pt-3 pb-2 bg-background-surface border-t border-neutral-200">
          <View className="flex-row items-center justify-between p-3 bg-neutral-50 rounded-lg">
            <Text className="text-lg font-semibold text-text-primary">
              Total do Item:
            </Text>
            <Text className="text-xl font-bold text-brand-500">
              R$ {(item.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View className="px-4 pb-4 bg-background-surface">
          <TouchableOpacity
            onPress={() => onRemoveItem(item.id)}
            className="w-full py-3 bg-red-500 rounded-lg items-center mb-3"
          >
            <Text className="text-white font-semibold">Remover do Carrinho</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={onClose}
            className="w-full py-3 bg-brand-500 rounded-lg items-center"
          >
            <Text className="text-white font-semibold">Fechar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
