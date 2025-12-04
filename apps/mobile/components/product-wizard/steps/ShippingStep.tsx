// =====================================================
// SHIPPING STEP - PASSO 9 DO WIZARD
// =====================================================

import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import SvgIcon from '../../SvgIcon';
import DimensoesPacoteIcon from '../../../assets/Icons/Cadastro de Produto/Dimensoes do pacote.svg';
import PesoProdutoIcon from '../../../assets/Icons/Cadastro de Produto/Peso do produto.svg';
import DicaIcon from '../../../assets/Icons/Cadastro de Produto/Dica.svg';
// StepNavigation removido - usando navegação global

interface ShippingStepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors: any;
}

export function ShippingStep({ 
  data, 
  onUpdate, 
  onNext, 
  onPrevious, 
  errors 
}: ShippingStepProps) {
  // Estados locais
  const [weight, setWeight] = useState('');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [packageType, setPackageType] = useState('');
  const [fragility, setFragility] = useState('');

  // Inicializar apenas uma vez quando o componente monta
  useEffect(() => {
    if (data) {
      setWeight(data.weight ? data.weight.toString() : '');
      setLength(data.packageLength ? data.packageLength.toString() : '');
      setWidth(data.packageWidth ? data.packageWidth.toString() : '');
      setHeight(data.packageHeight ? data.packageHeight.toString() : '');
      setPackageType(data.packageType || '');
      setFragility(data.fragility || '');
    }
  }, []); // Apenas na montagem

  // Atualizar dados do wizard quando campos mudarem
  const updateWizardData = () => {
    onUpdate({
      weight: weight ? parseFloat(weight) : null,
      packageLength: length ? parseFloat(length) : null,
      packageWidth: width ? parseFloat(width) : null,
      packageHeight: height ? parseFloat(height) : null,
      packageType: packageType || null,
      fragility: fragility || null,
    });
  };

  // Atualizar dados quando campos mudarem
  useEffect(() => {
    updateWizardData();
  }, [weight, length, width, height, packageType, fragility]);

  const handleNext = () => {
    if (canGoNext()) {
      onNext();
    }
  };

  const canGoNext = () => {
    return weight && length && width && height;
  };

  const formatNumber = (value: string) => {
    return value.replace(/[^0-9.]/g, '');
  };

  const handleWeightChange = (value: string) => {
    const formatted = formatNumber(value);
    setWeight(formatted);
  };

  const handleDimensionChange = (value: string, setter: (value: string) => void) => {
    const formatted = formatNumber(value);
    setter(formatted);
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
        {/* Título */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Informações de Envio
          </Text>
          <Text className="text-gray-600">
            Essas informações calculam o frete para seus clientes
          </Text>
        </View>

        {/* Dimensões do Pacote */}
        <View className="mb-6">
          <View className="flex-row items-center mb-4">
            <View style={{ marginRight: 10 }}>
              <SvgIcon
                Svg={DimensoesPacoteIcon}
                width={28}
                height={28}
                color="#000000"
              />
            </View>
            <Text className="text-lg font-semibold text-gray-900">
              Dimensões do Pacote
            </Text>
          </View>
          <Text className="text-gray-600 mb-3">
            Meça a caixa ou envelope que você vai usar (em cm)
          </Text>
          
          <View className="space-y-3">
            <View>
              <Text className="text-gray-700 font-medium mb-1">Comprimento</Text>
              <View style={{ position: 'relative' }}>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Ex: 30"
                  value={length}
                  onChangeText={(value) => handleDimensionChange(value, setLength)}
                  keyboardType="numeric"
                  style={{ paddingRight: 40 }}
                />
                <View style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center', pointerEvents: 'none' }}>
                  <Text className="text-gray-600 font-medium">cm</Text>
                </View>
              </View>
            </View>

            <View>
              <Text className="text-gray-700 font-medium mb-1">Largura</Text>
              <View style={{ position: 'relative' }}>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Ex: 20"
                  value={width}
                  onChangeText={(value) => handleDimensionChange(value, setWidth)}
                  keyboardType="numeric"
                  style={{ paddingRight: 40 }}
                />
                <View style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center', pointerEvents: 'none' }}>
                  <Text className="text-gray-600 font-medium">cm</Text>
                </View>
              </View>
            </View>

            <View>
              <Text className="text-gray-700 font-medium mb-1">Altura</Text>
              <View style={{ position: 'relative' }}>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Ex: 5"
                  value={height}
                  onChangeText={(value) => handleDimensionChange(value, setHeight)}
                  keyboardType="numeric"
                  style={{ paddingRight: 40 }}
                />
                <View style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center', pointerEvents: 'none' }}>
                  <Text className="text-gray-600 font-medium">cm</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Peso do Produto */}
        <View className="mb-6">
          <View className="flex-row items-center mb-4">
            <View style={{ marginRight: 10 }}>
              <SvgIcon
                Svg={PesoProdutoIcon}
                width={28}
                height={28}
              />
            </View>
            <Text className="text-lg font-semibold text-gray-900">
              Peso do Produto
            </Text>
          </View>
          <Text className="text-gray-600 mb-3">
            Peso com embalagem
          </Text>
          <View style={{ position: 'relative' }}>
            <TextInput
              className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              placeholder="Ex: 0.250"
              value={weight}
              onChangeText={handleWeightChange}
              keyboardType="numeric"
              style={{ paddingRight: 40 }}
            />
            <View style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center', pointerEvents: 'none' }}>
              <Text className="text-gray-600 font-medium">kg</Text>
            </View>
          </View>
          <Text className="text-gray-500 text-sm mt-1">
            Peso em quilogramas (ex: 0.250kg para 250g)
          </Text>
          {errors.weight && (
            <Text className="text-red-600 text-sm mt-1">{errors.weight}</Text>
          )}
        </View>

        {/* Informação adicional */}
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
              Como medir corretamente:
            </Text>
          </View>
          <View className="text-blue-700 text-sm leading-5">
            <Text className="text-blue-700 text-sm leading-5 mb-1">
              1. Embale o produto como se fosse enviar
            </Text>
            <Text className="text-blue-700 text-sm leading-5 mb-1">
              2. Meça o comprimento, largura e altura da embalagem
            </Text>
            <Text className="text-blue-700 text-sm leading-5 mb-2">
              3. Pese tudo junto (produto + embalagem)
            </Text>
            <Text className="text-blue-700 text-sm leading-5">
              Exemplo para camiseta: 25cm × 18cm × 2cm, peso 0.250kg
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Navegação removida - usando navegação global */}
    </View>
  );
}