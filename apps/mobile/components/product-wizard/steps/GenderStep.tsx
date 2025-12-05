// =====================================================
// PASSO 1: SELEÇÃO DE GÊNERO
// =====================================================

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps, Gender } from '../../../types/product-wizard';
import SvgIcon from '../../SvgIcon';
import GeneroFemininoIcon from '../../../assets/Icons/Cadastro de Produto/Genero Feminino.svg';
import GeneroMasculinoIcon from '../../../assets/Icons/Cadastro de Produto/Genero Masculino.svg';
import GeneroUnisexIcon from '../../../assets/Icons/Cadastro de Produto/Genero Unisex.svg';
import DicaIcon from '../../../assets/Icons/Cadastro de Produto/Dica.svg';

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
      {/* Header Balanceado */}
      <View className="p-6 bg-cardBg-primary border-b border-neutral-100">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Para quem foi pensado este produto?
        </Text>
        <Text className="text-text-secondary mb-4">
          Isso melhora os filtros, recomendações e a busca no app.
        </Text>
      </View>

      <View className="p-6">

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
                : 'bg-transparent'
            }`}>
              <SvgIcon
                Svg={GeneroFemininoIcon}
                width={28}
                height={28}
                color={data.gender === 'FEMININO' ? '#FFFFFF' : '#000000'}
              />
            </View>
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${
                data.gender === 'FEMININO' ? 'text-cta' : 'text-gray-900'
              }`}>
                Feminino
              </Text>
              <Text className="text-sm text-gray-500">
                Ex.: vestidos, blusas, saias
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
                : 'bg-transparent'
            }`}>
              <SvgIcon
                Svg={GeneroMasculinoIcon}
                width={28}
                height={28}
                color={data.gender === 'MASCULINO' ? '#FFFFFF' : '#000000'}
              />
            </View>
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${
                data.gender === 'MASCULINO' ? 'text-cta' : 'text-gray-900'
              }`}>
                Masculino
              </Text>
              <Text className="text-sm text-gray-500">
                Ex.: camisas, calças, bermudas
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
                : 'bg-transparent'
            }`}>
              <SvgIcon
                Svg={GeneroUnisexIcon}
                width={28}
                height={28}
                color={data.gender === 'UNISEX' ? '#FFFFFF' : '#000000'}
              />
            </View>
            <View className="flex-1">
              <Text className={`text-lg font-semibold ${
                data.gender === 'UNISEX' ? 'text-cta' : 'text-gray-900'
              }`}>
                Unissex
              </Text>
              <Text className="text-sm text-gray-500">
                Ex.: camisetas, moletons, acessórios, calçados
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
            <View style={{ marginRight: 10 }}>
              <SvgIcon
                Svg={DicaIcon}
                width={28}
                height={28}
              />
            </View>
            <Text className="text-base text-blue-800 font-semibold">
              Dica
            </Text>
          </View>
          <Text className="text-sm text-blue-700 leading-5">
            Isso garante que seu produto apareça nas buscas e filtros certos, com guias de medida apropriados.
          </Text>
        </View>
      </View>
    </View>
  );
}
