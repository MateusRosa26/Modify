import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Modal, TextInput, ScrollView, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ColorOption {
  name: string;
  hex: string;
  description: string;
}

interface ColorSelectorProps {
  selectedColors: string[];
  onColorToggle: (color: string) => void;
  onCustomColorAdd: (customColor: { name: string; hex: string }) => void;
  customColors: Array<{ name: string; hex: string }>;
  onCustomColorRemove: (colorName: string) => void;
}

// Cores essenciais para moda
const STANDARD_COLORS: ColorOption[] = [
  // Cores Neutras
  { name: 'Preto', hex: '#000000', description: 'Preto clássico' },
  { name: 'Branco', hex: '#FFFFFF', description: 'Branco puro' },
  { name: 'Cinza', hex: '#808080', description: 'Cinza neutro' },
  { name: 'Bege', hex: '#F5F5DC', description: 'Bege neutro' },
  { name: 'Marrom', hex: '#8B4513', description: 'Marrom clássico' },
  
  // Cores Básicas
  { name: 'Azul', hex: '#0000FF', description: 'Azul royal' },
  { name: 'Vermelho', hex: '#FF0000', description: 'Vermelho vibrante' },
  { name: 'Verde', hex: '#008000', description: 'Verde esmeralda' },
  { name: 'Rosa', hex: '#FFC0CB', description: 'Rosa suave' },
  { name: 'Amarelo', hex: '#FFFF00', description: 'Amarelo vibrante' },
  
  // Cores de Tendência
  { name: 'Azul Marinho', hex: '#000080', description: 'Azul marinho' },
  { name: 'Coral', hex: '#FF7F50', description: 'Coral vibrante' },
  { name: 'Lavanda', hex: '#E6E6FA', description: 'Lavanda suave' },
  { name: 'Verde Oliva', hex: '#808000', description: 'Verde oliva' },
  { name: 'Bordô', hex: '#800020', description: 'Bordô elegante' },
];

// Paleta expandida para cores customizadas
const EXTENDED_COLORS = [
  // Vermelhos
  '#FF0000', '#DC143C', '#B22222', '#8B0000', '#FF4500', '#FF6347', '#FF7F50',
  // Laranjas
  '#FFA500', '#FF8C00', '#FF7F00', '#FF6B35', '#FF4500',
  // Amarelos
  '#FFFF00', '#FFD700', '#FFA500', '#FF8C00', '#FFD700',
  // Verdes
  '#00FF00', '#32CD32', '#228B22', '#006400', '#008000', '#228B22', '#32CD32',
  // Azuis
  '#0000FF', '#4169E1', '#1E90FF', '#00BFFF', '#87CEEB', '#4682B4', '#191970',
  // Roxos
  '#800080', '#9932CC', '#8A2BE2', '#9370DB', '#BA55D3', '#DA70D6', '#FF00FF',
  // Rosas
  '#FFC0CB', '#FFB6C1', '#FF69B4', '#FF1493', '#DB7093', '#FF69B4',
  // Tons de Cinza
  '#000000', '#1A1A1A', '#333333', '#4D4D4D', '#666666', '#808080', '#999999', '#B3B3B3', '#CCCCCC', '#E6E6E6', '#FFFFFF',
];

export default function ColorSelector({
  selectedColors,
  onColorToggle,
  onCustomColorAdd,
  customColors,
  onCustomColorRemove,
}: ColorSelectorProps) {
  const [showCustomColorModal, setShowCustomColorModal] = useState(false);
  const [customColorData, setCustomColorData] = useState({ name: '', hex: '#FF0000' });
  const [showAllColors, setShowAllColors] = useState(false);
  const [showColorPalette, setShowColorPalette] = useState(false);

  const handleAddCustomColor = () => {
    if (!customColorData.name.trim()) {
      Alert.alert('Erro', 'Por favor, insira um nome para a cor.');
      return;
    }

    if (!customColorData.hex || customColorData.hex === '#') {
      Alert.alert('Erro', 'Por favor, selecione uma cor.');
      return;
    }

    // Verificar se a cor já existe
    const allColors = [...STANDARD_COLORS.map(c => c.name), ...customColors.map(c => c.name)];
    if (allColors.includes(customColorData.name)) {
      Alert.alert('Erro', 'Uma cor com este nome já existe.');
      return;
    }

    onCustomColorAdd({
      name: customColorData.name.trim(),
      hex: customColorData.hex,
    });

    resetCustomColorForm();
  };

  const resetCustomColorForm = () => {
    setCustomColorData({ name: '', hex: '#FF0000' });
    setShowCustomColorModal(false);
    setShowColorPalette(false);
  };

  const handleColorSelect = (hex: string) => {
    setCustomColorData({ ...customColorData, hex });
    setShowColorPalette(false);
  };

  const ColorItem = ({ color, isCustom = false }: { color: ColorOption | { name: string; hex: string }, isCustom?: boolean }) => {
    const isSelected = selectedColors.includes(color.name);
    
    return (
      <TouchableOpacity
        onPress={() => onColorToggle(color.name)}
        className={`mr-2 mb-2 px-3 py-2 rounded-full flex-row items-center border ${
          isSelected 
            ? 'bg-purple-100 border-purple-300' 
            : 'bg-gray-50 border-gray-200'
        }`}
      >
        <View 
          className="w-4 h-4 rounded-full mr-2 border border-gray-300"
          style={{ backgroundColor: color.hex }}
        />
        <Text className={`text-sm font-medium ${
          isSelected ? 'text-purple-800' : 'text-gray-700'
        }`}>
          {color.name}
        </Text>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={16} color="#7C3AED" className="ml-1" />
        )}
      </TouchableOpacity>
    );
  };

  // Calcular quantas cores mostrar inicialmente (2 linhas)
  const colorsPerRow = 3;
  const initialColorsToShow = colorsPerRow * 2; // 2 linhas
  const colorsToShow = showAllColors ? STANDARD_COLORS : STANDARD_COLORS.slice(0, initialColorsToShow);

  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-gray-900">Cores Disponíveis</Text>
        <TouchableOpacity 
          onPress={() => setShowCustomColorModal(true)} 
          className="flex-row items-center bg-purple-50 px-3 py-2 rounded-lg"
        >
          <Ionicons name="add-circle-outline" size={16} color="#7C3AED" />
          <Text className="text-purple-600 font-medium ml-1">Adicionar Cor</Text>
        </TouchableOpacity>
      </View>

      {/* Cores Padrão */}
      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-3">Cores Padrão</Text>
        <View className="flex-row flex-wrap">
          {colorsToShow.map((color) => (
            <ColorItem key={color.name} color={color} />
          ))}
        </View>
        
        {/* Botão "Mostrar Mais/Menos" */}
        {STANDARD_COLORS.length > initialColorsToShow && (
          <TouchableOpacity
            onPress={() => setShowAllColors(!showAllColors)}
            className="mt-3 flex-row items-center justify-center py-2 px-4 bg-gray-100 rounded-lg"
          >
            <Ionicons 
              name={showAllColors ? "chevron-up" : "chevron-down"} 
              size={16} 
              color="#6B7280" 
            />
            <Text className="text-gray-600 font-medium ml-1">
              {showAllColors ? 'Mostrar Menos' : `Mostrar Mais (${STANDARD_COLORS.length - initialColorsToShow} cores)`}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Cores Personalizadas */}
      {customColors.length > 0 && (
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-3">Cores Personalizadas</Text>
          <View className="flex-row flex-wrap">
            {customColors.map((color) => (
              <View key={color.name} className="relative">
                <ColorItem color={color} isCustom={true} />
                <TouchableOpacity 
                  onPress={() => onCustomColorRemove(color.name)} 
                  className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
                >
                  <Ionicons name="close" size={12} color="white" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Modal para Adicionar Cor Personalizada */}
      <Modal 
        visible={showCustomColorModal} 
        transparent 
        animationType="slide" 
        onRequestClose={resetCustomColorForm}
      >
        <View className="flex-1 bg-black bg-opacity-50 justify-center items-center p-4">
          <ScrollView className="w-full max-w-sm" showsVerticalScrollIndicator={false}>
            <View className="bg-white rounded-lg p-6">
              <Text className="text-lg font-semibold text-gray-900 mb-4">
                Adicionar Cor Personalizada
              </Text>
              <Text className="text-sm text-gray-600 mb-4">
                Adicione uma cor específica que não está na lista padrão.
              </Text>

              {/* Nome da Cor */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-gray-700 mb-2">Nome da Cor</Text>
                <TextInput
                  value={customColorData.name}
                  onChangeText={(text) => setCustomColorData({ ...customColorData, name: text })}
                  placeholder="Ex: Verde Esmeralda"
                  className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                  maxLength={30}
                />
              </View>

              {/* Seletor de Cor */}
              <View className="mb-6">
                <Text className="text-sm font-medium text-gray-700 mb-2">Cor</Text>
                
                {/* Preview da cor selecionada */}
                <View className="mb-3 flex-row items-center justify-center p-3 bg-gray-50 rounded-lg">
                  <View 
                    className="w-12 h-12 rounded-full mr-3 border border-gray-300"
                    style={{ backgroundColor: customColorData.hex }}
                  />
                  <View>
                    <Text className="text-sm text-gray-600 font-mono">{customColorData.hex}</Text>
                    <Text className="text-xs text-gray-500">Cor selecionada</Text>
                  </View>
                </View>

                {/* Input manual de hex */}
                <View className="mb-3">
                  <Text className="text-sm font-medium text-gray-700 mb-2">Código da Cor (Hex)</Text>
                  <TextInput
                    value={customColorData.hex}
                    onChangeText={(text) => setCustomColorData({ ...customColorData, hex: text })}
                    placeholder="#FF0000"
                    className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 font-mono"
                    maxLength={7}
                  />
                </View>

                {/* Botão para abrir paleta */}
                <TouchableOpacity
                  onPress={() => setShowColorPalette(true)}
                  className="bg-purple-600 p-4 rounded-lg items-center"
                >
                  <Text className="text-white font-medium">Escolher da Paleta</Text>
                  <Text className="text-white text-xs mt-1">+50 cores disponíveis</Text>
                </TouchableOpacity>
              </View>

              {/* Botões */}
              <View className="flex-row space-x-3">
                <TouchableOpacity 
                  onPress={resetCustomColorForm} 
                  className="flex-1 bg-gray-200 py-3 rounded-lg items-center"
                >
                  <Text className="text-gray-700 font-medium">Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={handleAddCustomColor} 
                  className="flex-1 bg-purple-600 py-3 rounded-lg items-center"
                >
                  <Text className="text-white font-medium">Adicionar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Modal da Paleta de Cores */}
      <Modal 
        visible={showColorPalette} 
        transparent 
        animationType="slide" 
        onRequestClose={() => setShowColorPalette(false)}
      >
        <View className="flex-1 bg-black bg-opacity-50 justify-center items-center p-4">
          <View className="bg-white rounded-lg p-6 w-full max-w-sm">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Paleta de Cores
            </Text>
            <Text className="text-sm text-gray-600 mb-4">
              Selecione uma cor da paleta.
            </Text>
            
            {/* Preview da cor atual */}
            <View className="mb-6 flex-row items-center justify-center p-4 bg-gray-50 rounded-lg">
              <View 
                className="w-16 h-16 rounded-full mr-4 border border-gray-300"
                style={{ backgroundColor: customColorData.hex }}
              />
              <View>
                <Text className="text-sm text-gray-600 font-mono">{customColorData.hex}</Text>
                <Text className="text-xs text-gray-500">Cor selecionada</Text>
              </View>
            </View>

            {/* Paleta de Cores */}
            <ScrollView className="max-h-80" showsVerticalScrollIndicator={false}>
              <View className="flex-row flex-wrap justify-center">
                {EXTENDED_COLORS.map((hex, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleColorSelect(hex)}
                    className="w-8 h-8 m-1 rounded border border-gray-300"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </View>
            </ScrollView>

            <View className="flex-row space-x-3 mt-4">
              <TouchableOpacity 
                onPress={() => setShowColorPalette(false)} 
                className="flex-1 bg-gray-200 py-3 rounded-lg items-center"
              >
                <Text className="text-gray-700 font-medium">Fechar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setShowColorPalette(false)} 
                className="flex-1 bg-purple-600 py-3 rounded-lg items-center"
              >
                <Text className="text-white font-medium">Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

