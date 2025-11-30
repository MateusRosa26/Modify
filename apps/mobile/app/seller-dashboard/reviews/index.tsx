import React, { useCallback } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSellerDashboardReviews } from '../../../hooks/use-seller-dashboard-reviews';
import { SellerDashboardReviewCard } from '../../../components/SellerDashboardReviewCard';
import { SafeLayout } from '../../../components/SafeLayout';
import { Ionicons } from '@expo/vector-icons';

export default function SellerDashboardReviewsScreen() {
  const router = useRouter();
  
  const {
    reviews,
    isLoading,
    error,
    refetch,
  } = useSellerDashboardReviews();

  const renderItem = useCallback(({ item }) => {
    return <SellerDashboardReviewCard review={item} />;
  }, []);

  // Estado vazio quando não há avaliações
  if (!isLoading && reviews.length === 0) {
    return (
      <SafeLayout className="flex-1 bg-background">
        {/* Header */}
        <View className="bg-background-surface px-4 py-6 border-b border-neutral-100">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()} className="py-2 pr-4">
              <Image
                source={require("../../../assets/Icons/Icones Principais/Voltar.webp")}
                style={{ 
                  width: 32, 
                  height: 32,
                  tintColor: '#1F2937'
                }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-text-primary">Avaliações dos Clientes</Text>
            <View style={{ width: 60 }} />
          </View>
        </View>
        
        <View className="flex-1 items-center justify-center px-4">
          <View className="w-20 h-20 bg-neutral-200 rounded-full items-center justify-center mb-4">
            <Text className="text-neutral-500">
              <Ionicons name="star-outline" size={40} color="currentColor" />
            </Text>
          </View>
          <Text className="text-xl font-semibold text-text-primary mt-4 text-center">
            Ainda não há avaliações
          </Text>
          <Text className="text-text-muted mt-2 text-center">
            Quando os clientes avaliarem seus produtos, elas aparecerão aqui.
          </Text>
        </View>
      </SafeLayout>
    );
  }

  if (error) {
    return (
      <SafeLayout className="flex-1 bg-background items-center justify-center p-4">
        <View className="w-20 h-20 bg-error-100 rounded-full items-center justify-center mb-6">
          <Text className="text-error-500">
            <Ionicons name="alert-circle-outline" size={40} color="currentColor" />
          </Text>
        </View>
        <Text className="text-xl font-semibold text-text-primary mb-2">Erro ao carregar avaliações</Text>
        <Text className="text-text-muted text-center mb-6">{error.message}</Text>
        <TouchableOpacity 
          onPress={() => refetch()}
          className="bg-brand-500 px-6 py-3 rounded-lg"
        >
          <Text className="text-white font-medium">Tentar Novamente</Text>
        </TouchableOpacity>
      </SafeLayout>
    );
  }

  if (isLoading) {
    return (
      <SafeLayout className="flex-1 bg-background">
        {/* Header */}
        <View className="bg-background-surface px-4 py-6 border-b border-neutral-100">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={() => router.back()} className="py-2 pr-4">
              <Image
                source={require("../../../assets/Icons/Icones Principais/Voltar.webp")}
                style={{ 
                  width: 32, 
                  height: 32,
                  tintColor: '#1F2937'
                }}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-text-primary">Avaliações dos Clientes</Text>
            <View style={{ width: 60 }} />
          </View>
        </View>
        
        <View className="flex-1 items-center justify-center">
          <View className="w-16 h-16 bg-brand-100 rounded-full items-center justify-center mb-4">
            <Text className="text-brand-400">
              <Ionicons name="star" size={32} color="currentColor" />
            </Text>
          </View>
          <Text className="text-text-primary font-medium">Carregando avaliações...</Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-background-surface px-4 py-6 border-b border-neutral-100">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()} className="py-2 pr-4">
            <Text className="text-icon-primary">
              <Ionicons name="arrow-back" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
          <Text className="text-xl font-bold text-text-primary">Avaliações dos Clientes</Text>
          <View style={{ width: 60 }} />
        </View>
        
        {/* Estatísticas */}
        <View className="flex-row justify-center mt-4 bg-brand-50 rounded-xl p-4">
          <View className="items-center flex-1">
            <Text className="text-2xl font-bold text-brand-600 mb-1">{reviews.length}</Text>
            <Text className="text-text-muted text-sm">Total de Avaliações</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-2xl font-bold text-brand-600 mb-1">
              {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : '0.0'}
            </Text>
            <Text className="text-text-muted text-sm">Média Geral</Text>
          </View>
          <View className="items-center flex-1">
            <Text className="text-2xl font-bold text-brand-600 mb-1">
              {reviews.filter(r => r.is_verified_purchase).length}
            </Text>
            <Text className="text-text-muted text-sm">Compras Verificadas</Text>
          </View>
        </View>
      </View>

      {/* Lista de avaliações */}
      <FlatList
        data={reviews}
        keyExtractor={(r) => r.id}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
      />
    </SafeLayout>
  );
}
