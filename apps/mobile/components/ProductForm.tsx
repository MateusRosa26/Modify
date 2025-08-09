import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Image,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import CategorySelector from './CategorySelector';
import SizeGuide from './SizeGuide';
import ColorSelector from './ColorSelector';

interface ProductFormProps {
  onSubmit: (data: any) => void;
  isSubmitting?: boolean;
  submitButtonText?: string;
  initialData?: any;
  showGuides?: boolean;
}

export default function ProductForm({
  onSubmit,
  isSubmitting = false,
  submitButtonText = 'Salvar',
  initialData = {},
  showGuides = false,
}: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: initialData.name || '',
    description: initialData.description || '',
    price: initialData.price || '',
    mainCategory: initialData.mainCategory || '',
    subcategory: initialData.subcategory || '',
    images: initialData.images || [],
    sizes: initialData.sizes || [],
    colors: initialData.colors || [],
    materials: initialData.materials || '',
    care_instructions: initialData.care_instructions || '',
    ...initialData,
  });

  const [customSizes, setCustomSizes] = useState<Array<{
    name: string;
    bust: string;
    waist: string;
    hips: string;
    length: string;
    description: string;
  }>>([]);

  const [customColors, setCustomColors] = useState<Array<{
    name: string;
    hex: string;
  }>>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome do produto é obrigatório';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Preço deve ser maior que zero';
    }

    if (!formData.mainCategory.trim()) {
      newErrors.mainCategory = 'Categoria principal é obrigatória';
    }

    if (formData.images.length === 0) {
      newErrors.images = 'Pelo menos uma foto é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, result.assets[0].uri],
        }));
        setErrors(prev => ({ ...prev, images: '' }));
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao selecionar imagem');
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const addSize = (size: string) => {
    if (!formData.sizes.includes(size)) {
      setFormData(prev => ({
        ...prev,
        sizes: [...prev.sizes, size],
      }));
    }
  };

  const removeSize = (size: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.filter(s => s !== size),
    }));
  };

  const toggleSize = (size: string) => {
    if (formData.sizes.includes(size)) {
      removeSize(size);
    } else {
      addSize(size);
    }
  };

  const addCustomSize = (customSize: {
    name: string;
    bust: string;
    waist: string;
    hips: string;
    length: string;
    description: string;
  }) => {
    if (!customSizes.some(s => s.name === customSize.name)) {
      setCustomSizes(prev => [...prev, customSize]);
    }
  };

  const removeCustomSize = (sizeName: string) => {
    setCustomSizes(prev => prev.filter(s => s.name !== sizeName));
    // Also remove from selected sizes if it was selected
    if (formData.sizes.includes(sizeName)) {
      removeSize(sizeName);
    }
  };

  // Color management functions
  const toggleColor = (color: string) => {
    if (formData.colors.includes(color)) {
      setFormData(prev => ({
        ...prev,
        colors: prev.colors.filter(c => c !== color),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        colors: [...prev.colors, color],
      }));
    }
  };

  const addCustomColor = (customColor: { name: string; hex: string }) => {
    if (!customColors.some(c => c.name === customColor.name)) {
      setCustomColors(prev => [...prev, customColor]);
    }
  };

  const removeCustomColor = (colorName: string) => {
    setCustomColors(prev => prev.filter(c => c.name !== colorName));
    // Also remove from selected colors if it was selected
    if (formData.colors.includes(colorName)) {
      setFormData(prev => ({
        ...prev,
        colors: prev.colors.filter(c => c !== colorName),
      }));
    }
  };

  return (
    <ScrollView className="flex-1">
      {/* Informações Básicas */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-4">
          Informações Básicas
        </Text>

        {/* Nome */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Nome do Produto *
          </Text>
          <TextInput
            className={`border rounded-lg px-3 py-3 text-gray-900 ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
            value={formData.name}
            onChangeText={(text) => {
              setFormData(prev => ({ ...prev, name: text }));
              if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
            }}
            placeholder="Ex: Vestido Floral Verão"
          />
          {errors.name && (
            <Text className="text-red-500 text-sm mt-1">{errors.name}</Text>
          )}
        </View>

        {/* Descrição */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Descrição *
          </Text>
          <TextInput
            className={`border rounded-lg px-3 py-3 text-gray-900 ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            value={formData.description}
            onChangeText={(text) => {
              setFormData(prev => ({ ...prev, description: text }));
              if (errors.description) setErrors(prev => ({ ...prev, description: '' }));
            }}
            placeholder="Descreva seu produto detalhadamente..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          {errors.description && (
            <Text className="text-red-500 text-sm mt-1">{errors.description}</Text>
          )}
        </View>

        {/* Preço */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Preço (R$) *
          </Text>
          <TextInput
            className={`border rounded-lg px-3 py-3 text-gray-900 ${
              errors.price ? 'border-red-500' : 'border-gray-300'
            }`}
            value={formData.price}
            onChangeText={(text) => {
              setFormData(prev => ({ ...prev, price: text }));
              if (errors.price) setErrors(prev => ({ ...prev, price: '' }));
            }}
            placeholder="0,00"
            keyboardType="numeric"
          />
          {errors.price && (
            <Text className="text-red-500 text-sm mt-1">{errors.price}</Text>
          )}
        </View>

        {/* Categoria */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Categoria Principal *
          </Text>
          <Text className="text-xs text-gray-500 mb-2">
            Escolha a categoria principal (obrigatória) e opcionalmente uma subcategoria mais específica.
          </Text>
          <CategorySelector
            selectedMainCategory={formData.mainCategory}
            selectedSubcategory={formData.subcategory}
            onSelectCategory={(mainCategory, subcategory) => {
              setFormData(prev => ({ 
                ...prev, 
                mainCategory, 
                subcategory: subcategory || '' 
              }));
              if (errors.mainCategory) setErrors(prev => ({ ...prev, mainCategory: '' }));
            }}
            error={errors.mainCategory}
          />
        </View>
      </View>

      {/* Fotos */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-4">
          Fotos do Produto *
        </Text>
        
        {showGuides && (
          <View className="bg-blue-50 p-3 rounded-lg mb-4">
            <Text className="text-sm text-blue-800 font-medium mb-2">
              💡 Dicas para fotos de qualidade:
            </Text>
            <Text className="text-sm text-blue-700">
              • Use boa iluminação natural{'\n'}
              • Mostre o produto de diferentes ângulos{'\n'}
              • Use fundo neutro (branco ou cinza){'\n'}
              • Resolução mínima: 800x600px
            </Text>
          </View>
        )}

        <TouchableOpacity
          onPress={pickImage}
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 items-center"
        >
          <Ionicons name="camera-outline" size={32} color="#6B7280" />
          <Text className="text-gray-600 mt-2 font-medium">
            Adicionar Foto
          </Text>
          <Text className="text-gray-500 text-sm">
            Toque para selecionar uma imagem
          </Text>
        </TouchableOpacity>

        {errors.images && (
          <Text className="text-red-500 text-sm mt-1">{errors.images}</Text>
        )}

        {/* Lista de imagens */}
        {formData.images.length > 0 && (
          <View className="mt-4">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Fotos selecionadas ({formData.images.length})
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {formData.images.map((image, index) => (
                <View key={index} className="mr-3 relative">
                  <Image
                    source={{ uri: image }}
                    className="w-20 h-20 rounded-lg"
                  />
                  <TouchableOpacity
                    onPress={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 rounded-full w-6 h-6 items-center justify-center"
                  >
                    <Ionicons name="close" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Tamanhos */}
      <SizeGuide
        selectedSizes={formData.sizes}
        onSizeToggle={toggleSize}
        onCustomSizeAdd={addCustomSize}
        customSizes={customSizes}
        onCustomSizeRemove={removeCustomSize}
      />

      {/* Cores */}
      <ColorSelector
        selectedColors={formData.colors}
        onColorToggle={toggleColor}
        onCustomColorAdd={addCustomColor}
        customColors={customColors}
        onCustomColorRemove={removeCustomColor}
      />

      {/* Informações Adicionais */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-4">
          Informações Adicionais
        </Text>

        {/* Materiais */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Materiais
          </Text>
          <TextInput
            className="border border-gray-300 rounded-lg px-3 py-3 text-gray-900"
            value={formData.materials}
            onChangeText={(text) => setFormData(prev => ({ ...prev, materials: text }))}
            placeholder="Ex: 100% Algodão, Poliéster"
          />
        </View>

        {/* Instruções de Cuidado */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Instruções de Cuidado
          </Text>
          <TextInput
            className="border border-gray-300 rounded-lg px-3 py-3 text-gray-900"
            value={formData.care_instructions}
            onChangeText={(text) => setFormData(prev => ({ ...prev, care_instructions: text }))}
            placeholder="Ex: Lavar a mão, não usar alvejante"
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>
      </View>

      {/* Botão Submit */}
      <TouchableOpacity
        onPress={handleSubmit}
        disabled={isSubmitting}
        className={`rounded-lg py-4 px-6 ${
          isSubmitting ? 'bg-gray-400' : 'bg-green-600'
        }`}
      >
        <Text className="text-white text-center font-semibold text-lg">
          {isSubmitting ? 'Salvando...' : submitButtonText}
        </Text>
      </TouchableOpacity>

      <View className="h-8" />
    </ScrollView>
  );
}
