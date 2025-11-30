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
  Modal,
  FlatList,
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

  // Estado para gerenciar inventário (tamanho + cor + estoque)
  const [inventory, setInventory] = useState<Array<{
    id?: string;
    size: string;
    color: string;
    quantity: number;
    available_quantity: number;
    is_active: boolean;
  }>>([]);

  // Estado para modal de adicionar variante
  const [showAddVariantModal, setShowAddVariantModal] = useState(false);
  const [newVariant, setNewVariant] = useState({
    size: 'P',
    color: 'Preto',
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

      // Carregar inventário existente
      if (product.inventory && product.inventory.length > 0) {
        const inventoryData = product.inventory.map(inv => ({
          id: inv.id,
          size: inv.size_name || 'ÚNICO',
          color: inv.color_name || 'Padrão',
          quantity: inv.quantity || 0,
          available_quantity: inv.available_quantity || inv.quantity || 0,
          is_active: inv.is_active ?? true,
        }));
        setInventory(inventoryData);
      } else {
        // Se não tem inventário, inicializar vazio
        setInventory([]);
      }
      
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

    // Validar inventário
    if (inventory.length > 0) {
      const invalidInventory = inventory.find(item => 
        item.quantity < 0 || 
        item.available_quantity < 0 || 
        item.available_quantity > item.quantity
      );
      
      if (invalidInventory) {
        Alert.alert('Erro', 'Verifique as quantidades do inventário. A quantidade disponível não pode ser maior que a total.');
        return;
      }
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

      // Calcular stock_quantity total do inventário
      const totalStock = inventory.reduce((sum, item) => sum + item.quantity, 0);
      updateData.stock_quantity = totalStock;
      updateData.total_stock = totalStock;
      updateData.is_in_stock = inventory.some(item => item.available_quantity > 0 && item.is_active);

      // Atualizar produto
      updateProduct({
        id,
        data: updateData,
      });

      // Atualizar inventário
      if (inventory.length > 0) {
        const { supabase } = await import('../../../../lib/supabase');
        
        // Deletar inventário antigo
        await supabase
          .from('product_inventory')
          .delete()
          .eq('product_id', id);

        // Inserir novo inventário
        const inventoryData = inventory.map(item => ({
          product_id: id,
          size_name: item.size,
          color_name: item.color,
          quantity: item.quantity,
          available_quantity: item.available_quantity,
          reserved_quantity: 0,
          is_active: item.is_active,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }));

        const { error: inventoryError } = await supabase
          .from('product_inventory')
          .insert(inventoryData);

        if (inventoryError) {
          console.error('Erro ao atualizar inventário:', inventoryError);
          throw new Error('Erro ao atualizar inventário');
        }
      }
      
      // Aguardar um pouco para a mutation processar
      setTimeout(() => {
        Alert.alert(
          'Sucesso!',
          'Produto e inventário atualizados com sucesso!',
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
          <Image
            source={require("../../../../assets/Icons/Icones Principais/Voltar.webp")}
            style={{ 
              width: 32, 
              height: 32,
              tintColor: '#1F2937'
            }}
            resizeMode="contain"
          />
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

        {/* Gerenciamento de Inventário (Tamanho + Cor + Estoque) */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-text-primary">
              Inventário (Estoque por Variante)
            </Text>
            <TouchableOpacity
              onPress={() => {
                setNewVariant({ size: 'P', color: 'Preto' });
                setShowAddVariantModal(true);
              }}
              className="flex-row items-center bg-brand-500 px-3 py-2 rounded-lg"
            >
              <Ionicons name="add" size={20} color="white" />
              <Text className="text-white font-medium ml-1">Adicionar Variante</Text>
            </TouchableOpacity>
          </View>

          <View className="bg-cardBg-primary rounded-lg p-4 border border-neutral-200">
            {inventory.length === 0 ? (
              <View className="py-8 items-center">
                <Ionicons name="cube-outline" size={48} color="#9CA3AF" />
                <Text className="text-text-secondary mt-2 text-center">
                  Nenhuma variante de estoque cadastrada
                </Text>
                <Text className="text-text-muted text-xs mt-1 text-center">
                  Adicione tamanhos e cores acima, depois clique em "Adicionar Variante"
                </Text>
              </View>
            ) : (
              inventory.map((item, index) => (
                <View
                  key={index}
                  className="mb-4 p-3 bg-white border border-neutral-200 rounded-lg"
                >
                  <View className="flex-row items-center justify-between mb-3">
                    <Text className="font-semibold text-text-primary">
                      Variante #{index + 1}
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        Alert.alert(
                          'Remover Variante',
                          'Tem certeza que deseja remover esta variante?',
                          [
                            { text: 'Cancelar', style: 'cancel' },
                            {
                              text: 'Remover',
                              style: 'destructive',
                              onPress: () => {
                                setInventory(prev => prev.filter((_, i) => i !== index));
                              },
                            },
                          ]
                        );
                      }}
                      className="p-1"
                    >
                      <Ionicons name="trash-outline" size={20} color="#EF4444" />
                    </TouchableOpacity>
                  </View>

                  {/* Tamanho e Cor */}
                  <View className="flex-row gap-3 mb-3">
                    <View className="flex-1">
                      <Text className="text-xs font-medium text-text-secondary mb-1">
                        Tamanho
                      </Text>
                      <View className="border border-neutral-300 rounded-lg">
                        <TouchableOpacity
                          onPress={() => {
                            Alert.alert(
                              'Selecionar Tamanho',
                              'Escolha um tamanho',
                              formData.sizes.map(size => ({
                                text: size,
                                onPress: () => {
                                  const newInventory = [...inventory];
                                  newInventory[index].size = size;
                                  setInventory(newInventory);
                                },
                              })).concat([{ text: 'Cancelar', style: 'cancel' }])
                            );
                          }}
                          className="px-3 py-2"
                        >
                          <Text className="text-text-primary">{item.size}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View className="flex-1">
                      <Text className="text-xs font-medium text-text-secondary mb-1">
                        Cor
                      </Text>
                      <View className="border border-neutral-300 rounded-lg">
                        <TouchableOpacity
                          onPress={() => {
                            Alert.alert(
                              'Selecionar Cor',
                              'Escolha uma cor',
                              formData.colors.map(color => ({
                                text: color,
                                onPress: () => {
                                  const newInventory = [...inventory];
                                  newInventory[index].color = color;
                                  setInventory(newInventory);
                                },
                              })).concat([{ text: 'Cancelar', style: 'cancel' }])
                            );
                          }}
                          className="px-3 py-2"
                        >
                          <Text className="text-text-primary">{item.color}</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>

                  {/* Quantidade */}
                  <View className="flex-row gap-3 mb-3">
                    <View className="flex-1">
                      <Text className="text-xs font-medium text-text-secondary mb-1">
                        Quantidade Total
                      </Text>
                      <TextInput
                        className="bg-white border border-neutral-300 rounded-lg px-3 py-2 text-text-primary"
                        value={item.quantity.toString()}
                        onChangeText={(text) => {
                          const newInventory = [...inventory];
                          const qty = parseInt(text.replace(/[^0-9]/g, '')) || 0;
                          newInventory[index].quantity = qty;
                          // Ajustar available_quantity se necessário
                          if (newInventory[index].available_quantity > qty) {
                            newInventory[index].available_quantity = qty;
                          }
                          setInventory(newInventory);
                        }}
                        keyboardType="number-pad"
                        placeholder="0"
                      />
                    </View>

                    <View className="flex-1">
                      <Text className="text-xs font-medium text-text-secondary mb-1">
                        Disponível
                      </Text>
                      <TextInput
                        className="bg-white border border-neutral-300 rounded-lg px-3 py-2 text-text-primary"
                        value={item.available_quantity.toString()}
                        onChangeText={(text) => {
                          const newInventory = [...inventory];
                          const qty = parseInt(text.replace(/[^0-9]/g, '')) || 0;
                          // Não permitir disponível maior que total
                          if (qty <= newInventory[index].quantity) {
                            newInventory[index].available_quantity = qty;
                            setInventory(newInventory);
                          }
                        }}
                        keyboardType="number-pad"
                        placeholder="0"
                      />
                    </View>
                  </View>

                  {/* Status */}
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs font-medium text-text-secondary">
                      Variante Ativa
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        const newInventory = [...inventory];
                        newInventory[index].is_active = !newInventory[index].is_active;
                        setInventory(newInventory);
                      }}
                      className={`px-3 py-1 rounded-full ${
                        item.is_active ? 'bg-success-100' : 'bg-neutral-100'
                      }`}
                    >
                      <Text className={`text-xs font-medium ${
                        item.is_active ? 'text-success-700' : 'text-neutral-600'
                      }`}>
                        {item.is_active ? 'Ativa' : 'Inativa'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Resumo do Estoque Total */}
          {inventory.length > 0 && (
            <View className="mt-4 p-4 bg-brand-50 border border-brand-200 rounded-lg">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-sm font-medium text-text-secondary">
                    Estoque Total
                  </Text>
                  <Text className="text-2xl font-bold text-brand-700">
                    {inventory.reduce((sum, item) => sum + item.quantity, 0)}
                  </Text>
                </View>
                <View>
                  <Text className="text-sm font-medium text-text-secondary text-right">
                    Disponível
                  </Text>
                  <Text className="text-2xl font-bold text-success-600 text-right">
                    {inventory.reduce((sum, item) => sum + item.available_quantity, 0)}
                  </Text>
                </View>
                <View>
                  <Text className="text-sm font-medium text-text-secondary text-right">
                    Variantes
                  </Text>
                  <Text className="text-2xl font-bold text-text-primary text-right">
                    {inventory.filter(item => item.is_active).length}
                  </Text>
                </View>
              </View>
            </View>
          )}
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

      {/* Modal para Adicionar Variante */}
      <Modal
        visible={showAddVariantModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddVariantModal(false)}
      >
        <View className="flex-1 justify-end bg-black bg-opacity-50">
          <View className="bg-cardBg-primary rounded-t-3xl p-6 max-h-[80%]">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-bold text-text-primary">
                Nova Variante
              </Text>
              <TouchableOpacity
                onPress={() => setShowAddVariantModal(false)}
                className="p-2"
              >
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Seleção de Tamanho */}
              <View className="mb-6">
                <Text className="text-sm font-medium text-text-secondary mb-3">
                  Selecione o Tamanho *
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {['PP', 'P', 'M', 'G', 'GG', 'XG', 'ÚNICO'].map((size) => (
                    <TouchableOpacity
                      key={size}
                      onPress={() => setNewVariant(prev => ({ ...prev, size }))}
                      className={`px-4 py-3 rounded-lg border-2 ${
                        newVariant.size === size
                          ? 'bg-brand-100 border-brand-500'
                          : 'bg-white border-neutral-300'
                      }`}
                    >
                      <Text className={`font-medium ${
                        newVariant.size === size ? 'text-brand-700' : 'text-text-primary'
                      }`}>
                        {size}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Seleção de Cor */}
              <View className="mb-6">
                <Text className="text-sm font-medium text-text-secondary mb-3">
                  Selecione a Cor *
                </Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  className="flex-row gap-2"
                >
                  {[
                    'Preto', 'Branco', 'Cinza', 'Azul', 'Vermelho', 
                    'Verde', 'Amarelo', 'Rosa', 'Roxo', 'Laranja',
                    'Marrom', 'Bege', 'Nude', 'Off-White', 'Azul Marinho',
                    'Verde Militar', 'Vinho', 'Caramelo', 'Coral', 'Turquesa'
                  ].map((color) => (
                    <TouchableOpacity
                      key={color}
                      onPress={() => setNewVariant(prev => ({ ...prev, color }))}
                      className={`px-4 py-3 rounded-lg border-2 ${
                        newVariant.color === color
                          ? 'bg-brand-100 border-brand-500'
                          : 'bg-white border-neutral-300'
                      }`}
                    >
                      <Text className={`font-medium whitespace-nowrap ${
                        newVariant.color === color ? 'text-brand-700' : 'text-text-primary'
                      }`}>
                        {color}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Preview */}
              <View className="mb-6 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                <Text className="text-xs font-medium text-text-secondary mb-2">
                  Preview da Variante
                </Text>
                <View className="flex-row items-center gap-2">
                  <View className="bg-brand-100 px-3 py-1.5 rounded-full">
                    <Text className="text-brand-700 font-medium">
                      {newVariant.size}
                    </Text>
                  </View>
                  <Text className="text-text-muted">+</Text>
                  <View className="bg-brand-100 px-3 py-1.5 rounded-full">
                    <Text className="text-brand-700 font-medium">
                      {newVariant.color}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Botões */}
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setShowAddVariantModal(false)}
                  className="flex-1 bg-neutral-100 py-3 rounded-lg items-center"
                >
                  <Text className="text-text-primary font-semibold">Cancelar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={() => {
                    // Verificar se já existe essa combinação
                    const exists = inventory.some(
                      item => item.size === newVariant.size && item.color === newVariant.color
                    );
                    
                    if (exists) {
                      Alert.alert(
                        'Variante Duplicada',
                        'Já existe uma variante com este tamanho e cor. Edite a variante existente.'
                      );
                      return;
                    }

                    // Adicionar nova variante
                    setInventory(prev => [...prev, {
                      size: newVariant.size,
                      color: newVariant.color,
                      quantity: 0,
                      available_quantity: 0,
                      is_active: true,
                    }]);
                    
                    setShowAddVariantModal(false);
                    Alert.alert('Sucesso', 'Variante adicionada! Configure o estoque abaixo.');
                  }}
                  className="flex-1 bg-brand-500 py-3 rounded-lg items-center"
                >
                  <Text className="text-white font-semibold">Adicionar</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeLayout>
  );
}
