import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSellerProducts } from '../../hooks/products/seller-products';
import { useDiscounts } from '../../hooks/discounts/useDiscounts';
import { useQueryClient } from '@tanstack/react-query';

// Função helper para renderizar ícone com espessura aumentada
const renderBoldIconImage = (
  source: any,
  size: number,
  tintColor: string,
  isExtraBold: boolean = false
) => {
  // Offset maior para ícones que precisam de mais espessura
  const offset = isExtraBold ? 0.8 : 0.5;
  const offsets = [
    { x: 0, y: -offset }, // Norte
    { x: 0, y: offset },  // Sul
    { x: -offset, y: 0 }, // Oeste
    { x: offset, y: 0 },  // Leste
  ];
  
  return (
    <View style={{
      position: 'relative',
      width: size,
      height: size,
    }}>
      {/* Camadas de fundo para criar efeito de espessura - opacidade ajustada */}
      {offsets.map(({ x, y }, index) => (
        <Image
          key={`offset-${index}`}
          source={source}
          style={{
            position: 'absolute',
            width: size,
            height: size,
            left: x,
            top: y,
            tintColor: tintColor,
            opacity: isExtraBold ? 0.2 : 0.15, // Opacidade um pouco maior para mais espessura
          }}
          resizeMode="contain"
        />
      ))}
      {/* Camada principal */}
      <Image
        source={source}
        style={{
          position: 'absolute',
          width: size,
          height: size,
          tintColor: tintColor,
          opacity: 1,
        }}
        resizeMode="contain"
      />
    </View>
  );
};

interface DiscountListProps {
  onEditDiscount: (productId: string) => void;
  onRemoveDiscount: (productId: string) => void;
}

export function DiscountList({ onEditDiscount, onRemoveDiscount }: DiscountListProps) {
  const { products, isLoading, error, refetch } = useSellerProducts();
  const { removeDiscount, isRemovingDiscount, applyDiscount, isApplyingDiscount } = useDiscounts();
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const queryClient = useQueryClient();

  // Filtrar apenas produtos com desconto (sale_price não é NULL)
  const productsWithDiscount = products?.filter(product => 
    product.sale_price !== null && 
    product.sale_price !== undefined &&
    Number(product.sale_price) > 0 &&
    Number(product.sale_price) < Number(product.price)
  ) || [];

  console.log('🔍 DiscountList - products:', products?.length);
  console.log('🔍 DiscountList - productsWithDiscount:', productsWithDiscount.length);
  if (productsWithDiscount.length > 0) {
    console.log('🔍 DiscountList - First product with discount:', {
      id: productsWithDiscount[0].id,
      name: productsWithDiscount[0].name,
      sale_price: productsWithDiscount[0].sale_price,
      price: productsWithDiscount[0].price
    });
  }

  const handleRemoveDiscount = async (productId: string) => {
    try {
      await removeDiscount([productId]);
    } catch (error) {
      console.error('Erro ao remover desconto:', error);
    }
  };

  const handleStartEdit = (productId: string, currentValue: number) => {
    setEditingProductId(productId);
    setEditValue(currentValue.toString());
  };

  const handleSaveEdit = async (productId: string) => {
    if (!editValue || Number(editValue) <= 0) {
      Alert.alert('Erro', 'Digite um valor válido');
      return;
    }

    try {
      console.log('🔍 Salvando desconto:', { productId, value: editValue });
      
      const discountData = {
        type: 'percentage' as const,
        value: Number(editValue),
        products: [productId],
      };

      console.log('🔍 Dados do desconto:', discountData);
      await applyDiscount(discountData);
      
      console.log('✅ Desconto salvo com sucesso!');
      setEditingProductId(null);
      setEditValue('');
    } catch (error) {
      console.error('❌ Erro ao salvar desconto:', error);
      Alert.alert('Erro', 'Erro ao salvar desconto. Tente novamente.');
    }
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setEditValue('');
  };

  if (isLoading) {
    return (
      <View className="p-4 items-center">
        <Text className="text-text-secondary">Carregando descontos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="p-4 items-center">
        <Text className="text-error-500">Erro ao carregar descontos</Text>
      </View>
    );
  }

  if (productsWithDiscount.length === 0) {
    return (
      <View className="p-8 items-center">
        <Ionicons name="pricetag-outline" size={64} color="#9CA3AF" />
        <Text className="text-text-secondary text-lg mt-4 text-center">
          Nenhum desconto ativo
        </Text>
        <Text className="text-text-muted text-sm mt-2 text-center">
          Crie descontos para seus produtos e eles aparecerão aqui
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1">
      <View className="space-y-4">
        {productsWithDiscount.map((product) => {
          const discountPercentage = Math.round(((product.price - Number(product.sale_price)) / product.price) * 100);
          const discountAmount = product.price - Number(product.sale_price);
          
          return (
            <View key={product.id} className="bg-white rounded-xl p-4 border border-neutral-200 shadow-sm">
              <View className="flex-row items-start justify-between mb-3">
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-text-primary mb-1">
                    {product.name}
                  </Text>
                  <Text className="text-text-secondary text-sm">
                    {product.category?.name || 'Categoria'}
                  </Text>
                </View>
                
                {/* Tag de desconto */}
                <View className="bg-red-500 px-2 py-1 rounded-full">
                  <Text className="text-white text-xs font-bold">
                    -{discountPercentage}%
                  </Text>
                </View>
              </View>

              {/* Preços */}
              <View className="flex-row items-center mb-3">
                <Text className="text-success-600 font-bold text-lg">
                  R$ {Number(product.sale_price).toFixed(2).replace('.', ',')}
                </Text>
                <Text className="text-error-500 line-through ml-2">
                  R$ {product.price.toFixed(2).replace('.', ',')}
                </Text>
                <Text className="text-text-secondary text-sm ml-2">
                  (R$ {discountAmount.toFixed(2).replace('.', ',')} de desconto)
                </Text>
              </View>

              {/* Edição inline do desconto */}
              {editingProductId === product.id ? (
                <View className="bg-brand-50 rounded-lg p-4 mb-3">
                  <Text className="text-brand-700 font-medium mb-3">Editar Desconto (%)</Text>
                  <View className="flex-row items-center space-x-3">
                    <TextInput
                      className="flex-1 bg-white border border-brand-200 rounded-lg px-3 py-2 text-brand-900"
                      value={editValue}
                      onChangeText={setEditValue}
                      placeholder="Ex: 20"
                      keyboardType="numeric"
                      maxLength={3}
                    />
                    <TouchableOpacity
                      className="bg-brand-600 px-4 py-2 rounded-lg"
                      onPress={() => handleSaveEdit(product.id)}
                      disabled={isApplyingDiscount}
                    >
                      <Text className="text-white font-medium">
                        {isApplyingDiscount ? 'Salvando...' : 'Salvar'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className="bg-neutral-300 px-4 py-2 rounded-lg"
                      onPress={handleCancelEdit}
                    >
                      <Text className="text-neutral-700 font-medium">Cancelar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View className="bg-neutral-50 rounded-lg p-3 mb-3">
                  <View className="flex-row justify-between items-center mb-1">
                    <Text className="text-text-secondary text-sm">Desconto aplicado:</Text>
                    <Text className="text-text-primary font-semibold">
                      -{discountPercentage}%
                    </Text>
                  </View>
                  <View className="flex-row justify-between items-center mb-1">
                    <Text className="text-text-secondary text-sm">Valor economizado:</Text>
                    <Text className="text-success-600 font-semibold">
                      R$ {discountAmount.toFixed(2).replace('.', ',')}
                    </Text>
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-text-secondary text-sm">Preço final:</Text>
                    <Text className="text-success-600 font-bold">
                      R$ {Number(product.sale_price).toFixed(2).replace('.', ',')}
                    </Text>
                  </View>
                </View>
              )}

              {/* Ações */}
              <View className="flex-row space-x-3">
                {editingProductId === product.id ? null : (
                  <TouchableOpacity
                    onPress={() => handleStartEdit(product.id, discountPercentage)}
                    className="flex-1 bg-brand-100 px-4 py-2 rounded-lg flex-row items-center justify-center"
                  >
                    {renderBoldIconImage(
                      require('../../assets/Icons/Icones Principais/Editar.webp'),
                      24,
                      '#3B82F6',
                      true // isExtraBold = true para mais espessura
                    )}
                    <Text className="text-brand-600 font-medium ml-2">Editar %</Text>
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity
                  onPress={() => handleRemoveDiscount(product.id)}
                  disabled={isRemovingDiscount}
                  className="flex-1 bg-error-100 px-4 py-2 rounded-lg flex-row items-center justify-center"
                >
                  {renderBoldIconImage(
                    require('../../assets/Icons/Icones Principais/Lixeira.webp'),
                    20,
                    '#EF4444',
                    true // isExtraBold = true para mais espessura
                  )}
                  <Text className="text-error-600 font-medium ml-2">
                    {isRemovingDiscount ? 'Removendo...' : 'Remover'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>

    </ScrollView>
  );
}
