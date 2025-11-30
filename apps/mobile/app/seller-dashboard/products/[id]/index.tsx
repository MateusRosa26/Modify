import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSellerProducts } from '../../../../hooks/products';
import { Ionicons } from '@expo/vector-icons';
import { SafeLayout } from '../../../../components/SafeLayout';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isDeleting, setIsDeleting] = useState(false);
  
  const { 
    products, 
    isLoading, 
    error,
    deleteProduct,
    isDeleting: isDeletingMutation
  } = useSellerProducts();

  const product = products?.find(p => p.id === id);

  // Extrair tamanhos únicos do inventário
  const sizes = useMemo(() => {
    if (!product?.inventory) return [];
    const uniqueSizes = new Set(
      product.inventory
        .filter(inv => inv.size_name)
        .map(inv => inv.size_name)
    );
    return Array.from(uniqueSizes) as string[];
  }, [product?.inventory]);

  // Extrair cores únicas do inventário (mesmo que esgotadas)
  // Uma cor só aparece se tiver pelo menos um registro no inventário
  const colors = useMemo(() => {
    const colorMap = new Map<string, { available: number; total: number }>();
    
    // Agrupar cores do inventário
    if (product?.inventory) {
      product.inventory
        .filter(inv => inv.color_name && inv.is_active !== false)
        .forEach(inv => {
          if (inv.color_name) {
            const existing = colorMap.get(inv.color_name) || { available: 0, total: 0 };
            colorMap.set(inv.color_name, {
              available: existing.available + (inv.available_quantity || 0),
              total: existing.total + (inv.quantity || 0)
            });
          }
        });
    }
    
    return Array.from(colorMap.entries()).map(([name, stock]) => ({
      name,
      available: stock.available,
      total: stock.total,
      isOutOfStock: stock.available === 0 && stock.total > 0
    }));
  }, [product?.inventory]);

  // Agrupar inventário por tamanho e cor
  const inventoryByVariant = useMemo(() => {
    if (!product?.inventory) return [];
    
    const grouped: Record<string, {
      size: string;
      color: string;
      quantity: number;
      available: number;
      isActive: boolean;
    }> = {};
    
    product.inventory.forEach(inv => {
      const key = `${inv.size_name || 'N/A'}_${inv.color_name || 'N/A'}`;
      if (!grouped[key]) {
        grouped[key] = {
          size: inv.size_name || 'N/A',
          color: inv.color_name || 'N/A',
          quantity: 0,
          available: 0,
          isActive: inv.is_active ?? true,
        };
      }
      grouped[key].quantity += inv.quantity || 0;
      grouped[key].available += inv.available_quantity || inv.quantity || 0;
    });
    
    return Object.values(grouped);
  }, [product?.inventory]);

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "ACTIVE":
        return "bg-success-100 text-success-800";
      case "DRAFT":
        return "bg-neutral-100 text-neutral-700";
      case "ARCHIVED":
        return "bg-error-100 text-error-800";
      case "SOLD_OUT":
        return "bg-warning-100 text-warning-800";
      case "DISCONTINUED":
        return "bg-error-100 text-error-800";
      default:
        return "bg-neutral-100 text-neutral-700";
    }
  };

  const getStatusText = (status: string) => {
    switch (status?.toUpperCase()) {
      case "ACTIVE":
        return "Ativo";
      case "DRAFT":
        return "Rascunho";
      case "ARCHIVED":
        return "Arquivado";
      case "SOLD_OUT":
        return "Esgotado";
      case "DISCONTINUED":
        return "Descontinuado";
      default:
        return status || "Desconhecido";
    }
  };

  const handleEdit = () => {
    router.push(`/seller-dashboard/products/${id}/edit`);
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Produto',
      'Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeleting(true);
              deleteProduct(id);
              // Aguardar um pouco para a mutation processar
              setTimeout(() => {
                Alert.alert(
                  'Sucesso!',
                  'Produto excluído com sucesso!',
                  [
                    {
                      text: 'OK',
                      onPress: () => router.push('/seller-dashboard/products/'),
                    },
                  ]
                );
                setIsDeleting(false);
              }, 500);
            } catch (error) {
              Alert.alert('Erro', 'Erro ao excluir produto. Tente novamente.');
              console.error('Erro ao excluir produto:', error);
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  const handleBack = () => {
    router.push('/seller-dashboard/products/');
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
          O produto que você está procurando não existe ou foi removido.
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
          Detalhes do Produto
        </Text>
        
        <View className="flex-row items-center space-x-2">
          <TouchableOpacity
            onPress={handleEdit}
            className="p-2"
          >
            <Text className="text-success-500">
              <Ionicons name="create-outline" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            className="p-2"
            disabled={isDeleting || isDeletingMutation}
          >
            <Text className="text-error-500">
              <Ionicons name="trash-outline" size={24} color="currentColor" />
            </Text>
          </TouchableOpacity>
        </View>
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
        <Text className="text-text-secondary">Detalhes</Text>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 p-4">
        {/* Imagens */}
        {product.images && product.images.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Imagens do Produto
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {product.images.map((img) => (
                <View key={img.id} className="mr-4">
                  <Image
                    source={{ uri: img.image }}
                    className="w-80 h-80 rounded-lg"
                    resizeMode="cover"
                  />
                  {img.is_primary && (
                    <View className="absolute top-2 right-2 bg-brand-500 px-2 py-1 rounded">
                      <Text className="text-white text-xs font-medium">Principal</Text>
                    </View>
                  )}
                  {img.alt_text && (
                    <Text className="text-xs text-text-secondary mt-2 text-center">
                      {img.alt_text}
                    </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Informações Básicas */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-text-primary mb-2">
            {product.name}
          </Text>
          
          <View className="flex-row items-center mb-4 flex-wrap">
            {product.sale_price && product.sale_price > 0 ? (
              <>
                <Text className="text-3xl font-bold text-success-600 mr-3">
                  R$ {parseFloat(String(product.sale_price)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                <Text className="text-xl text-error-500 line-through mr-3">
                  R$ {parseFloat(String(product.price)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                {product.discount_value && (
                  <View className="bg-success-100 px-3 py-1 rounded-full">
                    <Text className="text-success-700 text-sm font-semibold">
                      -{product.discount_value}%
                    </Text>
                  </View>
                )}
              </>
            ) : (
              <Text className="text-3xl font-bold text-success-600">
                R$ {parseFloat(String(product.price)).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Text>
            )}
          </View>

          {/* Status e Categoria */}
          <View className="flex-row items-center gap-2 mb-4 flex-wrap">
            <View className={`px-3 py-1 rounded-full ${getStatusColor(product.status)}`}>
              <Text className="text-sm font-medium">
                {getStatusText(product.status)}
              </Text>
            </View>
            {product.categories && (
              <View className="px-3 py-1 bg-info-100 rounded-full">
                <Text className="text-info-700 text-sm font-medium">
                  {product.categories.name}
                </Text>
              </View>
            )}
            {product.gender && (
              <View className="px-3 py-1 bg-secondary-100 rounded-full">
                <Text className="text-secondary-700 text-sm font-medium">
                  {product.gender === 'FEMININO' ? 'Feminino' : 
                   product.gender === 'MASCULINO' ? 'Masculino' : 'Unisex'}
                </Text>
              </View>
            )}
          </View>

          <Text className="text-text-secondary leading-6 mb-4">
            {product.description}
          </Text>

          {/* SKU */}
          {product.sku && (
            <View className="mb-4">
              <Text className="text-sm text-text-secondary">SKU:</Text>
              <Text className="text-text-primary font-medium">{product.sku}</Text>
            </View>
          )}
        </View>

        {/* Desconto */}
        {product.discount_value && product.discount_value > 0 && (
          <View className="mb-6 bg-success-50 p-4 rounded-lg border border-success-200">
            <View className="flex-row items-center mb-2">
              <Ionicons name="pricetag" size={20} color="#10B981" />
              <Text className="text-lg font-semibold text-success-800 ml-2">
                Desconto Ativo
              </Text>
            </View>
            <Text className="text-success-700 mb-1">
              Desconto de {product.discount_value}%
            </Text>
            {product.discount_valid_until && (
              <Text className="text-success-600 text-sm">
                Válido até: {new Date(product.discount_valid_until).toLocaleDateString('pt-BR')}
              </Text>
            )}
          </View>
        )}

        {/* Estoque Geral */}
        <View className="mb-6 bg-neutral-50 p-4 rounded-lg">
          <Text className="text-lg font-semibold text-text-primary mb-3">
            Estoque Geral
          </Text>
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-text-secondary">Total em Estoque:</Text>
            <Text className="text-text-primary font-bold text-lg">
              {product.total_stock ?? product.stock_quantity ?? 0} unidades
            </Text>
          </View>
          <View className="flex-row justify-between items-center">
            <Text className="text-text-secondary">Status:</Text>
            <View className={`px-3 py-1 rounded-full ${product.is_in_stock ? 'bg-success-100' : 'bg-error-100'}`}>
              <Text className={`text-sm font-medium ${product.is_in_stock ? 'text-success-800' : 'text-error-800'}`}>
                {product.is_in_stock ? 'Em Estoque' : 'Sem Estoque'}
              </Text>
            </View>
          </View>
        </View>

        {/* Variações de Tamanho e Cor com Estoque */}
        {inventoryByVariant.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Estoque por Variação
            </Text>
            <View className="bg-cardBg-primary rounded-lg p-4 border border-neutral-200">
              {inventoryByVariant.map((variant, index) => (
                <View 
                  key={index} 
                  className={`flex-row justify-between items-center py-3 ${index < inventoryByVariant.length - 1 ? 'border-b border-neutral-200' : ''}`}
                >
                  <View className="flex-1">
                    <Text className="text-text-primary font-medium">
                      {variant.size} - {variant.color}
                    </Text>
                    {!variant.isActive && (
                      <Text className="text-error-500 text-xs mt-1">Inativo</Text>
                    )}
                  </View>
                  <View className="items-end">
                    <Text className="text-text-secondary text-sm">
                      Disponível: {variant.available}
                    </Text>
                    <Text className="text-text-secondary text-xs">
                      Total: {variant.quantity}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Tamanhos Disponíveis */}
        {sizes.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Tamanhos Disponíveis
            </Text>
            <View className="flex-row flex-wrap">
              {sizes.map((size, index) => (
                <View
                  key={index}
                  className="mr-2 mb-2 px-4 py-2 bg-success-100 rounded-full"
                >
                  <Text className="text-success-800 font-medium">{size}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Cores Disponíveis */}
        {colors.length > 0 && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Cores Disponíveis
            </Text>
            <View className="flex-row flex-wrap">
              {colors.map((colorInfo, index) => {
                // Tentar encontrar hex code do color_variants
                const colorVariant = product.color_variants?.find((v: any) => v.name === colorInfo.name);
                const hexCode = colorVariant?.hex || '#9CA3AF';
                
                return (
                  <View
                    key={index}
                    className={`mr-2 mb-2 px-4 py-2 rounded-full flex-row items-center ${
                      colorInfo.isOutOfStock 
                        ? 'bg-error-100 opacity-60' 
                        : 'bg-info-100'
                    }`}
                  >
                    <View 
                      className="w-4 h-4 rounded-full mr-2 border border-neutral-300"
                      style={{ backgroundColor: hexCode }}
                    />
                    <Text className={`font-medium capitalize ${
                      colorInfo.isOutOfStock 
                        ? 'text-error-800' 
                        : 'text-info-800'
                    }`}>
                      {colorInfo.name}
                    </Text>
                    {colorInfo.isOutOfStock && (
                      <Text className="text-error-600 text-xs ml-2 font-semibold">
                        (Esgotada)
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Cuidados e Conservação */}
        {product.cuidados_conservacao && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Cuidados e Conservação
            </Text>
            <Text className="text-text-secondary leading-6">
              {product.cuidados_conservacao}
            </Text>
          </View>
        )}

        {/* Tipo de Estampa */}
        {product.tipo_estampa && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Tipo de Estampa
            </Text>
            <View className="px-3 py-2 bg-secondary-100 rounded-lg inline-block">
              <Text className="text-secondary-700 font-medium">
                {product.tipo_estampa}
              </Text>
            </View>
          </View>
        )}

        {/* Informações de Envio */}
        {(product.weight || product.package_length || product.package_width || product.package_height || product.package_type || product.fragility) && (
          <View className="mb-6 bg-neutral-50 p-4 rounded-lg">
            <Text className="text-lg font-semibold text-text-primary mb-3">
              Informações de Envio
            </Text>
            <View className="space-y-2">
              {product.weight && (
                <View className="flex-row justify-between">
                  <Text className="text-text-secondary">Peso:</Text>
                  <Text className="text-text-primary font-medium">
                    {parseFloat(String(product.weight))}g
                  </Text>
                </View>
              )}
              {(product.package_length || product.package_width || product.package_height) && (
                <View className="flex-row justify-between">
                  <Text className="text-text-secondary">Dimensões:</Text>
                  <Text className="text-text-primary font-medium">
                    {product.package_length && `${parseFloat(String(product.package_length))}cm`} × 
                    {product.package_width && ` ${parseFloat(String(product.package_width))}cm`} × 
                    {product.package_height && ` ${parseFloat(String(product.package_height))}cm`}
                  </Text>
                </View>
              )}
              {product.package_type && (
                <View className="flex-row justify-between">
                  <Text className="text-text-secondary">Tipo de Embalagem:</Text>
                  <Text className="text-text-primary font-medium">{product.package_type}</Text>
                </View>
              )}
              {product.fragility && (
                <View className="flex-row justify-between">
                  <Text className="text-text-secondary">Fragilidade:</Text>
                  <Text className="text-text-primary font-medium">{product.fragility}</Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Estatísticas */}
        <View className="mb-6 bg-neutral-50 p-4 rounded-lg">
          <Text className="text-lg font-semibold text-text-primary mb-3">
            Estatísticas
          </Text>
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">Visualizações:</Text>
              <Text className="text-text-primary font-medium">
                {product.views_count || 0}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">Vendas:</Text>
              <Text className="text-text-primary font-medium">
                {product.sales_count || 0}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">Favoritos:</Text>
              <Text className="text-text-primary font-medium">
                {product.favorites_count || 0}
              </Text>
            </View>
          </View>
        </View>

        {/* Informações do Produto */}
        <View className="mb-6 bg-neutral-50 p-4 rounded-lg">
          <Text className="text-lg font-semibold text-text-primary mb-3">
            Informações do Produto
          </Text>
          
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">ID do Produto:</Text>
              <Text className="text-text-primary font-medium text-xs">{product.id}</Text>
            </View>
            
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">Status:</Text>
              <View className={`px-2 py-1 rounded-full ${getStatusColor(product.status)}`}>
                <Text className="text-sm font-medium">
                  {getStatusText(product.status)}
                </Text>
              </View>
            </View>

            {product.slug && (
              <View className="flex-row justify-between">
                <Text className="text-text-secondary">Slug:</Text>
                <Text className="text-text-primary font-medium text-xs">{product.slug}</Text>
              </View>
            )}
            
            <View className="flex-row justify-between">
              <Text className="text-text-secondary">Criado em:</Text>
              <Text className="text-text-primary">
                {new Date(product.created_at).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Text>
            </View>
            
            {product.updated_at && (
              <View className="flex-row justify-between">
                <Text className="text-text-secondary">Atualizado em:</Text>
                <Text className="text-text-primary">
                  {new Date(product.updated_at).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            )}

            {product.published_at && (
              <View className="flex-row justify-between">
                <Text className="text-text-secondary">Publicado em:</Text>
                <Text className="text-text-primary">
                  {new Date(product.published_at).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Ações */}
        <View className="flex-row space-x-4 mb-6">
          <TouchableOpacity
            onPress={handleEdit}
            className="flex-1 bg-cta py-3 rounded-lg items-center"
          >
            <Text className="text-white font-semibold">Editar Produto</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleDelete}
            className="flex-1 bg-error-600 py-3 rounded-lg items-center"
            disabled={isDeleting || isDeletingMutation}
          >
            {isDeleting || isDeletingMutation ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold">Excluir</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Loading Overlay */}
      {(isDeleting || isDeletingMutation) && (
        <View className="absolute inset-0 bg-black bg-opacity-50 justify-center items-center">
          <View className="bg-cardBg-primary p-6 rounded-lg">
            <ActivityIndicator size="large" color="#DC2626" />
            <Text className="mt-4 text-text-primary font-medium text-center">
              Excluindo produto...
            </Text>
          </View>
        </View>
      )}
    </SafeLayout>
  );
}
