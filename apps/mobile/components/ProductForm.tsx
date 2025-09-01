import React, { useState, useEffect } from 'react';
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
import SizeTableSelector from './SizeTableSelector';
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
    gender: initialData.gender || null,
    images: initialData.images || [],
    sizes: initialData.sizes || [],
    colors: initialData.colors || [],
    materials: initialData.materials || '',
    care_instructions: initialData.care_instructions || '',
    size_table_id: initialData.size_table_id || '',
    size_table_name: initialData.size_table_name || '',
    ...initialData,
  });

  const [customColors, setCustomColors] = useState<Array<{
    name: string;
    hex: string;
  }>>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Lógica de categorização automática
  useEffect(() => {
    // Só detecta se não há categoria selecionada e há nome do produto
    if (!formData.mainCategory && formData.name.trim().length > 3) {
      // Simulação de detecção automática baseada em palavras-chave
      const name = formData.name.toLowerCase();
      const description = (formData.description || '').toLowerCase();
      const text = `${name} ${description}`;
      
      // Mapeamento simples de palavras-chave para categorias
      const categoryMapping: Record<string, string> = {
        'camiseta': 'camiseta',
        'camisa': 'camisa',
        'blusa': 'blusa', 
        'vestido': 'vestido',
        'calça': 'calca',
        'bermuda': 'calca',
        'short': 'calca',
        'saia': 'saia',
        'jaqueta': 'jaqueta',
        'casaco': 'jaqueta',
        'tênis': 'sapato',
        'sapato': 'sapato',
        'bolsa': 'bolsa',
        'mochila': 'bolsa',
        'carteira': 'bolsa',
        'joia': 'joia',
        'anel': 'joia',
        'colar': 'joia',
        'brinco': 'joia',
      };

      // Procura por palavras-chave para categoria
      for (const [keyword, category] of Object.entries(categoryMapping)) {
        if (text.includes(keyword)) {
          // Simula um delay para não ser muito agressivo
          const timer = setTimeout(() => {
            setFormData(prev => ({ ...prev, mainCategory: category }));
          }, 1500);
          
          return () => clearTimeout(timer);
        }
      }

      // Detecção automática de gênero baseada em palavras-chave
      if (!formData.gender) {
        const genderMapping: Record<string, string> = {
          'vestido': 'FEMININO',
          'blusa': 'FEMININO', 
          'saia': 'FEMININO',
          'lingerie': 'FEMININO',
          'camisa': 'MASCULINO',
          'calça': 'MASCULINO',
          'bermuda': 'MASCULINO',
          'jaqueta': 'UNISEX',
          'casaco': 'UNISEX',
          'tênis': 'UNISEX',
          'sapato': 'UNISEX',
          'boné': 'UNISEX',
          'meia': 'UNISEX',
          'bolsa': 'UNISEX',
          'joia': 'UNISEX',
        };

        // Procura por palavras-chave para gênero
        for (const [keyword, gender] of Object.entries(genderMapping)) {
          if (text.includes(keyword)) {
            const timer = setTimeout(() => {
              setFormData(prev => ({ ...prev, gender }));
            }, 2000); // Delay maior para gênero
            
            return () => clearTimeout(timer);
          }
        }
      }
    }
  }, [formData.name, formData.description, formData.mainCategory, formData.gender]);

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

    if (!formData.size_table_id) {
      newErrors.size_table_id = 'Selecione uma tabela de tamanhos';
    }

    if (formData.sizes.length === 0) {
      newErrors.sizes = 'Selecione pelo menos um tamanho';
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

  const handleTableSelect = (table: any) => {
    setFormData(prev => ({
      ...prev,
      size_table_id: table.id,
      size_table_name: table.name,
      sizes: [], // Reset selected sizes when changing table
    }));
    if (errors.size_table_id) {
      setErrors(prev => ({ ...prev, size_table_id: '' }));
    }
  };

  const toggleSize = (size: string) => {
    if (formData.sizes.includes(size)) {
      setFormData(prev => ({
        ...prev,
        sizes: prev.sizes.filter(s => s !== size),
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        sizes: [...prev.sizes, size],
      }));
    }
    if (errors.sizes) {
      setErrors(prev => ({ ...prev, sizes: '' }));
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
      <View className="mb-4">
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
            O sistema detectará automaticamente a categoria baseada no nome do produto. Você pode confirmar ou escolher outra.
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

        {/* Gênero */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700 mb-2">
            Gênero do Produto
          </Text>
          <Text className="text-xs text-gray-500 mb-2">
            O sistema detectará automaticamente o gênero baseado no nome do produto. Você pode confirmar ou escolher outro.
          </Text>
          <View className="flex-row gap-2">
            <TouchableOpacity 
              className={`px-4 py-3 rounded-lg border ${
                formData.gender === 'FEMININO' 
                  ? 'bg-cta border-cta' 
                  : 'bg-white border-gray-300'
              }`}
              onPress={() => {
                setFormData(prev => ({ ...prev, gender: 'FEMININO' }));
                if (errors.gender) setErrors(prev => ({ ...prev, gender: '' }));
              }}
            >
              <Text className={`font-medium ${
                formData.gender === 'FEMININO' ? 'text-white' : 'text-gray-700'
              }`}>
                Feminino
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className={`px-4 py-3 rounded-lg border ${
                formData.gender === 'MASCULINO' 
                  ? 'bg-cta border-cta' 
                  : 'bg-white border-gray-300'
              }`}
              onPress={() => {
                setFormData(prev => ({ ...prev, gender: 'MASCULINO' }));
                if (errors.gender) setErrors(prev => ({ ...prev, gender: '' }));
              }}
            >
              <Text className={`font-medium ${
                formData.gender === 'MASCULINO' ? 'text-white' : 'text-gray-700'
              }`}>
                Masculino
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className={`px-4 py-3 rounded-lg border ${
                formData.gender === 'UNISEX' 
                  ? 'bg-cta border-cta' 
                  : 'bg-white border-gray-300'
              }`}
              onPress={() => {
                setFormData(prev => ({ ...prev, gender: 'UNISEX' }));
                if (errors.gender) setErrors(prev => ({ ...prev, gender: '' }));
              }}
            >
              <Text className={`font-medium ${
                formData.gender === 'UNISEX' ? 'text-white' : 'text-gray-700'
              }`}>
                Unisex
              </Text>
            </TouchableOpacity>
          </View>
          {errors.gender && (
            <Text className="text-red-500 text-sm mt-1">{errors.gender}</Text>
          )}
        </View>
      </View>

      {/* Fotos */}
      <View className="mb-4">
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

      {/* Tabela de Tamanhos */}
      <SizeTableSelector
        selectedTableId={formData.size_table_id}
        selectedSizes={formData.sizes}
        onTableSelect={handleTableSelect}
        onSizeToggle={toggleSize}
        error={errors.size_table_id || errors.sizes}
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
      <View className="mb-4">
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
