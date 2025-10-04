import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, Alert } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { WizardData } from '../../../types/product-wizard';
import { StepNavigation } from '../shared/StepNavigation';
import { Alert as CustomAlert, ConfirmDialog } from '../../../components/ui';
// import { useProductExclusivity } from '../../../hooks/use-product-exclusivity';
import { ExclusivityBadge } from '../../ExclusivityBadge';

interface PreviewStepProps {
  data: WizardData;
  onUpdate: (updates: Partial<WizardData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors: Record<string, string[]>;
  isLoading?: boolean;
}

export function PreviewStep({ 
  data, 
  onUpdate, 
  onNext, 
  onPrevious, 
  errors, 
  isLoading = false 
}: PreviewStepProps) {
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'draft' | 'publish' | null>(null);

  // Obter exclusividade baseada nos dados do wizard
  const getExclusivity = () => {
    if (data.exclusivityType && data.exclusivityType !== 'NONE') {
      return {
        exclusivity_type: data.exclusivityType,
        data: data.exclusivityData,
        metadata: data.exclusivityMetadata
      };
    }
    return null;
  };

  const exclusivity = getExclusivity();

  // Obter imagem de capa
  const getCoverImage = () => {
    if (data.images && data.images.length > 0 && data.coverImageIndex !== undefined) {
      return data.images[data.coverImageIndex];
    }
    return data.images?.[0] || '';
  };

  // Obter preço formatado
  const getFormattedPrice = () => {
    if (data.salePrice && data.salePrice > 0) {
      return {
        original: data.price,
        sale: data.salePrice,
        hasDiscount: true
      };
    }
    return {
      original: data.price,
      sale: data.price,
      hasDiscount: false
    };
  };

  // Obter cores formatadas
  const getFormattedColors = () => {
    const colors = [...(data.selectedColors || [])];
    const customColors = data.customColors?.map(c => c.name) || [];
    const allColors = [...colors, ...customColors];
    
    // Filtrar apenas strings válidas e remover duplicatas
    return allColors
      .filter(color => typeof color === 'string' && color.trim() !== '')
      .slice(0, 3); // Mostrar apenas 3 cores
  };

  // Obter tamanhos formatados
  const getFormattedSizes = () => {
    return data.selectedSizes?.slice(0, 5) || []; // Mostrar apenas 5 tamanhos
  };

  // Calcular variações totais
  const getTotalVariations = () => {
    // CORREÇÃO: selectedColors contém TODAS as cores selecionadas (padrão + custom)
    // customColors são apenas as cores disponíveis para o vendedor, não selecionadas
    const selectedColorsCount = data.selectedColors?.length || 0;
    const sizes = data.selectedSizes?.length || 0;
    
    // Se não há cores ou tamanhos, retorna 0
    if (selectedColorsCount === 0 || sizes === 0) return 0;
    
    // Cada cor selecionada pode ter cada tamanho = variação
    return selectedColorsCount * sizes;
  };

  // Calcular estoque total
  const getTotalStock = () => {
    // Priorizar stock_quantity se disponível (campo calculado)
    if (data.stock_quantity && data.stock_quantity > 0) {
      return data.stock_quantity;
    }
    
    // Fallback: calcular do inventário
    if (!data.inventory || data.inventory.length === 0) return 0;
    
    // Soma todas as quantidades do inventário
    const total = data.inventory.reduce((total, item) => {
      return total + (item.quantity || 0);
    }, 0);
    
    return total;
  };

  // Navegar para editar imagens
  const handleEditImages = () => {
    // Voltar para o step de imagens (step 7)
    onPrevious(); // Isso vai para o step anterior, que seria o QualityStep
    // Precisaríamos de uma função específica para ir para um step específico
    setAlertMessage('Funcionalidade de edição será implementada em breve');
    setShowAlert(true);
  };

  // Salvar como rascunho
  const handleSaveDraft = () => {
    setConfirmAction('draft');
    setShowConfirm(true);
  };

  // Publicar produto
  const handlePublish = () => {
    setConfirmAction('publish');
    setShowConfirm(true);
  };

  // Confirmar ação
  const handleConfirmAction = () => {
    if (confirmAction === 'draft') {
      setAlertMessage('Produto salvo como rascunho!');
      setShowAlert(true);
      // Aqui chamaria a função de salvar rascunho do hook
    } else if (confirmAction === 'publish') {
      setAlertMessage('Produto publicado com sucesso!');
      setShowAlert(true);
      // Aqui chamaria a função de publicar do hook
    }
    setShowConfirm(false);
    setConfirmAction(null);
  };

  const coverImage = getCoverImage();
  const priceInfo = getFormattedPrice();
  const colors = getFormattedColors();
  const sizes = getFormattedSizes();
  const totalVariations = getTotalVariations();
  const totalStock = getTotalStock();

  // Debug logs para entender os dados
  const selectedColorsCount = data.selectedColors?.length || 0;
  const customColorsCount = data.customColors?.length || 0;
  
  console.log('🔍 DEBUG PreviewStep - Lógica corrigida:');
  console.log('  - selectedColors (cores selecionadas):', data.selectedColors);
  console.log('  - selectedColors count:', selectedColorsCount);
  console.log('  - customColors (cores disponíveis para vendedor):', data.customColors);
  console.log('  - customColors count:', customColorsCount);
  console.log('  - selectedSizes array:', data.selectedSizes);
  console.log('  - selectedSizes count:', data.selectedSizes?.length || 0);
  console.log('  - totalColors (apenas selectedColors):', selectedColorsCount);
  console.log('  - multiplicação (selectedColors * sizes):', selectedColorsCount * (data.selectedSizes?.length || 0));
  console.log('  - totalVariations final:', totalVariations);

  return (
    <View className="flex-1 bg-gray-100">
      <ScrollView 
        className="flex-1" 
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-4 pt-4">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Preview do Produto
          </Text>
          <Text className="text-gray-600 mb-6 text-base">
            Veja como seu produto aparecerá para os clientes
          </Text>

          {/* Card do Produto - Preview */}
          <View className="bg-white rounded-xl shadow-lg overflow-hidden mb-6 mx-2">
            {/* Imagem Principal */}
            <View className="relative">
              <Image
                source={{ 
                  uri: coverImage || 'https://images.unsplash.com/photo-1521335629791-ce4aec67dd47?auto=format&fit=crop&w=400&q=60'
                }}
                style={{ width: '100%', aspectRatio: 2 / 3 }}
                resizeMode="cover"
              />
              
              {/* Badge de Exclusividade */}
              {exclusivity && (
                <View className="absolute top-3 left-3">
                  <ExclusivityBadge 
                    type={exclusivity.exclusivity_type as any}
                    size="medium"
                  />
                </View>
              )}

              {/* Botão de Favorito */}
              <TouchableOpacity className="absolute top-3 right-3 p-2 bg-black/50 rounded-full">
                <FontAwesome name="heart-o" size={16} color="white" />
              </TouchableOpacity>

              {/* Botão de Editar Imagem */}
              <TouchableOpacity
                className="absolute bottom-3 right-3 bg-blue-500 px-3 py-2 rounded-full flex-row items-center shadow-md"
                onPress={handleEditImages}
              >
                <FontAwesome name="edit" size={12} color="white" />
                <Text className="text-white text-xs ml-1 font-medium">Editar</Text>
              </TouchableOpacity>
            </View>

            {/* Informações do Produto */}
            <View className="p-5">
              <Text className="text-xl font-bold text-gray-900 mb-2" numberOfLines={2}>
                {data.name || 'Nome do Produto'}
              </Text>
              
              {/* Preço */}
              <View className="flex-row items-center mb-3">
                {priceInfo.hasDiscount ? (
                  <>
                    <Text className="text-xl font-bold text-green-600">
                      R$ {priceInfo.sale.toFixed(2)}
                    </Text>
                    <Text className="text-sm text-gray-500 line-through ml-3">
                      R$ {priceInfo.original.toFixed(2)}
                    </Text>
                  </>
                ) : (
                  <Text className="text-xl font-bold text-gray-900">
                    R$ {priceInfo.original.toFixed(2)}
                  </Text>
                )}
              </View>

              {/* Cores */}
              {colors.length > 0 && (
                <View className="mb-3">
                  <Text className="text-sm font-medium text-gray-600 mb-1">Cores:</Text>
                  <Text className="text-sm text-gray-800">
                    {colors.join(', ')}
                    {colors.length === 3 && '...'}
                  </Text>
                </View>
              )}

              {/* Tamanhos */}
              {sizes.length > 0 && (
                <View className="mb-2">
                  <Text className="text-sm font-medium text-gray-600 mb-1">Tamanhos:</Text>
                  <Text className="text-sm text-gray-800">
                    {sizes.join(', ')}
                    {sizes.length === 5 && '...'}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Resumo Detalhado */}
          <View className="bg-gray-50 rounded-xl p-5 mb-6 mx-2">
            <Text className="text-lg font-bold text-gray-900 mb-4">Resumo do Produto</Text>
            
            <View className="space-y-3">
              <View className="flex-row justify-between items-center py-2 border-b border-gray-200">
                <Text className="text-gray-600 font-medium">Categoria:</Text>
                <Text className="text-gray-900 font-semibold text-right flex-1 ml-2">
                  {data.categoryName || 'Não definida'}
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center py-2 border-b border-gray-200">
                <Text className="text-gray-600 font-medium">Subcategoria:</Text>
                <Text className="text-gray-900 font-semibold text-right flex-1 ml-2">
                  {data.subcategoryName || 'Não definida'}
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center py-2 border-b border-gray-200">
                <Text className="text-gray-600 font-medium">Gênero:</Text>
                <Text className="text-gray-900 font-semibold text-right flex-1 ml-2">
                  {data.gender || 'Não definido'}
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center py-2 border-b border-gray-200">
                <Text className="text-gray-600 font-medium">Variações:</Text>
                <Text className="text-gray-900 font-semibold text-right flex-1 ml-2">
                  {totalVariations} combinações
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center py-2 border-b border-gray-200">
                <Text className="text-gray-600 font-medium">Estoque Total:</Text>
                <Text className="text-gray-900 font-semibold text-right flex-1 ml-2">
                  {totalStock} unidades
                </Text>
              </View>
              
              <View className="flex-row justify-between items-center py-2">
                <Text className="text-gray-600 font-medium">Imagens:</Text>
                <Text className="text-gray-900 font-semibold text-right flex-1 ml-2">
                  {data.images?.length || 0} fotos
                </Text>
              </View>
            </View>
          </View>

          {/* Descrição */}
          {data.description && (
            <View className="bg-white rounded-xl p-5 mb-6 mx-2 shadow-sm">
              <Text className="text-lg font-bold text-gray-900 mb-3">Descrição</Text>
              <Text className="text-gray-700 leading-6 text-base">
                {data.description}
              </Text>
            </View>
          )}

          {/* Ações */}
          <View className="mb-6 px-4">
            <TouchableOpacity
              className="bg-blue-500 py-4 rounded-xl flex-row items-center justify-center shadow-lg mb-4"
              onPress={handlePublish}
              disabled={isLoading}
            >
              <FontAwesome name="check" size={18} color="white" />
              <Text className="text-white font-bold text-lg ml-2">
                {isLoading ? 'Publicando...' : 'Publicar Produto'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-gray-500 py-4 rounded-xl flex-row items-center justify-center shadow-lg"
              onPress={handleSaveDraft}
              disabled={isLoading}
            >
              <FontAwesome name="save" size={16} color="white" />
              <Text className="text-white font-semibold text-base ml-2">
                Salvar como Rascunho
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>


      {/* Alertas personalizados */}
      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title="Aviso"
        message={alertMessage}
        type="info"
      />

      <ConfirmDialog
        visible={showConfirm}
        onClose={() => setShowConfirm(false)}
        title={confirmAction === 'publish' ? 'Publicar Produto' : 'Salvar Rascunho'}
        message={
          confirmAction === 'publish' 
            ? 'Tem certeza que deseja publicar este produto? Ele ficará visível para os clientes.'
            : 'Deseja salvar este produto como rascunho? Você pode editá-lo depois.'
        }
        confirmText={confirmAction === 'publish' ? 'Publicar' : 'Salvar'}
        cancelText="Cancelar"
        onConfirm={handleConfirmAction}
        type={confirmAction === 'publish' ? 'success' : 'info'}
      />
    </View>
  );
}
