// =====================================================
// PASSO 1: SELEÇÃO DE GÊNERO
// =====================================================

import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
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
    <View className="flex-1 bg-background">
      <View className="p-6">
        {/* Instruções */}
        <View className="mb-6">
          <Text className="text-lg text-gray-600 mb-2">
            Para quem é este produto?
          </Text>
          <Text className="text-sm text-gray-500">
            Isso nos ajuda a mostrar as categorias certas para você
          </Text>
        </View>

        {/* Opções de gênero */}
        <View className="space-y-3">
        {/* Feminino */}
        <TouchableOpacity
          onPress={() => handleGenderSelect('FEMININO')}
          className={`p-5 rounded-xl border-2 ${
            data.gender === 'FEMININO'
              ? 'border-cta bg-cta/10'
              : 'border-gray-200 bg-white'
          }`}
        >
          <View className="flex-row items-center">
            <View className={`w-14 h-14 rounded-full items-center justify-center mr-4 overflow-hidden ${
              data.gender === 'FEMININO'
                ? 'bg-cta'
                : 'bg-gray-100'
            }`}>
              <Image
                source={require('../../../assets/Icons/Cadastro de Produto/Genero Feminino.webp')}
                style={{ width: 28, height: 28 }}
                resizeMode="contain"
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
          className={`p-5 rounded-xl border-2 ${
            data.gender === 'MASCULINO'
              ? 'border-cta bg-cta/10'
              : 'border-gray-200 bg-white'
          }`}
        >
          <View className="flex-row items-center">
            <View className={`w-14 h-14 rounded-full items-center justify-center mr-4 overflow-hidden ${
              data.gender === 'MASCULINO'
                ? 'bg-cta'
                : 'bg-gray-100'
            }`}>
              <Image
                source={require('../../../assets/Icons/Cadastro de Produto/Genero Masculino.webp')}
                style={{ width: 28, height: 28 }}
                resizeMode="contain"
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
          className={`p-5 rounded-xl border-2 ${
            data.gender === 'UNISEX'
              ? 'border-cta bg-cta/10'
              : 'border-gray-200 bg-white'
          }`}
        >
          <View className="flex-row items-center">
            <View className={`w-14 h-14 rounded-full items-center justify-center mr-4 overflow-hidden ${
              data.gender === 'UNISEX'
                ? 'bg-cta'
                : 'bg-gray-100'
            }`}>
              <Image
                source={require('../../../assets/Icons/Cadastro de Produto/Genero Unisex.webp')}
                style={{ width: 28, height: 28 }}
                resizeMode="contain"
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
        <View className="mt-6 p-4 bg-blue-50 rounded-lg">
          <View className="flex-row items-center mb-2">
            <Image
              source={require('../../../assets/Icons/Cadastro de Produto/Dica.webp')}
              style={{ width: 20, height: 20, marginRight: 8 }}
              resizeMode="contain"
            />
            <Text className="text-sm text-blue-800 font-medium">
              Dica
            </Text>
          </View>
          <Text className="text-sm text-blue-700 leading-5">
            Escolha o gênero que melhor descreve seu produto. Isso ajuda os clientes a encontrar o que procuram.
          </Text>
        </View>
      </View>
    </View>
  );
}
