import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Alert,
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

const STANDARD_COLORS: ColorOption[] = [
  { name: 'Preto', hex: '#000000', description: 'Preto clássico' },
  { name: 'Branco', hex: '#FFFFFF', description: 'Branco puro' },
  { name: 'Azul', hex: '#3B82F6', description: 'Azul vibrante' },
  { name: 'Vermelho', hex: '#EF4444', description: 'Vermelho intenso' },
  { name: 'Verde', hex: '#10B981', description: 'Verde natureza' },
  { name: 'Amarelo', hex: '#F59E0B', description: 'Amarelo sol' },
  { name: 'Rosa', hex: '#EC4899', description: 'Rosa feminino' },
  { name: 'Roxo', hex: '#8B5CF6', description: 'Roxo elegante' },
  { name: 'Laranja', hex: '#F97316', description: 'Laranja vibrante' },
  { name: 'Cinza', hex: '#6B7280', description: 'Cinza neutro' },
  { name: 'Marrom', hex: '#8B4513', description: 'Marrom terra' },
  { name: 'Bege', hex: '#F5F5DC', description: 'Bege suave' },
  { name: 'Azul Marinho', hex: '#1E3A8A', description: 'Azul marinho' },
  { name: 'Verde Oliva', hex: '#808000', description: 'Verde oliva' },
  { name: 'Vinho', hex: '#722F37', description: 'Vinho elegante' },
  { name: 'Coral', hex: '#FF7F50', description: 'Coral vibrante' },
];

export default function ColorSelector({
  selectedColors,
  onColorToggle,
  onCustomColorAdd,
  customColors,
  onCustomColorRemove,
}: ColorSelectorProps) {
  const [showCustomColorModal, setShowCustomColorModal] = useState(false);
  const [customColorData, setCustomColorData] = useState({
    name: '',
    hex: '#',
  });

  const handleAddCustomColor = () => {
    if (!customColorData.name.trim()) {
      Alert.alert('Erro', 'Digite um nome para a cor personalizada');
      return;
    }

    if (customColorData.name.trim().length < 2) {
      Alert.alert('Erro', 'O nome da cor deve ter pelo menos 2 caracteres');
      return;
    }

    if (!customColorData.hex || customColorData.hex === '#') {
      Alert.alert('Erro', 'Selecione uma cor válida');
      return;
    }

    if (STANDARD_COLORS.some(color => color.name.toLowerCase() === customColorData.name.trim().toLowerCase())) {
      Alert.alert('Erro', 'Esta cor já existe na lista padrão');
      return;
    }

    if (customColors.some(color => color.name.toLowerCase() === customColorData.name.trim().toLowerCase())) {
      Alert.alert('Erro', 'Esta cor personalizada já foi adicionada');
      return;
    }

    const newCustomColor = {
      name: customColorData.name.trim(),
      hex: customColorData.hex,
    };

    onCustomColorAdd(newCustomColor);
    setCustomColorData({ name: '', hex: '#' });
    setShowCustomColorModal(false);
  };

  const resetCustomColorForm = () => {
    setCustomColorData({ name: '', hex: '#' });
    setShowCustomColorModal(false);
  };

  const ColorItem = ({ color, isCustom = false }: { color: ColorOption | { name: string; hex: string }, isCustom?: boolean }) => {
    const isSelected = selectedColors.includes(color.name);
    
    return (
      <TouchableOpacity
        onPress={() => onColorToggle(color.name)}
        className={`mr-3 mb-3 px-4 py-3 rounded-lg border-2 ${
          isSelected
            ? 'border-gray-800 bg-gray-100'
            : 'border-gray-200 bg-white'
        }`}
        style={{ minWidth: 100 }}
      >
        <View className="flex-row items-center">
          <View
            className="w-6 h-6 rounded-full mr-3 border border-gray-300"
            style={{ backgroundColor: color.hex }}
          />
          <View className="flex-1">
            <Text
              className={`font-medium text-sm ${
                isSelected ? 'text-gray-900' : 'text-gray-700'
              }`}
            >
              {color.name}
            </Text>
            {!isCustom && (
              <Text className="text-xs text-gray-500">
                {color.description}
              </Text>
            )}
          </View>
          {isSelected && (
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-gray-900">
          Cores Disponíveis
        </Text>
        <TouchableOpacity
          onPress={() => setShowCustomColorModal(true)}
          className="flex-row items-center bg-purple-50 px-3 py-2 rounded-lg"
        >
          <Ionicons name="add-circle-outline" size={16} color="#7C3AED" />
          <Text className="text-purple-600 font-medium ml-1">
            Adicionar Cor
          </Text>
        </TouchableOpacity>
      </View>

      {/* Cores Padrão */}
      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-3">
          Cores Padrão
        </Text>
        <View className="flex-row flex-wrap">
          {STANDARD_COLORS.map((color) => (
            <ColorItem key={color.name} color={color} />
          ))}
        </View>
      </View>

      {/* Cores Personalizadas */}
      {customColors.length > 0 && (
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-3">
            Cores Personalizadas
          </Text>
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

      {/* Dicas */}
      <View className="bg-blue-50 p-3 rounded-lg">
        <Text className="text-sm text-blue-800 font-medium mb-2">
          💡 Dicas para cores:
        </Text>
        <Text className="text-xs text-blue-700 leading-4">
          • Selecione todas as cores disponíveis do produto{'\n'}
          • Use cores personalizadas para tons específicos{'\n'}
          • Mantenha consistência na nomenclatura
        </Text>
      </View>

      {/* Modal para Adicionar Cor Personalizada */}
      <Modal
        visible={showCustomColorModal}
        transparent
        animationType="slide"
        onRequestClose={resetCustomColorForm}
      >
        <View className="flex-1 bg-black bg-opacity-50 justify-center items-center p-4">
          <View className="bg-white rounded-lg p-6 w-full max-w-sm">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Adicionar Cor Personalizada
            </Text>
            
            <Text className="text-sm text-gray-600 mb-4">
              Adicione uma cor específica que não está na lista padrão.
            </Text>

            {/* Nome da Cor */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Nome da Cor *
              </Text>
              <TextInput
                className="border border-gray-300 rounded-lg px-3 py-3 text-gray-900"
                value={customColorData.name}
                onChangeText={(text) => setCustomColorData(prev => ({ ...prev, name: text }))}
                placeholder="Ex: Verde Esmeralda, Azul Turquesa"
                autoFocus
                maxLength={20}
              />
            </View>

            {/* Seletor de Cor */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">
                Selecione a Cor *
              </Text>
              <View className="flex-row flex-wrap">
                {STANDARD_COLORS.slice(0, 12).map((color) => (
                  <TouchableOpacity
                    key={color.name}
                    onPress={() => setCustomColorData(prev => ({ ...prev, hex: color.hex }))}
                    className={`mr-2 mb-2 p-2 rounded-lg border-2 ${
                      customColorData.hex === color.hex
                        ? 'border-gray-800'
                        : 'border-gray-200'
                    }`}
                  >
                    <View
                      className="w-8 h-8 rounded-full"
                      style={{ backgroundColor: color.hex }}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Preview da Cor Selecionada */}
            {customColorData.hex && customColorData.hex !== '#' && (
              <View className="mb-4 bg-gray-50 p-3 rounded-lg">
                <Text className="text-sm font-medium text-gray-700 mb-2">
                  Cor Selecionada:
                </Text>
                <View className="flex-row items-center">
                  <View
                    className="w-8 h-8 rounded-full mr-3 border border-gray-300"
                    style={{ backgroundColor: customColorData.hex }}
                  />
                  <Text className="text-sm text-gray-600">
                    {customColorData.hex}
                  </Text>
                </View>
              </View>
            )}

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
        </View>
      </Modal>
    </View>
  );
}
