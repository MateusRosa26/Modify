import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeLayout } from '../../../components/SafeLayout';
import { DiscountModal } from '../../../components/discounts/DiscountModal';
import { DiscountList } from '../../../components/discounts/DiscountList';

export default function DiscountsPage() {
  const [showDiscountModal, setShowDiscountModal] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  
  // Responsividade
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const isTablet = screenWidth > 768;
  const baseFontSize = screenWidth * 0.04;

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View 
        className="bg-cardBg-primary border-b border-neutral-100"
        style={{
          paddingHorizontal: screenWidth * 0.04,
          paddingTop: screenHeight * 0.01,
          paddingBottom: screenHeight * 0.02,
        }}
      >
        <View className="flex-row items-center justify-between">
          <View style={{ flex: 1, marginRight: 16 }}>
            <Text className="text-2xl font-bold text-text-primary">
              Descontos
            </Text>
            <Text className="text-text-secondary mt-1">
              Crie e gerencie descontos para seus produtos
            </Text>
          </View>
          <TouchableOpacity
            className="bg-cta rounded-xl px-4 py-3 flex-row items-center"
            onPress={() => setShowDiscountModal(true)}
          >
            <Ionicons 
              name="pricetag" 
              size={20} 
              color="white" 
            />
            <Text className="text-white font-medium ml-2">
              Criar Desconto
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs Navigation */}
      <View 
        className="bg-cardBg-primary border-b border-neutral-100"
        style={{
          paddingHorizontal: screenWidth * 0.04,
          paddingVertical: 12,
        }}
      >
        <View className="flex-row bg-neutral-100 rounded-xl p-1">
          <TouchableOpacity
            className="flex-1 py-3 rounded-lg"
            onPress={() => router.push("/seller-dashboard/products")}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons 
                name="cube-outline" 
                size={20} 
                color="#6B7280"
              />
              <Text className="ml-2 font-medium text-text-secondary">
                Produtos
              </Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity
            className="flex-1 py-3 rounded-lg bg-white shadow-sm"
            onPress={() => router.push("/seller-dashboard/products/discounts")}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons 
                name="pricetag-outline" 
                size={20} 
                color="#3B82F6"
              />
              <Text className="ml-2 font-medium text-cta">
                Descontos
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <View className="flex-1">
        <DiscountList
          onEditDiscount={(productId) => {
            setEditingProductId(productId);
            setShowDiscountModal(true);
          }}
          onRemoveDiscount={(productId) => {
            // A remoção é feita diretamente no DiscountList
            console.log('Removendo desconto do produto:', productId);
          }}
        />
      </View>

      {/* Discount Modal */}
      <DiscountModal
        visible={showDiscountModal}
        onClose={() => {
          setShowDiscountModal(false);
          setEditingProductId(null);
        }}
        editingProductId={editingProductId}
      />
    </SafeLayout>
  );
}
