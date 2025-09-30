// =====================================================
// PASSO 4: INFORMAÇÕES BÁSICAS DO PRODUTO
// =====================================================

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps } from '../../../types/product-wizard';

export function BasicInfoStep({ data, onUpdate, onNext, errors }: StepProps) {
  const [name, setName] = useState(data.name || '');
  const [description, setDescription] = useState(data.description || '');
  const [price, setPrice] = useState(data.price ? data.price.toFixed(2).replace('.', ',') : '0,00');

  // Atualizar dados sempre que os campos mudarem
  React.useEffect(() => {
    onUpdate({
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price.replace(',', '.')) || 0,
    });
  }, [name, description, price, onUpdate]);

  // Função para formatar preço automaticamente
  const formatPrice = (value: string) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');
    
    if (numbers === '') return '0,00';
    
    // Converte para centavos e formata
    const cents = parseInt(numbers);
    const formatted = (cents / 100).toFixed(2).replace('.', ',');
    
    return formatted;
  };

  const handlePriceChange = (value: string) => {
    const formatted = formatPrice(value);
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
      // Converter preço formatado (0,00) para número
      const priceValue = parseFloat(price.replace(',', '.'));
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
      <View className="p-6 bg-cardBg-primary border-b border-neutral-100">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Informações Básicas
        </Text>
        <Text className="text-text-secondary">
          Preencha as informações principais do seu produto
        </Text>
      </View>

      <View className="p-6 space-y-8">
        {/* Nome do Produto */}
        <View>
          <Text className="text-lg font-semibold text-text-primary mb-2">
            Nome do Produto *
          </Text>
          <TextInput
            className="bg-white border border-neutral-200 rounded-xl px-4 py-4 text-text-primary text-base"
            placeholder="Ex: Camiseta Básica Algodão"
            value={name}
            onChangeText={setName}
            maxLength={100}
          />
          <Text className="text-xs text-text-muted mt-1">
            {name.length}/100 caracteres
          </Text>
        </View>


        {/* Descrição Completa */}
        <View>
          <Text className="text-lg font-semibold text-text-primary mb-2">
            Descrição Completa *
          </Text>
          <TextInput
            className="bg-white border border-neutral-200 rounded-xl px-4 py-4 text-text-primary text-base"
            placeholder="Descreva detalhadamente seu produto, materiais, cuidados, etc."
            value={description}
            onChangeText={setDescription}
            maxLength={1500}
            multiline
            numberOfLines={6}
          />
          <Text className={`text-xs mt-1 ${description.length < 10 ? 'text-error-500' : 'text-text-muted'}`}>
            {description.length}/1500 caracteres (mínimo 10)
            {description.length < 10 && description.length > 0 && (
              <Text className="text-error-500"> - Adicione mais {10 - description.length} caracteres</Text>
            )}
          </Text>
        </View>

        {/* Preço Normal */}
        <View>
          <Text className="text-lg font-semibold text-text-primary mb-2">
            Preço Normal (R$) *
          </Text>
          <View className="flex-row items-center">
            <Text className="text-lg text-text-primary mr-2">R$</Text>
            <TextInput
              className="flex-1 bg-white border border-neutral-200 rounded-xl px-4 py-4 text-text-primary text-base"
              placeholder="0,00"
              value={price}
              onChangeText={handlePriceChange}
              keyboardType="numeric"
            />
          </View>
        </View>


        {/* Resumo das Informações */}
        <View className="bg-neutral-50 rounded-xl p-4">
          <Text className="text-sm font-semibold text-text-primary mb-2">
            Resumo das Informações:
          </Text>
          <View className="space-y-1">
            <Text className="text-sm text-text-secondary">
              <Text className="font-medium">Nome:</Text> {name || 'Não informado'}
            </Text>
            <Text className="text-sm text-text-secondary">
              <Text className="font-medium">Preço:</Text> {price ? `R$ ${price}` : 'Não informado'}
            </Text>
            <Text className="text-sm text-text-secondary">
              <Text className="font-medium">Descrição:</Text> {description || 'Não informada'}
            </Text>
          </View>
        </View>
      </View>

    </ScrollView>
  );
}
