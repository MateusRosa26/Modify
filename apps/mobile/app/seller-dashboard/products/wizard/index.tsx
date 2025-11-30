// =====================================================
// TELA DO WIZARD DE CADASTRO DE PRODUTOS
// =====================================================

import React from 'react';
import { View, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeLayout } from '../../../../components/SafeLayout';
import ProductWizard from '../../../../components/product-wizard/ProductWizard';

export default function ProductWizardScreen() {
  // Lidar com conclusão do wizard
  const handleComplete = (data: any) => {
    console.log('Dados do produto:', data);
    
    Alert.alert(
      'Produto Criado!',
      'Seu produto foi criado com sucesso!',
      [
        {
          text: 'Ver Produtos',
          onPress: () => router.push('/seller-dashboard/products/'),
        },
        {
          text: 'Criar Outro',
          onPress: () => router.replace('/seller-dashboard/products/wizard/'),
        },
      ]
    );
  };

  // Lidar com cancelamento
  const handleCancel = () => {
    router.push('/seller-dashboard/products/');
  };

  // Lidar com salvamento de rascunho
  const handleSaveDraft = () => {
    router.push('/seller-dashboard/products/');
  };

  return (
    <SafeLayout className="flex-1 bg-background">
      <ProductWizard
        onComplete={handleComplete}
        onCancel={handleCancel}
        onSaveDraft={handleSaveDraft}
      />
    </SafeLayout>
  );
}
