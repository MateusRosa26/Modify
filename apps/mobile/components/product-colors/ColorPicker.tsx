import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ColorSwatch from './ColorSwatch';

export interface ColorPickerProps {
  selectedColor: string | null;
  onColorSelect: (hexCode: string) => void;
  onCustomColorAdd?: (color: { name: string; hexCode: string }) => void;
  showCustomColorInput?: boolean;
  showHexInput?: boolean;
  maxSelections?: number;
  allowCustomColors?: boolean;
  colors?: Array<{
    id: string;
    name: string;
    displayName: string;
    hexCode: string;
    category: 'standard' | 'custom' | 'product';
    isCustom: boolean;
    isAvailable: boolean;
  }>;
}

export default function ColorPicker({
  selectedColor,
  onColorSelect,
  onCustomColorAdd,
  showCustomColorInput = true,
  showHexInput = true,
  maxSelections = 1,
  allowCustomColors = true,
  colors = []
}: ColorPickerProps) {
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('');
  const [isAddingCustom, setIsAddingCustom] = useState(false);

  // Validar código hex
  const validateHexCode = (hex: string): boolean => {
    const hexPattern = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexPattern.test(hex);
  };

  // Normalizar código hex
  const normalizeHexCode = (hex: string): string => {
    let normalized = hex.trim().toUpperCase();
    if (!normalized.startsWith('#')) {
      normalized = '#' + normalized;
    }
    return normalized;
  };

  // Adicionar cor customizada
  const handleAddCustomColor = () => {
    if (!customColorName.trim()) {
      Alert.alert('Erro', 'Digite um nome para a cor');
      return;
    }

    if (!customColorHex.trim()) {
      Alert.alert('Erro', 'Digite um código hex para a cor');
      return;
    }

    const normalizedHex = normalizeHexCode(customColorHex);
    
    if (!validateHexCode(normalizedHex)) {
      Alert.alert('Erro', 'Código hex inválido. Use o formato #FF0000 ou #F00');
      return;
    }

    // Verificar se cor já existe
    const existingColor = colors.find(c => 
      c.hexCode.toLowerCase() === normalizedHex.toLowerCase() ||
      c.name.toLowerCase() === customColorName.toLowerCase()
    );

    if (existingColor) {
      Alert.alert('Erro', 'Esta cor já existe');
      return;
    }

    if (onCustomColorAdd) {
      onCustomColorAdd({
        name: customColorName.trim(),
        hexCode: normalizedHex
      });
    }

    // Limpar formulário
    setCustomColorName('');
    setCustomColorHex('');
    setIsAddingCustom(false);
  };

  // Selecionar cor
  const handleColorSelect = (color: any) => {
    if (!color.isAvailable) {
      Alert.alert('Cor indisponível', 'Esta cor não está disponível no momento');
      return;
    }

    onColorSelect(color.hexCode);
  };

  // Agrupar cores por categoria
  const groupedColors = colors.reduce((acc, color) => {
    if (!acc[color.category]) {
      acc[color.category] = [];
    }
    acc[color.category].push(color);
    return acc;
  }, {} as Record<string, typeof colors>);

  return (
    <View className="flex-1">
      {/* Cores disponíveis */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Cores Padrão */}
        {groupedColors.standard && groupedColors.standard.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Cores Padrão
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {groupedColors.standard.map((color) => (
                <ColorSwatch
                  key={color.id}
                  color={color}
                  isSelected={selectedColor === color.hexCode}
                  onSelect={handleColorSelect}
                  showLabel={true}
                  showHexCode={false}
                  showCategory={false}
                  size="medium"
                  variant="circle"
                />
              ))}
            </View>
          </View>
        )}

        {/* Cores Customizadas */}
        {groupedColors.custom && groupedColors.custom.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Minhas Cores
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {groupedColors.custom.map((color) => (
                <ColorSwatch
                  key={color.id}
                  color={color}
                  isSelected={selectedColor === color.hexCode}
                  onSelect={handleColorSelect}
                  showLabel={true}
                  showHexCode={false}
                  showCategory={false}
                  size="medium"
                  variant="circle"
                />
              ))}
            </View>
          </View>
        )}

        {/* Cores de Produto */}
        {groupedColors.product && groupedColors.product.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Cores do Produto
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {groupedColors.product.map((color) => (
                <ColorSwatch
                  key={color.id}
                  color={color}
                  isSelected={selectedColor === color.hexCode}
                  onSelect={handleColorSelect}
                  showLabel={true}
                  showHexCode={false}
                  showCategory={false}
                  size="medium"
                  variant="circle"
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input para adicionar cor customizada */}
      {allowCustomColors && showCustomColorInput && (
        <View className="border-t border-neutral-200 pt-4">
          {!isAddingCustom ? (
            <TouchableOpacity
              onPress={() => setIsAddingCustom(true)}
              className="bg-brand-100 border border-brand-300 rounded-xl p-4 items-center"
            >
              <Ionicons name="add-circle-outline" size={24} color="#FFA368" />
              <Text className="text-brand-700 font-medium mt-1">
                Adicionar Cor Customizada
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="bg-neutral-50 rounded-xl p-4">
              <Text className="text-lg font-semibold text-text-primary mb-4">
                Nova Cor Customizada
              </Text>
              
              {/* Nome da cor */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Nome da Cor
                </Text>
                <TextInput
                  value={customColorName}
                  onChangeText={setCustomColorName}
                  placeholder="Ex: Rosa Vibrante"
                  className="bg-background border border-neutral-300 rounded-lg px-3 py-2 text-text-primary"
                />
              </View>

              {/* Código hex */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Código Hex
                </Text>
                <View className="flex-row items-center">
                  <TextInput
                    value={customColorHex}
                    onChangeText={setCustomColorHex}
                    placeholder="#FF69B4"
                    className="flex-1 bg-background border border-neutral-300 rounded-lg px-3 py-2 text-text-primary font-mono"
                    maxLength={7}
                  />
                  {/* Preview da cor */}
                  <View 
                    className="w-12 h-12 rounded-lg border border-neutral-300 ml-3"
                    style={{ backgroundColor: validateHexCode(normalizeHexCode(customColorHex)) ? normalizeHexCode(customColorHex) : '#E5E7EB' }}
                  />
                </View>
                {customColorHex && !validateHexCode(normalizeHexCode(customColorHex)) && (
                  <Text className="text-xs text-error-500 mt-1">
                    Código hex inválido
                  </Text>
                )}
              </View>

              {/* Botões */}
              <View className="flex-row space-x-3">
                <TouchableOpacity
                  onPress={() => {
                    setIsAddingCustom(false);
                    setCustomColorName('');
                    setCustomColorHex('');
                  }}
                  className="flex-1 bg-neutral-200 rounded-lg py-3 items-center"
                >
                  <Text className="text-neutral-700 font-medium">Cancelar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={handleAddCustomColor}
                  disabled={!customColorName.trim() || !customColorHex.trim() || !validateHexCode(normalizeHexCode(customColorHex))}
                  className={`flex-1 rounded-lg py-3 items-center ${
                    !customColorName.trim() || !customColorHex.trim() || !validateHexCode(normalizeHexCode(customColorHex))
                      ? 'bg-neutral-300'
                      : 'bg-cta'
                  }`}
                >
                  <Text className={`font-medium ${
                    !customColorName.trim() || !customColorHex.trim() || !validateHexCode(normalizeHexCode(customColorHex))
                      ? 'text-neutral-500'
                      : 'text-white'
                  }`}>
                    Adicionar
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Input manual de hex (se habilitado) */}
      {showHexInput && (
        <View className="border-t border-neutral-200 pt-4 mt-4">
          <Text className="text-sm font-medium text-text-secondary mb-2">
            Ou digite o código hex diretamente:
          </Text>
          <View className="flex-row items-center">
            <TextInput
              value={selectedColor || ''}
              onChangeText={(text) => {
                const normalized = normalizeHexCode(text);
                if (validateHexCode(normalized) || text === '') {
                  onColorSelect(text);
                }
              }}
              placeholder="#FF0000"
              className="flex-1 bg-background border border-neutral-300 rounded-lg px-3 py-2 text-text-primary font-mono"
              maxLength={7}
            />
            {/* Preview da cor selecionada */}
            {selectedColor && validateHexCode(selectedColor) && (
              <View 
                className="w-12 h-12 rounded-lg border border-neutral-300 ml-3"
                style={{ backgroundColor: selectedColor }}
              />
            )}
          </View>
        </View>
      )}
    </View>
  );
}
