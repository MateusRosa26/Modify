// =====================================================
// PASSO 4: INFORMAÇÕES BÁSICAS DO PRODUTO
// =====================================================

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps } from '../../../types/product-wizard';
import { formatCurrencyInput, parseFormattedValue, formatCurrency } from '../../../utils/format';
import SvgIcon from '../../SvgIcon';
import DicaIcon from '../../../assets/Icons/Cadastro de Produto/Dica.svg';

export function BasicInfoStep({ data, onUpdate, onNext, errors }: StepProps) {
  const [name, setName] = useState(data.name || '');
  const [description, setDescription] = useState(data.description || '');
  const [price, setPrice] = useState(data.price ? formatCurrency(data.price) : '0,00');
  const [cuidados, setCuidados] = useState(data.cuidadosConservacao || '');

  // Atualizar dados sempre que os campos mudarem
  React.useEffect(() => {
    // Converter preço formatado (1.000,00) de volta para número
    const priceValue = parseFormattedValue(price);
    
    onUpdate({
      name: name.trim(),
      description: description.trim(),
      price: priceValue,
      cuidadosConservacao: cuidados.trim() || undefined,
    });
  }, [name, description, price, cuidados, onUpdate]);

  const handlePriceChange = (value: string) => {
    const formatted = formatCurrencyInput(value);
    setPrice(formatted);
  };

  const handleNext = () => {
    // Validações
    const validationErrors: string[] = [];

    if (!name.trim()) {
      validationErrors.push('Nome do produto é obrigatório');
    }

    if (!description.trim()) {
      validationErrors.push('Descrição é obrigatória');
    }

    if (!price.trim()) {
      validationErrors.push('Preço é obrigatório');
    } else {
      // Converter preço formatado (1.000,00) para número
      const priceValue = parseFormattedValue(price);
      if (isNaN(priceValue) || priceValue <= 0) {
        validationErrors.push('Preço deve ser um valor válido maior que zero');
      }
    }


    if (validationErrors.length > 0) {
      Alert.alert('Erro de Validação', validationErrors.join('\n'));
      return;
    }

    // Dados já foram atualizados pelo useEffect

    onNext();
  };

  const canGoNext = name.trim() && description.trim() && price.trim();

  return (
    <ScrollView className="flex-1 bg-background">
      {/* Header */}
      <View className="p-4 bg-cardBg-primary border-b border-neutral-100">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Informações essenciais
        </Text>
        <Text className="text-text-secondary text-sm leading-5">
          Conte mais sobre o produto que você está cadastrando
        </Text>
      </View>

      <View className="p-4 space-y-4">
        {/* Nome do Produto */}
        <View>
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-lg font-semibold text-text-primary">
              Nome do Produto *
            </Text>
            <View className="flex-row items-center gap-2">
              <Text className={`text-xs ${name.length < 3 ? 'text-error-500' : 'text-text-muted'}`}>
                {name.length}/100
              </Text>
              {name.length < 3 && name.length > 0 && (
                <Text className="text-xs text-error-500">
                  Mín. 3
                </Text>
              )}
            </View>
          </View>
          <TextInput
            className="bg-white border border-neutral-200 rounded-xl px-4 py-3 text-text-primary text-base"
            placeholder="Ex: Camiseta Básica Algodão"
            value={name}
            onChangeText={setName}
            maxLength={100}
          />
        </View>

        {/* Descrição Completa */}
        <View className="mt-6">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-lg font-semibold text-text-primary">
              Descrição Completa *
            </Text>
            <View className="flex-row items-center gap-2">
              <Text className={`text-xs ${description.length < 10 ? 'text-error-500' : 'text-text-muted'}`}>
                {description.length}/1500
              </Text>
              {description.length < 10 && description.length > 0 && (
                <Text className="text-xs text-error-500">
                  Mín. 10
                </Text>
              )}
            </View>
          </View>
          <TextInput
            className="bg-white border border-neutral-200 rounded-xl px-4 py-3 text-text-primary text-base"
            placeholder="Descreva detalhadamente seu produto, materiais, cuidados, etc."
            value={description}
            onChangeText={setDescription}
            maxLength={1500}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Cuidados e Conservação */}
        <View className="mt-6">
          <Text className="text-lg font-semibold text-text-primary mb-2">
            Cuidados e Conservação
          </Text>
          <TextInput
            className="bg-white border border-neutral-200 rounded-xl px-4 py-3 text-text-primary text-base"
            placeholder="Ex: Lavar à mão, não usar alvejante, passar a ferro em temperatura baixa..."
            value={cuidados}
            onChangeText={setCuidados}
            maxLength={500}
            multiline
            numberOfLines={4}
          />
          <Text className="text-xs text-text-muted mt-1 text-right">
            {cuidados.length}/500
          </Text>
        </View>

        {/* Preço Normal */}
        <View className="mt-6">
          <Text className="text-lg font-semibold text-text-primary mb-2">
            Preço *
          </Text>
          <View className="relative">
            <TextInput
              className="bg-white border border-neutral-200 rounded-xl px-4 py-3 pl-12 text-text-primary text-base"
              placeholder="0,00"
              value={price}
              onChangeText={handlePriceChange}
              keyboardType="numeric"
            />
            <View className="absolute left-4 top-0 bottom-0 justify-center">
              <Text className="text-lg text-text-primary font-medium">R$</Text>
            </View>
          </View>
        </View>

        {/* Resumo das Informações */}
        <View className="bg-neutral-50 rounded-xl p-3 mt-6">
          <Text className="text-base font-semibold text-text-primary mb-2">
            Confira os dados:
          </Text>
          <View className="space-y-1">
            <Text className="text-sm text-text-secondary leading-5">
              <Text className="font-semibold">Nome:</Text> {name || 'Não informado'}
            </Text>
            <Text className="text-sm text-text-secondary leading-5">
              <Text className="font-semibold">Preço:</Text> {price ? `R$ ${price}` : 'Não informado'}
            </Text>
            <Text className="text-sm text-text-secondary leading-5">
              <Text className="font-semibold">Descrição:</Text> {description || 'Não informada'}
            </Text>
          </View>
        </View>

        {/* Dica */}
        <View className="mt-3 p-3 bg-blue-50 rounded-lg">
          <View className="flex-row items-center mb-1">
            <View style={{ marginRight: 8 }}>
              <SvgIcon
                source={DicaIcon}
                width={24}
                height={24}
              />
            </View>
            <Text className="text-base text-blue-800 font-semibold">
              Dica
            </Text>
          </View>
          <Text className="text-sm text-blue-700 leading-5">
            Descrições completas ajudam o cliente a decidir e reduzem devoluções. Conte sobre tecido, caimento, inspiração da peça!
          </Text>
        </View>
      </View>

    </ScrollView>
  );
}
