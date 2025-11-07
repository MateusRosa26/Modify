// =====================================================
// EXCLUSIVITY STEP - PASSO 8 DO WIZARD
// =====================================================

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { StepNavigation } from '../shared/StepNavigation';

interface ExclusivityStepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors: any;
}

// Tipos de exclusividade com descrições corrigidas
const EXCLUSIVITY_TYPES = [
  {
    id: 'unique_piece',
    name: 'Peça Única',
    description: 'Apenas uma unidade disponível',
    icon: '👑',
    rules: [
      'Apenas 1 unidade disponível',
      'Produto especial e raro',
      'Ideal para peças artesanais ou vintage'
    ]
  },
  {
    id: 'on_demand',
    name: 'Sob Demanda',
    description: 'Produzido apenas quando há pedido',
    icon: '🎯',
    rules: [
      'Produção sob demanda',
      'Prazo de entrega maior',
      'Ideal para produtos personalizados'
    ]
  },
  {
    id: 'upcycling',
    name: 'Upcycling',
    description: 'Produto reciclado ou transformado',
    icon: '♻️',
    rules: [
      'Produto reciclado/transformado',
      'Quantidade limitada pelo material disponível',
      'Ideal para sustentabilidade e criatividade'
    ]
  }
];

export function ExclusivityStep({ 
  data, 
  onUpdate, 
  onNext, 
  onPrevious, 
  errors 
}: ExclusivityStepProps) {
  const [selectedType, setSelectedType] = useState(data?.exclusivityType || null);
  const [showRules, setShowRules] = useState<string | null>(null);

  // Atualizar dados quando seleção mudar
  useEffect(() => {
    onUpdate({
      exclusivityType: selectedType,
    });
  }, [selectedType, onUpdate]);

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
  };

  const handleNext = () => {
    // Step é opcional, pode avançar mesmo sem seleção
    onNext();
  };

  return (
    <View className="flex-1 bg-white">
      <ScrollView className="flex-1 p-4">
        {/* Título */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Exclusividade do Produto (Opcional)
          </Text>
          <Text className="text-gray-600">
            Defina que tipo de produto você está vendendo e suas regras. Este passo é opcional.
          </Text>
        </View>

        {/* Tipos de Exclusividade */}
        <View className="space-y-4">
          {EXCLUSIVITY_TYPES.map((type) => (
            <TouchableOpacity
              key={type.id}
              onPress={() => handleTypeSelect(type.id)}
              className={`p-4 rounded-lg border-2 ${
                selectedType === type.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <View className="flex-row items-start space-x-3">
                <Text className="text-2xl">{type.icon}</Text>
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-gray-900 mb-1">
                    {type.name}
                  </Text>
                  <Text className="text-gray-600 mb-2">
                    {type.description}
                  </Text>
                  
                  {/* Botão para ver regras */}
                  <TouchableOpacity
                    onPress={() => setShowRules(showRules === type.id ? null : type.id)}
                    className="mt-2"
                  >
                    <Text className="text-blue-600 font-medium">
                      {showRules === type.id ? 'Ocultar regras' : 'Ver regras detalhadas'}
                    </Text>
                  </TouchableOpacity>
                  
                  {/* Regras detalhadas */}
                  {showRules === type.id && (
                    <View className="mt-3 p-3 bg-gray-50 rounded-lg">
                      <Text className="font-medium text-gray-900 mb-2">
                        Regras desta exclusividade:
                      </Text>
                      {type.rules.map((rule, index) => (
                        <Text key={index} className="text-sm text-gray-700 mb-1">
                          • {rule}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Erro de validação */}
        {errors.exclusivityType && (
          <View className="mt-4 p-3 bg-red-50 rounded-lg">
            <Text className="text-red-600 text-sm">
              {errors.exclusivityType}
            </Text>
          </View>
        )}

        {/* Informação adicional */}
        <View className="mt-6 p-4 bg-blue-50 rounded-lg">
          <Text className="text-blue-800 font-medium mb-2">
            💡 Dica Importante:
          </Text>
          <Text className="text-blue-700 text-sm">
            A exclusividade define como seu produto será tratado na plataforma. 
            Escolha com cuidado, pois isso afeta a visibilidade e as regras de venda.
            Você pode pular este passo se preferir.
          </Text>
        </View>
      </ScrollView>

    </View>
  );
}
