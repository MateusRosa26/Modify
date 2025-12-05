// =====================================================
// HEADER DO WIZARD COM PROGRESSO
// =====================================================

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface StepHeaderProps {
  title: string;
  description: string;
  currentStep: number;
  totalSteps: number;
  progress: number;
  onSaveDraft?: () => void;
  isSaving?: boolean;
}

export function StepHeader({ 
  title, 
  description, 
  currentStep, 
  totalSteps, 
  progress,
  onSaveDraft,
  isSaving = false
}: StepHeaderProps) {
  return (
    <View className="bg-white border-b border-gray-200 px-4 py-4">
      {/* Título e descrição */}
      <View className="mb-3">
        <View className="flex-row items-start justify-between mb-1">
          <View className="flex-1 pr-3">
            <Text className="text-2xl font-bold text-gray-900">
              {title}
            </Text>
          </View>
          {/* Botão de salvar rascunho - canto superior direito */}
          {onSaveDraft && (
            <TouchableOpacity
              onPress={onSaveDraft}
              disabled={isSaving}
              className={`px-3 py-2 rounded-xl items-center justify-center ${isSaving ? 'bg-neutral-300' : 'bg-brand-400'}`}
            >
              <Text className={`text-sm font-medium ${isSaving ? 'text-neutral-500' : 'text-white'}`}>
                {isSaving ? 'Salvando...' : 'Salvar rascunho'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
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
