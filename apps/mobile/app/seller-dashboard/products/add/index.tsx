import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useSellerProducts } from '../../../../hooks/use-seller-products';
import ProductForm from '../../../../components/ProductForm';
import { Ionicons } from '@expo/vector-icons';

export default function AddProductScreen() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createProductMutation } = useSellerProducts();

  const handleSubmit = async (productData: any) => {
    try {
      setIsSubmitting(true);
      await createProductMutation.mutateAsync(productData);
      
      Alert.alert(
        'Sucesso!',
        'Produto criado com sucesso!',
        [
          {
            text: 'Ver Produtos',
            onPress: () => router.push('/seller-dashboard/products/'),
          },
          {
            text: 'Adicionar Outro',
            onPress: () => router.replace('/seller-dashboard/products/add/'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'Erro ao criar produto. Tente novamente.');
      console.error('Erro ao criar produto:', error);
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
          onPress: () => router.push('/seller-dashboard/products/')
        },
      ]
    );
  };

  const handleBack = () => {
    router.push('/seller-dashboard/products/');
  };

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
          Adicionar Produto
        </Text>
        
        <TouchableOpacity
          onPress={() => router.push('/seller-dashboard/products/')}
          className="flex-row items-center"
        >
          <Ionicons name="list" size={24} color="#374151" />
          <Text className="ml-2 text-gray-700 font-medium">Produtos</Text>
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
        <Text className="text-gray-600">Adicionar</Text>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 p-4">
        <View className="mb-4">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Novo Produto
          </Text>
          <Text className="text-gray-600">
            Preencha as informações do seu produto para começar a vender
          </Text>
        </View>

        <ProductForm
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitButtonText="Criar Produto"
          showGuides={true}
        />
      </ScrollView>

      {/* Loading Overlay */}
      {isSubmitting && (
        <View className="absolute inset-0 bg-black bg-opacity-50 justify-center items-center">
          <View className="bg-white p-6 rounded-lg">
            <ActivityIndicator size="large" color="#10B981" />
            <Text className="mt-4 text-gray-700 font-medium">
              Criando produto...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
