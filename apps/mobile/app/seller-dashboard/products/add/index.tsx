import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { useSellerProducts } from '../../../../hooks/products';
import ProductForm from '../../../../components/ProductForm';
import { Ionicons } from '@expo/vector-icons';
import { SafeLayout } from '../../../../components/SafeLayout';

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
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-neutral-200 bg-cardBg-primary">
        <TouchableOpacity
          onPress={handleBack}
          className="flex-row items-center"
        >
          <Image
            source={require("../../../../assets/Icons/Icones Principais/Voltar.webp")}
            style={{ 
              width: 32, 
              height: 32,
              tintColor: '#1F2937'
            }}
            resizeMode="contain"
          />
          <Text className="ml-2 text-text-secondary font-medium">Voltar</Text>
        </TouchableOpacity>
        
        <Text className="text-lg font-semibold text-text-primary">
          Adicionar Produto
        </Text>
        
        <TouchableOpacity
          onPress={() => router.push('/seller-dashboard/products/')}
          className="flex-row items-center"
        >
          <Text className="text-icon-neutral">
            <Ionicons name="list" size={24} color="currentColor" />
          </Text>
          <Text className="ml-2 text-text-secondary font-medium">Produtos</Text>
        </TouchableOpacity>
      </View>

      {/* Breadcrumb */}
      <View className="flex-row items-center px-4 py-2 bg-neutral-50">
        <TouchableOpacity onPress={() => router.push('/seller-dashboard/')}>
          <Text className="text-text-secondary">Dashboard</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-text-muted">›</Text>
        <TouchableOpacity onPress={() => router.push('/seller-dashboard/products/')}>
          <Text className="text-text-secondary">Produtos</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-text-muted">›</Text>
        <Text className="text-text-secondary">Adicionar</Text>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 p-4">
        <View className="mb-4">
          <Text className="text-2xl font-bold text-text-primary mb-2">
            Novo Produto
          </Text>
          <Text className="text-text-secondary">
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
          <View className="bg-cardBg-primary p-6 rounded-lg">
            <Text className="text-success-500">
              <ActivityIndicator size="large" color="currentColor" />
            </Text>
            <Text className="mt-4 text-text-primary font-medium">
              Criando produto...
            </Text>
          </View>
        </View>
      )}
    </SafeLayout>
  );
}
