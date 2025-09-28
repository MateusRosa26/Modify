import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useSizeTables } from '../../../hooks/use-size-tables';

interface StepProps {
  data: {
    categoryId: string | null;
    subcategoryId: string | null;
    gender: string | null;
    selectedSizes: string[];
    sizeTableId?: string;
    subcategorySizeTableId?: string;
  };
  onUpdate: (data: Partial<StepProps['data']>) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors?: string[];
}

export function SizeStep({ data, onUpdate, onNext, onPrevious, errors = [] }: StepProps) {
  const [selectedSizes, setSelectedSizes] = useState<string[]>(data.selectedSizes || []);
  const prevCategoryRef = useRef<string | null>(data.categoryId);
  const prevSubcategoryRef = useRef<string | null>(data.subcategoryId);
  
  const { table, type, loading, error } = useSizeTables(
    data.categoryId,
    data.subcategoryId,
    data.gender
  );

  // Limpar tamanhos selecionados quando categoria/subcategoria mudar
  useEffect(() => {
    const categoryChanged = prevCategoryRef.current !== data.categoryId;
    const subcategoryChanged = prevSubcategoryRef.current !== data.subcategoryId;
    
    if ((categoryChanged || subcategoryChanged) && selectedSizes.length > 0) {
      setSelectedSizes([]);
    }
    
    // Atualizar refs
    prevCategoryRef.current = data.categoryId;
    prevSubcategoryRef.current = data.subcategoryId;
  }, [data.categoryId, data.subcategoryId, selectedSizes.length]);

  // Atualizar dados sempre que os tamanhos mudarem
  useEffect(() => {
    onUpdate({
      selectedSizes,
      sizeTableId: type === 'category' ? table?.id : undefined,
      subcategorySizeTableId: type === 'subcategory' ? table?.id : undefined,
    });
  }, [selectedSizes, table, type, onUpdate]);

  const handleSizeToggle = (size: string) => {
    setSelectedSizes(prev => 
      prev.includes(size) 
        ? prev.filter(s => s !== size)
        : [...prev, size]
    );
  };

  const canGoNext = () => {
    if (type === 'none') return true; // Sem tamanho = opcional
    return selectedSizes.length > 0;
  };

  const getStepTitle = () => {
    switch (type) {
      case 'subcategory':
        return 'Tamanhos - Subcategoria Específica';
      case 'category':
        return 'Tamanhos - Categoria Padrão';
      case 'none':
        return 'Tamanhos Opcionais';
      default:
        return 'Seleção de Tamanhos';
    }
  };

  const getStepDescription = () => {
    switch (type) {
      case 'subcategory':
        return 'Esta subcategoria tem tamanhos específicos';
      case 'category':
        return 'Usando tamanhos padrão da categoria';
      case 'none':
        return 'Este produto não requer tamanhos específicos';
      default:
        return 'Selecione os tamanhos disponíveis';
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="text-gray-600 mt-4">Carregando tabela de tamanhos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center px-6">
        <Text className="text-red-500 text-center mb-4">Erro ao carregar tamanhos</Text>
        <Text className="text-gray-600 text-center">{error}</Text>
      </View>
    );
  }

  // Cenário: Sem tabela de tamanho (opcional)
  if (type === 'none') {
    return (
      <View className="flex-1 justify-center items-center px-6">
        <Text className="text-2xl font-bold text-gray-900 mb-4">
          Tamanhos Não Necessários
        </Text>
        <Text className="text-gray-600 text-center mb-8">
          Este produto não requer seleção de tamanhos específicos.
          Você pode pular este passo e continuar.
        </Text>
        <TouchableOpacity
          onPress={onNext}
          className="bg-cta px-8 py-4 rounded-xl"
        >
          <Text className="text-white font-semibold text-lg">Continuar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Cenário: Com tabela de tamanho
  return (
    <ScrollView className="flex-1 px-6 py-4">
        {/* Informações da tabela */}
        <View className="bg-white rounded-xl p-4 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-2">
            {table?.name}
          </Text>
          {table?.description && (
            <Text className="text-gray-600 text-sm">
              {table.description}
            </Text>
          )}
          <Text className="text-gray-500 text-xs mt-2">
            Gênero: {table?.gender} • Tipo: {type === 'subcategory' ? 'Subcategoria' : 'Categoria'}
          </Text>
        </View>

        {/* Seleção de tamanhos */}
        <View className="bg-white rounded-xl p-4 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Selecione os Tamanhos Disponíveis
          </Text>
          <Text className="text-gray-600 text-sm mb-4">
            Escolha quais tamanhos você oferece para este produto
          </Text>
          
          <View className="flex-row flex-wrap gap-3">
            {table?.sizes.map((sizeItem, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleSizeToggle(sizeItem.size)}
                className={`px-4 py-3 rounded-xl border-2 ${
                  selectedSizes.includes(sizeItem.size)
                    ? 'border-cta bg-cta/10'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <Text className={`font-semibold ${
                  selectedSizes.includes(sizeItem.size)
                    ? 'text-cta'
                    : 'text-gray-700'
                }`}>
                  {sizeItem.size}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Medidas dos tamanhos selecionados */}
          {selectedSizes.length > 0 && (
            <View className="mt-6">
              <Text className="text-lg font-semibold text-gray-900 mb-3">
                Medidas dos Tamanhos Selecionados
              </Text>
              {selectedSizes.map(sizeName => {
                const sizeItem = table?.sizes.find(s => s.size === sizeName);
                return (
                  <View key={sizeName} className="bg-gray-50 rounded-lg p-3 mb-2">
                    <Text className="font-semibold text-gray-900">{sizeName}</Text>
                    <Text className="text-gray-600 text-sm">{sizeItem?.measurements}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Resumo da seleção */}
        {selectedSizes.length > 0 && (
          <View className="bg-cta/10 rounded-xl p-4 mb-6">
            <Text className="text-cta font-semibold text-center">
              {selectedSizes.length} tamanho{selectedSizes.length > 1 ? 's' : ''} selecionado{selectedSizes.length > 1 ? 's' : ''}
            </Text>
            <Text className="text-cta text-sm text-center mt-1">
              {selectedSizes.join(', ')}
            </Text>
          </View>
        )}

        {/* Erros */}
        {errors.length > 0 && (
          <View className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            {errors.map((error, index) => (
              <Text key={index} className="text-red-600 text-sm">
                • {error}
              </Text>
            ))}
          </View>
        )}
    </ScrollView>
  );
}
