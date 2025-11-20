import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Image,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSellerProducts } from '../../../../hooks/products';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import CategorySelector from '../../../../components/CategorySelector';
import ColorSelector from '../../../../components/ColorSelector';
import { SafeLayout } from '../../../../components/SafeLayout';

export default function EditProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { 
    products, 
    isLoading, 
    error,
    updateProduct,
    isUpdating
  } = useSellerProducts();

  const product = products?.find(p => p.id === id);

  // Estados do formulário
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    sale_price: '',
    mainCategory: '',
    subcategory: '',
    gender: null as string | null,
    images: [] as string[],
    sizes: [] as string[],
    colors: [] as string[],
    care_instructions: '',
    tipo_estampa: '',
    stock_quantity: '0',
    track_inventory: true,
    size_table_id: '',
    size_table_name: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const initializedProductId = React.useRef<string | null>(null);

  useEffect(() => {
    // Só inicializa uma vez quando o produto é carregado e o ID muda
    if (product && product.id && initializedProductId.current !== product.id) {
      // Extrair tamanhos únicos do inventário
      const sizes = product.inventory
        ? [...new Set(
            product.inventory
              .filter(inv => inv.size_name)
              .map(inv => inv.size_name)
              .filter(Boolean)
          )]
        : [];

      // Extrair cores únicas do inventário
      const colors = product.inventory
        ? [...new Set(
            product.inventory
              .filter(inv => inv.color_name)
              .map(inv => inv.color_name)
              .filter(Boolean)
          )]
        : [];

      // Mapear imagens para o formato esperado pelo formulário
      const images = product.images
        ? product.images.map(img => img.image)
        : [];

      setFormData({
        name: product.name || '',
        description: product.description || '',
        price: typeof product.price === 'number' ? product.price.toString() : String(product.price || ''),
        sale_price: product.sale_price ? (typeof product.sale_price === 'number' ? product.sale_price.toString() : String(product.sale_price)) : '',
        mainCategory: product.categories?.id || product.category_id || '',
        subcategory: product.subcategory_id || '',
        gender: product.gender || null,
        images: images,
        sizes: sizes,
        colors: colors,
        care_instructions: product.cuidados_conservacao || '',
        tipo_estampa: product.tipo_estampa || '',
        stock_quantity: product.stock_quantity?.toString() || product.total_stock?.toString() || '0',
        track_inventory: product.track_inventory ?? true,
        size_table_id: product.size_table?.id || product.size_chart_id || '',
        size_table_name: product.size_table?.name || '',
      });
      
      initializedProductId.current = product.id;
    }
  }, [product?.id, id]);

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

    if (formData.sale_price && parseFloat(formData.sale_price) >= parseFloat(formData.price)) {
      newErrors.sale_price = 'Preço de venda deve ser menor que o preço original';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Erro', 'Por favor, corrija os erros no formulário');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Preparar dados para atualização
      const updateData: any = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price) || 0,
        category_id: formData.mainCategory || null,
        subcategory_id: formData.subcategory || null,
        gender: formData.gender || null,
        cuidados_conservacao: formData.care_instructions || null,
        tipo_estampa: formData.tipo_estampa || null,
        size_chart_id: formData.size_table_id || null,
        track_inventory: formData.track_inventory ?? true,
      };

      // Adicionar sale_price se fornecido
      if (formData.sale_price && formData.sale_price.trim() !== '') {
        updateData.sale_price = parseFloat(formData.sale_price);
      } else {
        updateData.sale_price = null;
      }

      // Adicionar stock_quantity se fornecido
      if (formData.stock_quantity) {
        updateData.stock_quantity = parseInt(formData.stock_quantity) || 0;
      }

      updateProduct({
        id,
        data: updateData,
      });
      
      // Aguardar um pouco para a mutation processar
      setTimeout(() => {
        Alert.alert(
          'Sucesso!',
          'Produto atualizado com sucesso!',
          [
            {
              text: 'Ver Produto',
              onPress: () => router.push(`/seller-dashboard/products/${id}/`),
            },
            {
              text: 'Lista de Produtos',
              onPress: () => router.push('/seller-dashboard/products/'),
            },
          ]
        );
        setIsSubmitting(false);
      }, 1000);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao atualizar produto. Tente novamente.');
      console.error('Erro ao atualizar produto:', error);
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    router.push(`/seller-dashboard/products/${id}/`);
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

  if (isLoading) {
    return (
      <SafeLayout className="flex-1 bg-background justify-center items-center">
        <ActivityIndicator size="large" color="currentColor" />
        <Text className="mt-4 text-text-secondary">Carregando produto...</Text>
      </SafeLayout>
    );
  }

  if (error || !product) {
    return (
      <SafeLayout className="flex-1 bg-background justify-center items-center p-4">
        <Text className="text-error-500">
          <Ionicons name="alert-circle-outline" size={64} color="currentColor" />
        </Text>
        <Text className="text-xl font-semibold text-text-primary mt-4 mb-2">
          Produto não encontrado
        </Text>
        <Text className="text-text-secondary text-center mb-6">
          O produto que você está tentando editar não existe ou foi removido.
        </Text>
        <TouchableOpacity
          onPress={() => router.push('/seller-dashboard/products/')}
          className="bg-cta px-6 py-3 rounded-lg"
        >
          <Text className="text-white font-semibold">Voltar aos Produtos</Text>
        </TouchableOpacity>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 border-b border-neutral-200 bg-cardBg-primary">
        <TouchableOpacity
          onPress={handleBack}
          className="flex-row items-center"
        >
          <Ionicons name="arrow-back" size={24} color="#6B7280" />
          <Text className="ml-2 text-text-secondary font-medium">Voltar</Text>
        </TouchableOpacity>
        
        <Text className="text-lg font-semibold text-text-primary">
          Editar Produto
        </Text>
        
        <View style={{ width: 80 }} />
      </View>

      {/* Breadcrumb */}
      <View className="flex-row items-center px-4 py-2 bg-neutral-50">
        <TouchableOpacity onPress={() => router.push('/seller-dashboard/')}>
          <Text className="text-text-secondary">Dashboard</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-text-muted">›</Text>
        <TouchableOpacity onPress={() => router.push('/seller-dashboard/products/')}>
          <Text className="text-text-secondary">Produtos</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-text-muted">›</Text>
        <TouchableOpacity onPress={() => router.push(`/seller-dashboard/products/${id}/`)}>
          <Text className="text-text-secondary">Detalhes</Text>
        </TouchableOpacity>
        <Text className="mx-2 text-text-muted">›</Text>
        <Text className="text-text-secondary">Editar</Text>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 p-4">
        {/* Informações Básicas */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Informações Básicas
          </Text>
          
          <View className="bg-cardBg-primary rounded-lg p-4 border border-neutral-200">
            {/* Nome */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Nome do Produto *
              </Text>
              <TextInput
                className={`bg-white border rounded-lg px-4 py-3 text-text-primary ${
                  errors.name ? 'border-error-500' : 'border-neutral-300'
                }`}
                value={formData.name}
                onChangeText={(text) => {
                  setFormData(prev => ({ ...prev, name: text }));
                  if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
                }}
                placeholder="Ex: Vestido Floral Verão"
                maxLength={100}
              />
              {errors.name && (
                <Text className="text-error-500 text-xs mt-1">{errors.name}</Text>
              )}
            </View>

            {/* Descrição */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Descrição *
              </Text>
              <TextInput
                className={`bg-white border rounded-lg px-4 py-3 text-text-primary min-h-[100px] ${
                  errors.description ? 'border-error-500' : 'border-neutral-300'
                }`}
                value={formData.description}
                onChangeText={(text) => {
                  setFormData(prev => ({ ...prev, description: text }));
                  if (errors.description) setErrors(prev => ({ ...prev, description: '' }));
                }}
                placeholder="Descreva seu produto..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
              />
              <Text className="text-xs text-text-muted mt-1 text-right">
                {formData.description.length}/500
              </Text>
              {errors.description && (
                <Text className="text-error-500 text-xs mt-1">{errors.description}</Text>
              )}
            </View>

            {/* Preço e Preço de Venda */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Preço (R$) *
                </Text>
                <TextInput
                  className={`bg-white border rounded-lg px-4 py-3 text-text-primary ${
                    errors.price ? 'border-error-500' : 'border-neutral-300'
                  }`}
                  value={formData.price}
                  onChangeText={(text) => {
                    setFormData(prev => ({ ...prev, price: text.replace(/[^0-9.,]/g, '') }));
                    if (errors.price) setErrors(prev => ({ ...prev, price: '' }));
                  }}
                  placeholder="0,00"
                  keyboardType="decimal-pad"
                />
                {errors.price && (
                  <Text className="text-error-500 text-xs mt-1">{errors.price}</Text>
                )}
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Preço de Venda (R$)
                </Text>
                <TextInput
                  className={`bg-white border rounded-lg px-4 py-3 text-text-primary ${
                    errors.sale_price ? 'border-error-500' : 'border-neutral-300'
                  }`}
                  value={formData.sale_price}
                  onChangeText={(text) => {
                    setFormData(prev => ({ ...prev, sale_price: text.replace(/[^0-9.,]/g, '') }));
                    if (errors.sale_price) setErrors(prev => ({ ...prev, sale_price: '' }));
                  }}
                  placeholder="0,00"
                  keyboardType="decimal-pad"
                />
                {errors.sale_price && (
                  <Text className="text-error-500 text-xs mt-1">{errors.sale_price}</Text>
                )}
              </View>
            </View>

            {/* Categoria e Gênero */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Categoria *
                </Text>
                <CategorySelector
                  selectedMainCategory={formData.mainCategory}
                  selectedSubcategory={formData.subcategory}
                  onSelectCategory={(mainCategoryId, subcategoryId) => {
                    setFormData(prev => ({ 
                      ...prev, 
                      mainCategory: mainCategoryId,
                      subcategory: subcategoryId || ''
                    }));
                  }}
                />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Gênero
                </Text>
                <View className="flex-row gap-2">
                  {['FEMININO', 'MASCULINO', 'UNISEX'].map((g) => (
                    <TouchableOpacity
                      key={g}
                      onPress={() => setFormData(prev => ({ ...prev, gender: g }))}
                      className={`flex-1 px-3 py-2 rounded-lg border ${
                        formData.gender === g
                          ? 'bg-brand-100 border-brand-500'
                          : 'bg-white border-neutral-300'
                      }`}
                    >
                      <Text className={`text-center text-sm font-medium ${
                        formData.gender === g ? 'text-brand-700' : 'text-text-secondary'
                      }`}>
                        {g === 'FEMININO' ? 'F' : g === 'MASCULINO' ? 'M' : 'U'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Imagens */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Imagens do Produto
          </Text>
          <View className="bg-cardBg-primary rounded-lg p-4 border border-neutral-200">
            <View className="flex-row flex-wrap gap-3">
              {formData.images.map((image, index) => (
                <View key={index} className="relative">
                  <Image
                    source={{ uri: image }}
                    className="w-24 h-24 rounded-lg"
                    resizeMode="cover"
                  />
                  {index === 0 && (
                    <View className="absolute top-1 right-1 bg-brand-500 px-2 py-1 rounded">
                      <Text className="text-white text-xs font-medium">Principal</Text>
                    </View>
                  )}
                  <TouchableOpacity
                    onPress={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-error-500 rounded-full w-6 h-6 items-center justify-center"
                  >
                    <Ionicons name="close" size={14} color="white" />
                  </TouchableOpacity>
                </View>
              ))}
              <TouchableOpacity
                onPress={pickImage}
                className="w-24 h-24 border-2 border-dashed border-neutral-300 rounded-lg items-center justify-center bg-neutral-50"
              >
                <Ionicons name="add" size={32} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
            {errors.images && (
              <Text className="text-error-500 text-xs mt-2">{errors.images}</Text>
            )}
          </View>
        </View>

        {/* Tamanhos e Cores */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Tamanhos e Cores
          </Text>
          <View className="bg-cardBg-primary rounded-lg p-4 border border-neutral-200">
            {/* Tamanhos */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Tamanhos Disponíveis
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-3">
                {formData.sizes.map((size, index) => (
                  <View
                    key={index}
                    className="flex-row items-center bg-brand-100 border border-brand-500 px-3 py-1.5 rounded-full"
                  >
                    <Text className="text-brand-700 font-medium mr-2">{size}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        setFormData(prev => ({
                          ...prev,
                          sizes: prev.sizes.filter((_, i) => i !== index),
                        }));
                      }}
                    >
                      <Ionicons name="close-circle" size={18} color="#059669" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              
              {/* Adicionar tamanho */}
              <View className="flex-row gap-2">
                {['PP', 'P', 'M', 'G', 'GG', 'XG', 'ÚNICO'].map((size) => (
                  <TouchableOpacity
                    key={size}
                    onPress={() => {
                      if (!formData.sizes.includes(size)) {
                        setFormData(prev => ({
                          ...prev,
                          sizes: [...prev.sizes, size],
                        }));
                      }
                    }}
                    className={`px-3 py-2 rounded-lg border ${
                      formData.sizes.includes(size)
                        ? 'bg-neutral-100 border-neutral-300 opacity-50'
                        : 'bg-white border-neutral-300'
                    }`}
                    disabled={formData.sizes.includes(size)}
                  >
                    <Text className={`text-sm font-medium ${
                      formData.sizes.includes(size) ? 'text-neutral-500' : 'text-text-primary'
                    }`}>
                      {size}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text className="text-xs text-text-muted mt-2">
                Toque nos tamanhos para adicionar. Toque no X para remover.
              </Text>
            </View>

            {/* Cores */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Cores Disponíveis
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {formData.colors.map((color, index) => (
                  <View
                    key={index}
                    className="flex-row items-center bg-brand-100 border border-brand-500 px-3 py-1.5 rounded-full"
                  >
                    <Text className="text-brand-700 font-medium mr-2">{color}</Text>
                    <TouchableOpacity
                      onPress={() => {
                        setFormData(prev => ({
                          ...prev,
                          colors: prev.colors.filter((_, i) => i !== index),
                        }));
                      }}
                    >
                      <Ionicons name="close-circle" size={18} color="#059669" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              <Text className="text-xs text-text-muted mt-2">
                As cores são gerenciadas no inventário do produto
              </Text>
            </View>
          </View>
        </View>

        {/* Informações Adicionais */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-text-primary mb-4">
            Informações Adicionais
          </Text>
          <View className="bg-cardBg-primary rounded-lg p-4 border border-neutral-200">
            {/* Cuidados e Conservação */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Cuidados e Conservação
              </Text>
              <TextInput
                className="bg-white border border-neutral-300 rounded-lg px-4 py-3 text-text-primary min-h-[80px]"
                value={formData.care_instructions}
                onChangeText={(text) => setFormData(prev => ({ ...prev, care_instructions: text }))}
                placeholder="Ex: Lavar à mão, não usar alvejante..."
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Tipo de Estampa */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Tipo de Estampa
              </Text>
              <TextInput
                className="bg-white border border-neutral-300 rounded-lg px-4 py-3 text-text-primary"
                value={formData.tipo_estampa}
                onChangeText={(text) => setFormData(prev => ({ ...prev, tipo_estampa: text }))}
                placeholder="Ex: Floral, Geométrica, etc."
              />
            </View>

            {/* Estoque */}
            <View>
              <Text className="text-sm font-medium text-text-secondary mb-2">
                Estoque Total
              </Text>
              <TextInput
                className="bg-white border border-neutral-300 rounded-lg px-4 py-3 text-text-primary"
                value={formData.stock_quantity}
                onChangeText={(text) => setFormData(prev => ({ ...prev, stock_quantity: text.replace(/[^0-9]/g, '') }))}
                placeholder="0"
                keyboardType="number-pad"
              />
            </View>
          </View>
        </View>

        {/* Botões de Ação */}
        <View className="flex-row gap-3 mb-6">
          <TouchableOpacity
            onPress={handleBack}
            className="flex-1 bg-neutral-100 py-3 rounded-lg items-center"
          >
            <Text className="text-text-primary font-semibold">Cancelar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleSubmit}
            className="flex-1 bg-cta py-3 rounded-lg items-center"
            disabled={isSubmitting || isUpdating}
          >
            {isSubmitting || isUpdating ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold">Salvar Alterações</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Loading Overlay */}
      {(isSubmitting || isUpdating) && (
        <View className="absolute inset-0 bg-black bg-opacity-50 justify-center items-center">
          <View className="bg-cardBg-primary p-6 rounded-lg">
            <ActivityIndicator size="large" color="#10B981" />
            <Text className="mt-4 text-text-primary font-medium text-center">
              Atualizando produto...
            </Text>
          </View>
        </View>
      )}
    </SafeLayout>
  );
}
