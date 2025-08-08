import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSellerProducts } from '../../../../hooks/use-seller-products';
import ProductForm from '../../../../components/ProductForm';
import { Ionicons } from '@expo/vector-icons';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);
  
  const { 
    products, 
    isLoading, 
    error,
    updateProductMutation 
  } = useSellerProducts();

  const product = products?.find(p => p.id === id);

                useEffect(() => {
                if (product) {
                  setInitialData({
                    name: product.name,
                    description: product.description,
                    price: product.price.toString(),
                    category: product.category,
                    images: product.images || [],
                    sizes: product.sizes || [],
                    colors: product.colors || [],
                    materials: product.materials || '',
                    care_instructions: product.care_instructions || '',
                  });
                }
              }, [product]);

  const handleSubmit = async (productData: any) => {
    try {
      setIsSubmitting(true);
      await updateProductMutation.mutateAsync({
        id,
        ...productData,
      });
      
      Alert.alert(
        'Sucesso!',
        'Produto atualizado com sucesso!',
        [
          {
            text: 'Ver Produto',
            onPress: () => router.push(`/seller-dashboard/products/${id}/`),
          },
          {
            text: 'Lista de Produtos',
            onPress: () => router.push('/seller-dashboard/products/'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'Erro ao atualizar produto. Tente novamente.');
      console.error('Erro ao atualizar produto:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancelar',
      'Tem certeza que deseja cancelar? As alterações serão perdidas.',
      [
        { text: 'Continuar Editando', style: 'cancel' },
        { 
          text: 'Cancelar', 
          style: 'destructive',
          onPress: () => router.push(`/seller-dashboard/products/${id}/`)
        },
      ]
    );
  };

  const handleBack = () => {
    router.push(`/seller-dashboard/products/${id}/`);
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#10B981" />
        <Text className="mt-4 text-gray-600">Carregando produto...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View className="flex-1 bg-white justify-center items-center p-4">
        <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
        <Text className="text-xl font-semibold text-gray-900 mt-4 mb-2">
          Produto não encontrado
        </Text>
        <Text className="text-gray-600 text-center mb-6">
          O produto que você está tentando editar não existe ou foi removido.
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/seller-dashboard/products/')}
          className="bg-green-600 px-6 py-3 rounded-lg"
        >
          <Text className="text-white font-semibold">Voltar aos Produtos</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!initialData) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#10B981" />
        <Text className="mt-4 text-gray-600">Preparando formulário...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-gray-200 bg-white">
        <TouchableOpacity
          onPress={handleBack}
          className="flex-row items-center"
        >
          <Ionicons name="arrow-back" size={24} color="#374151" />
          <Text className="ml-2 text-gray-700 font-medium">Voltar</Text>
        </TouchableOpacity>
        
        <Text className="text-lg font-semibold text-gray-900">
          Editar Produto
        </Text>
        
        <TouchableOpacity
          onPress={() => router.push(`/seller-dashboard/products/${id}/`)}
          className="flex-row items-center"
        >
          <Ionicons name="eye-outline" size={24} color="#374151" />
          <Text className="ml-2 text-gray-700 font-medium">Visualizar</Text>
        </TouchableOpacity>
      </View>

      {/* Breadcrumb */}
      <View className="flex-row items-center px-4 py-2 bg-gray-50">
        <TouchableOpacity onPress={() => router.push('/seller-dashboard/')}>
          <Text className="text-blue-600">Dashboard</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-gray-400">›</Text>
        <TouchableOpacity onPress={() => router.push('/seller-dashboard/products/')}>
          <Text className="text-blue-600">Produtos</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-gray-400">›</Text>
        <TouchableOpacity onPress={() => router.push(`/seller-dashboard/products/${id}/`)}>
          <Text className="text-blue-600">Detalhes</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-gray-400">›</Text>
        <Text className="text-gray-600">Editar</Text>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 p-4">
        <View className="mb-4">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Editar Produto
          </Text>
          <Text className="text-gray-600">
            Atualize as informações do seu produto
          </Text>
        </View>

        <ProductForm
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitButtonText="Atualizar Produto"
          initialData={initialData}
          showGuides={true}
        />
      </ScrollView>

      {/* Loading Overlay */}
      {isSubmitting && (
        <View className="absolute inset-0 bg-black bg-opacity-50 justify-center items-center">
          <View className="bg-white p-6 rounded-lg">
            <ActivityIndicator size="large" color="#10B981" />
            <Text className="mt-4 text-gray-700 font-medium">
              Atualizando produto...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
