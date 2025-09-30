// =====================================================
// HEADER DO WIZARD COM PROGRESSO
// =====================================================

import React from 'react';
import { View, Text } from 'react-native';

interface StepHeaderProps {
  title: string;
  description: string;
  currentStep: number;
  totalSteps: number;
  progress: number;
}

export function StepHeader({ 
  title, 
  description, 
  currentStep, 
  totalSteps, 
  progress 
}: StepHeaderProps) {
  return (
    <View className="bg-white border-b border-gray-200 px-4 py-4">
      {/* Título e descrição */}
      <View className="mb-3">
        <Text className="text-2xl font-bold text-gray-900 mb-1">
          {title}
        </Text>
        <Text className="text-gray-600">
          {description}
        </Text>
      </View>

      {/* Progresso otimizado (70% do tamanho original) */}
      <View className="mb-2">
        <View className="flex-row justify-between items-center mb-1">
          <Text className="text-sm font-medium text-gray-700">
            Passo {currentStep} de {totalSteps}
          </Text>
          <Text className="text-sm text-gray-500">
            {Math.round(progress)}%
          </Text>
        </View>
        
        {/* Barra de progresso (70% da altura original) */}
        <View className="w-full bg-gray-200 rounded-full h-1.5">
          <View 
            className="bg-cta h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </View>
      </View>
    </View>
  );
}
