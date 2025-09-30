// =====================================================
// PASSO 1: SELEÇÃO DE GÊNERO
// =====================================================

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps, Gender } from '../../../types/product-wizard';

export function GenderStep({ data, onUpdate, onNext }: StepProps) {
  const handleGenderSelect = (gender: Gender) => {
    onUpdate({ gender });
  };

  const handleNext = () => {
    if (data.gender) {
      onNext();
    }
  };

  return (
    <View className="flex-1 p-6">
      {/* Instruções */}
      <View className="mb-8">
        <Text className="text-lg text-gray-600 mb-2">
          Para quem é este produto?
        </Text>
        <Text className="text-sm text-gray-500">
          Isso nos ajuda a mostrar as categorias certas para você
        </Text>
      </View>

      {/* Opções de gênero */}
      <View className="space-y-4">
        {/* Feminino */}
        <TouchableOpacity
          onPress={() => handleGenderSelect('FEMININO')}
          className={`p-6 rounded-xl border-2 ${
            data.gender === 'FEMININO'
              ? 'border-cta bg-cta/10'
              : 'border-gray-200 bg-white'
          }`}
        >
          <View className="flex-row items-center">
            <View className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${
              data.gender === 'FEMININO'
                ? 'bg-cta'
                : 'bg-gray-100'
            }`}>
              <Ionicons 
                name="woman" 
                size={24} 
                color={data.gender === 'FEMININO' ? '#FFFFFF' : '#6B7280'} 
              />
            </View>
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${
                data.gender === 'FEMININO' ? 'text-cta' : 'text-gray-900'
              }`}>
                Feminino
              </Text>
              <Text className="text-sm text-gray-500">
                Vestidos, blusas, saias, etc.
              </Text>
            </View>
            {data.gender === 'FEMININO' && (
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            )}
          </View>
        </TouchableOpacity>

        {/* Masculino */}
        <TouchableOpacity
          onPress={() => handleGenderSelect('MASCULINO')}
          className={`p-6 rounded-xl border-2 ${
            data.gender === 'MASCULINO'
              ? 'border-cta bg-cta/10'
              : 'border-gray-200 bg-white'
          }`}
        >
          <View className="flex-row items-center">
            <View className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${
              data.gender === 'MASCULINO'
                ? 'bg-cta'
                : 'bg-gray-100'
            }`}>
              <Ionicons 
                name="man" 
                size={24} 
                color={data.gender === 'MASCULINO' ? '#FFFFFF' : '#6B7280'} 
              />
            </View>
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${
                data.gender === 'MASCULINO' ? 'text-cta' : 'text-gray-900'
              }`}>
                Masculino
              </Text>
              <Text className="text-sm text-gray-500">
                Camisas, calças, bermudas, etc.
              </Text>
            </View>
            {data.gender === 'MASCULINO' && (
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            )}
          </View>
        </TouchableOpacity>

        {/* Unisex */}
        <TouchableOpacity
          onPress={() => handleGenderSelect('UNISEX')}
          className={`p-6 rounded-xl border-2 ${
            data.gender === 'UNISEX'
              ? 'border-cta bg-cta/10'
              : 'border-gray-200 bg-white'
          }`}
        >
          <View className="flex-row items-center">
            <View className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${
              data.gender === 'UNISEX'
                ? 'bg-cta'
                : 'bg-gray-100'
            }`}>
              <Ionicons 
                name="people" 
                size={24} 
                color={data.gender === 'UNISEX' ? '#FFFFFF' : '#6B7280'} 
              />
            </View>
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${
                data.gender === 'UNISEX' ? 'text-cta' : 'text-gray-900'
              }`}>
                Unisex
              </Text>
              <Text className="text-sm text-gray-500">
                Acessórios, calçados, etc.
              </Text>
            </View>
            {data.gender === 'UNISEX' && (
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Dica */}
      <View className="mt-8 p-4 bg-blue-50 rounded-lg">
        <Text className="text-sm text-blue-800 font-medium mb-1">
          💡 Dica
        </Text>
        <Text className="text-sm text-blue-700">
          Escolha o gênero que melhor descreve seu produto. Isso ajuda os clientes a encontrar o que procuram.
        </Text>
      </View>
    </View>
  );
}
