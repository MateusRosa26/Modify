import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSellerProducts } from '../../../../hooks/use-seller-products';
import { Ionicons } from '@expo/vector-icons';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { 
    products, 
    isLoading, 
    error,
    deleteProductMutation 
  } = useSellerProducts();

  const product = products?.find(p => p.id === id);

  const handleEdit = () => {
    router.push(`/seller-dashboard/products/${id}/edit`);
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Produto',
      'Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeleting(true);
              await deleteProductMutation.mutateAsync(id);
              Alert.alert(
                'Sucesso!',
                'Produto excluído com sucesso!',
                [
                  {
                    text: 'OK',
                    onPress: () => router.push('/seller-dashboard/products/'),
                  },
                ]
              );
            } catch (error) {
              Alert.alert('Erro', 'Erro ao excluir produto. Tente novamente.');
              console.error('Erro ao excluir produto:', error);
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  const handleBack = () => {
    router.push('/seller-dashboard/products/');
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="large" color="currentColor" />
        <Text className="mt-4 text-text-secondary">Carregando produto...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View className="flex-1 bg-background justify-center items-center p-4">
        <Text className="text-error-500">
          <Ionicons name="alert-circle-outline" size={64} color="currentColor" />
        </Text>
        <Text className="text-xl font-semibold text-text-primary mt-4 mb-2">
          Produto não encontrado
        </Text>
        <Text className="text-text-secondary text-center mb-6">
          O produto que você está procurando não existe ou foi removido.
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/seller-dashboard/products/')}
          className="bg-cta px-6 py-3 rounded-lg"
        >
          <Text className="text-white font-semibold">Voltar aos Produtos</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-neutral-200 bg-cardBg-primary">
        <TouchableOpacity
          onPress={handleBack}
          className="flex-row items-center"
        >
          <Text className="text-icon-neutral">
            <Ionicons name="arrow-back" size={24} color="currentColor" />
          </Text>
          <Text className="ml-2 text-text-secondary font-medium">Voltar</Text>
        </TouchableOpacity>
        
        <Text className="text-lg font-semibold text-text-primary">
          Detalhes do Produto
        </Text>
        
        <View className="flex-row items-center space-x-2">
          <TouchableOpacity
            onPress={handleEdit}
            className="p-2"
          >
            <Text className="text-success-500">
              <Ionicons name="create-outline" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            className="p-2"
          >
            <Text className="text-error-500">
              <Ionicons name="trash-outline" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Breadcrumb */}
      <View className="flex-row items-center px-4 py-2 bg-neutral-50">
        <TouchableOpacity onPress={() => router.push('/seller-dashboard/')}>
          <Text className="text-text-secondary">Dashboard</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-neutral-400">›</Text>
        <TouchableOpacity onPress={() => router.push('/seller-dashboard/products/')}>
          <Text className="text-text-secondary">Produtos</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-neutral-400">›</Text>
        <Text className="text-text-secondary">Detalhes</Text>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 p-4">
        {/* Imagens */}
        {product.images && product.images.length > 0 && (
          <View className="mb-6">
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {product.images.map((image, index) => (
                <Image
                  key={index}
                  source={{ uri: image }}
                  className="w-80 h-80 rounded-lg mr-4"
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Informações Básicas */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-text-primary mb-2">
            {product.name}
          </Text>
          
          <View className="flex-row items-center mb-4">
            <Text className="text-3xl font-bold text-success-600">
              R$ {parseFloat(product.price).toFixed(2).replace('.', ',')}
            </Text>
            <View className="ml-4 px-3 py-1 bg-neutral-100 rounded-full">
              <Text className="text-text-secondary font-medium">
                {product.category}
              </Text>
            </View>
          </View>

          <Text className="text-text-secondary leading-6">
            {product.description}
          </Text>
        </View>

                            {/* Tamanhos */}
                    {product.sizes && product.sizes.length > 0 && (
                      <View className="mb-6">
                        <Text className="text-lg font-semibold text-text-primary mb-3">
                          Tamanhos Disponíveis
                        </Text>
                        <View className="flex-row flex-wrap">
                          {product.sizes.map((size, index) => (
                            <View
                              key={index}
                              className="mr-2 mb-2 px-4 py-2 bg-success-100 rounded-full"
                            >
                              <Text className="text-success-800 font-medium">{size}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}

                    {/* Cores */}
                    {product.colors && product.colors.length > 0 && (
                      <View className="mb-6">
                        <Text className="text-lg font-semibold text-text-primary mb-3">
                          Cores Disponíveis
                        </Text>
                        <View className="flex-row flex-wrap">
                          {product.colors.map((color, index) => (
                            <View
                              key={index}
                              className="mr-2 mb-2 px-4 py-2 bg-info-100 rounded-full flex-row items-center"
                            >
                              <View className="w-4 h-4 rounded-full mr-2 bg-neutral-300" />
                              <Text className="text-info-800 font-medium">{color}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}

        {/* Materiais */}
        {product.materials && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Materiais
            </Text>
            <Text className="text-text-secondary">{product.materials}</Text>
          </View>
        )}

        {/* Instruções de Cuidado */}
        {product.care_instructions && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Instruções de Cuidado
            </Text>
            <Text className="text-text-secondary">{product.care_instructions}</Text>
          </View>
        )}

        {/* Informações do Produto */}
        <View className="mb-6 bg-neutral-50 p-4 rounded-lg">
          <Text className="text-lg font-semibold text-text-primary mb-3">
            Informações do Produto
          </Text>
          
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">ID do Produto:</Text>
              <Text className="text-text-primary font-medium">{product.id}</Text>
            </View>
            
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">Status:</Text>
              <View className="px-2 py-1 bg-success-100 rounded">
                <Text className="text-success-800 text-sm font-medium">
                  Ativo
                </Text>
              </View>
            </View>
            
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">Criado em:</Text>
              <Text className="text-text-primary">
                {new Date(product.created_at).toLocaleDateString('pt-BR')}
              </Text>
            </View>
            
            {product.updated_at && (
              <View className="flex-row justify-between">
                <Text className="text-text-secondary">Atualizado em:</Text>
                <Text className="text-text-primary">
                  {new Date(product.updated_at).toLocaleDateString('pt-BR')}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Ações */}
        <View className="flex-row space-x-4 mb-6">
          <TouchableOpacity
            onPress={handleEdit}
            className="flex-1 bg-cta py-3 rounded-lg items-center"
          >
            <Text className="text-white font-semibold">Editar Produto</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleDelete}
            className="flex-1 bg-error-600 py-3 rounded-lg items-center"
          >
            <Text className="text-white font-semibold">Excluir</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Loading Overlay */}
      {isDeleting && (
        <View className="absolute inset-0 bg-black bg-opacity-50 justify-center items-center">
          <View className="bg-cardBg-primary p-6 rounded-lg">
            <Text className="text-error-500">
              <ActivityIndicator size="large" color="currentColor" />
            </Text>
            <Text className="mt-4 text-text-primary font-medium">
              Excluindo produto...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
