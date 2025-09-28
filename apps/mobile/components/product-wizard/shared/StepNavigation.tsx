// =====================================================
// NAVEGAÇÃO DO WIZARD
// =====================================================

import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StepNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrevious: () => void;
  onCancel: () => void;
  isNextDisabled: boolean;
  isPreviousDisabled: boolean;
  onComplete?: () => void;
  isLoading?: boolean;
}

export function StepNavigation({
  currentStep,
  totalSteps,
  onNext,
  onPrevious,
  onCancel,
  isNextDisabled,
  isPreviousDisabled,
  onComplete,
  isLoading = false,
}: StepNavigationProps) {
  const isLastStep = currentStep === totalSteps;
  const isFirstStep = currentStep === 1;

  return (
    <View className="bg-white border-t border-gray-200 px-4 py-4">
      <View className="flex-row justify-between items-center">
        {/* Botão Anterior */}
        <TouchableOpacity
          onPress={onPrevious}
          disabled={isPreviousDisabled || isLoading}
          className={`px-6 py-3 rounded-lg border ${
            isPreviousDisabled || isLoading
              ? 'border-gray-200 bg-gray-50'
              : 'border-gray-300 bg-white'
          }`}
        >
          <Text className={`font-medium ${
            isPreviousDisabled || isLoading
              ? 'text-gray-400'
              : 'text-gray-700'
          }`}>
            Anterior
          </Text>
        </TouchableOpacity>

        {/* Botão Cancelar */}
        <TouchableOpacity
          onPress={onCancel}
          disabled={isLoading}
          className="px-4 py-3"
        >
          <Text className={`font-medium ${
            isLoading ? 'text-gray-400' : 'text-gray-500'
          }`}>
            Cancelar
          </Text>
        </TouchableOpacity>

        {/* Botão Próximo/Concluir */}
        <TouchableOpacity
          onPress={isLastStep ? onComplete : onNext}
          disabled={isNextDisabled || isLoading}
          className={`px-6 py-3 rounded-lg ${
            isNextDisabled || isLoading
              ? 'bg-gray-300'
              : 'bg-cta'
          }`}
        >
          <View className="flex-row items-center">
            <Text className={`font-medium mr-2 ${
              isNextDisabled || isLoading
                ? 'text-gray-500'
                : 'text-white'
            }`}>
              Próximo
            </Text>
            {!isLastStep && (
              <Ionicons 
                name="chevron-forward" 
                size={16} 
                color={isNextDisabled || isLoading ? '#9CA3AF' : '#FFFFFF'} 
              />
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}
