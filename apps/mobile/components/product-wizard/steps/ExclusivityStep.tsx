// =====================================================
// EXCLUSIVITY STEP - PASSO 8 DO WIZARD
// =====================================================

import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SvgIcon from '../../SvgIcon';
import PecaUnicaIcon from '../../../assets/Icons/Cadastro de Produto/Peca Unica.svg';
import UpcyclingIcon from '../../../assets/Icons/Cadastro de Produto/upcycling.svg';
import DicaIcon from '../../../assets/Icons/Cadastro de Produto/Dica.svg';

interface ExclusivityStepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors: any;
}

// Tipos de exclusividade - apenas unique_piece e upcycling
const EXCLUSIVITY_TYPES = [
  {
    id: 'unique_piece',
    name: 'Peça Única',
    description: 'Você tem só uma unidade desta peça',
    icon: PecaUnicaIcon,
    rulesTitle: 'O que isso significa:',
    rules: [
      { label: 'Estoque:', text: 'Apenas 1 unidade à venda' },
      { label: 'Destaque:', text: 'Seu produto ganha o selo "Peça Única"' },
      { label: 'Ideal para:', text: 'Peças artesanais, vintage ou edição limitada' }
    ]
  },
  {
    id: 'upcycling',
    name: 'Upcycling',
    description: 'Peça feita de materiais reutilizados',
    icon: UpcyclingIcon,
    rulesTitle: 'O que isso significa:',
    rules: [
      'Produto reciclado ou transformado',
      'Estoque limitado pelo material disponível',
      { label: 'Ideal para:', text: 'moda sustentável e criações eco-conscientes' }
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
    // Se o mesmo tipo já está selecionado, deselecionar (tornar opcional)
    if (selectedType === typeId) {
      setSelectedType(null);
    } else {
      setSelectedType(typeId);
    }
  };

  const handleNext = () => {
    // Step é opcional, pode avançar mesmo sem seleção
    onNext();
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
        {/* Título */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Escolha o seu tipo de produto
          </Text>
          <Text className="text-gray-600">
            Isso afeta como seu produto aparece na plataforma e as regras de estoque. Este passo é opcional.
          </Text>
        </View>

        {/* Tipos de Exclusividade */}
        <View>
          {EXCLUSIVITY_TYPES.map((type) => (
            <TouchableOpacity
              key={type.id}
              onPress={() => handleTypeSelect(type.id)}
              className={`p-4 rounded-xl border-2 mb-3 ${
                selectedType === type.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <View className="flex-row items-center">
                <View className="w-20 h-20 bg-transparent rounded-lg items-center justify-center mr-4 overflow-hidden">
                  <SvgIcon
                    source={type.icon}
                    width={64}
                    height={64}
                  />
                </View>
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
                        {type.rulesTitle || 'Regras desta exclusividade:'}
                      </Text>
                      {type.rules.map((rule, index) => (
                        <Text key={index} className="text-sm text-gray-700 mb-1">
                          {typeof rule === 'object' && rule !== null && 'label' in rule ? (
                            <>
                              <Text className="font-semibold">{rule.label} </Text>
                              {rule.text}
                            </>
                          ) : (
                            `• ${rule}`
                          )}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>

                {selectedType === type.id && (
                  <View className="w-6 h-6 bg-cta rounded-full items-center justify-center">
                    <Ionicons name="checkmark" size={16} color="white" />
                  </View>
                )}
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
          <View className="flex-row items-center mb-2">
            <View style={{ marginRight: 10 }}>
              <SvgIcon
                source={DicaIcon}
                width={28}
                height={28}
              />
            </View>
            <Text className="text-base text-blue-800 font-semibold">
              Por que isso importa?
            </Text>
          </View>
          <Text className="text-blue-700 text-sm">
            Produtos exclusivos ganham destaque especial na plataforma e atraem compradores que buscam peças diferenciadas.
          </Text>
        </View>
      </ScrollView>

    </View>
  );
}
