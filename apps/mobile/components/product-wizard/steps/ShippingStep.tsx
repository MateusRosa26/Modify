// =====================================================
// SHIPPING STEP - PASSO 9 DO WIZARD
// =====================================================

import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image } from 'react-native';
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
            Defina o peso e dimensões do produto para cálculo de frete
          </Text>
        </View>

        {/* Peso do Produto */}
        <View className="mb-6">
          <View className="flex-row items-center mb-4">
            <Image
              source={require('../../../assets/Icons/Cadastro de Produto/Peso do produto.webp')}
              style={{ width: 28, height: 28, marginRight: 10 }}
              resizeMode="contain"
            />
            <Text className="text-lg font-semibold text-gray-900">
              Peso do Produto
            </Text>
          </View>
          <View className="flex-row items-center space-x-2">
            <TextInput
              className="flex-1 bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
              placeholder="Ex: 250"
              value={weight}
              onChangeText={handleWeightChange}
              keyboardType="numeric"
            />
            <Text className="text-gray-600 font-medium">gramas</Text>
          </View>
          <Text className="text-gray-500 text-sm mt-1">
            Peso em gramas (ex: 250 para 250g)
          </Text>
          {errors.weight && (
            <Text className="text-red-600 text-sm mt-1">{errors.weight}</Text>
          )}
        </View>

        {/* Dimensões do Pacote */}
        <View className="mb-6">
          <View className="flex-row items-center mb-4">
            <Image
              source={require('../../../assets/Icons/Cadastro de Produto/Dimensoes do pacote.webp')}
              style={{ width: 28, height: 28, marginRight: 10 }}
              resizeMode="contain"
            />
            <Text className="text-lg font-semibold text-gray-900">
              Dimensões do Pacote
            </Text>
          </View>
          <Text className="text-gray-600 mb-3">
            Dimensões da embalagem para envio (em centímetros)
          </Text>
          
          <View className="space-y-3">
            <View>
              <Text className="text-gray-700 font-medium mb-1">Comprimento</Text>
              <View className="flex-row items-center space-x-2">
                <TextInput
                  className="flex-1 bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Ex: 30"
                  value={length}
                  onChangeText={(value) => handleDimensionChange(value, setLength)}
                  keyboardType="numeric"
                />
                <Text className="text-gray-600 font-medium">cm</Text>
              </View>
            </View>

            <View>
              <Text className="text-gray-700 font-medium mb-1">Largura</Text>
              <View className="flex-row items-center space-x-2">
                <TextInput
                  className="flex-1 bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Ex: 20"
                  value={width}
                  onChangeText={(value) => handleDimensionChange(value, setWidth)}
                  keyboardType="numeric"
                />
                <Text className="text-gray-600 font-medium">cm</Text>
              </View>
            </View>

            <View>
              <Text className="text-gray-700 font-medium mb-1">Altura</Text>
              <View className="flex-row items-center space-x-2">
                <TextInput
                  className="flex-1 bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Ex: 5"
                  value={height}
                  onChangeText={(value) => handleDimensionChange(value, setHeight)}
                  keyboardType="numeric"
                />
                <Text className="text-gray-600 font-medium">cm</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Campos Opcionais */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">
            📋 Informações Adicionais (Opcionais)
          </Text>
          
          <View className="space-y-4">
            <View>
              <Text className="text-gray-700 font-medium mb-1">Tipo de Embalagem</Text>
              <TextInput
                className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Ex: Caixa, Envelope, Saco"
                value={packageType}
                onChangeText={setPackageType}
              />
            </View>

            <View>
              <Text className="text-gray-700 font-medium mb-1">Fragilidade</Text>
              <TextInput
                className="bg-gray-50 border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Ex: Frágil, Resistente"
                value={fragility}
                onChangeText={setFragility}
              />
            </View>
          </View>
        </View>

        {/* Informação adicional */}
        <View className="mt-6 p-4 bg-blue-50 rounded-lg">
          <View className="flex-row items-center mb-2">
            <Image
              source={require('../../../assets/Icons/Cadastro de Produto/Dica.webp')}
              style={{ width: 28, height: 28, marginRight: 10 }}
              resizeMode="contain"
            />
            <Text className="text-base text-blue-800 font-semibold">
              Dica Importante:
            </Text>
          </View>
          <Text className="text-blue-700 text-sm leading-5">
            As informações de peso e dimensões são essenciais para o cálculo correto do frete. 
            Certifique-se de que os valores estão em gramas e centímetros.
          </Text>
        </View>
      </ScrollView>

      {/* Navegação removida - usando navegação global */}
    </View>
  );
}