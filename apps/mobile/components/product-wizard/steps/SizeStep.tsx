import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSizeTables, SizeTable } from '../../../hooks/use-size-tables';
import { useCustomSizeTables } from '../../../hooks/use-custom-size-tables';
import { CustomSizeTableManager } from './CustomSizeTableManager';
import { supabase } from '../../../lib/supabase';

interface StepProps {
  data: {
    categoryId: string | null;
    subcategoryId: string | null;
    gender: string | null;
    selectedSizes: string[];
    sizeTableId?: string;
    subcategorySizeTableId?: string;
    customSizeTableId?: string;
  };
  onUpdate: (data: Partial<StepProps['data']>) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors?: string[];
}

export function SizeStep({ data, onUpdate, onNext, onPrevious, errors = [] }: StepProps) {
  const [selectedSizes, setSelectedSizes] = useState<string[]>(data.selectedSizes || []);
  const [showCustomTableManager, setShowCustomTableManager] = useState(false);
  const [selectedCustomTableId, setSelectedCustomTableId] = useState<string | null>(
    data.customSizeTableId || null
  );
  const [defaultTable, setDefaultTable] = useState<SizeTable | null>(null);
  const prevCategoryRef = useRef<string | null>(data.categoryId);
  const prevSubcategoryRef = useRef<string | null>(data.subcategoryId);
  
  const { table, type, loading, error } = useSizeTables(
    data.categoryId,
    data.subcategoryId,
    data.gender,
    selectedCustomTableId
  );

  const { customTables } = useCustomSizeTables(data.categoryId, data.subcategoryId);

  // Buscar sempre a tabela padrão do sistema (created_by IS NULL)
  useEffect(() => {
    const isMockId = (id: string | null) => id && (id.startsWith('mock-') || id.startsWith('mock-sub-'));

    const fetchDefaultTable = async () => {
      if (!data.categoryId || !data.gender) {
        setDefaultTable(null);
        return;
      }

      // Quando IDs são mock, usar tabela padrão para layout
      if (isMockId(data.categoryId) || isMockId(data.subcategoryId)) {
        setDefaultTable({
          id: 'mock-size-table',
          name: 'Tamanhos Padrão',
          gender: data.gender,
          sizes: [
            { size: 'P', measurements: 'Peito: 86-90cm | Cintura: 70-74cm | Quadril: 90-94cm' },
            { size: 'M', measurements: 'Peito: 90-94cm | Cintura: 74-78cm | Quadril: 94-98cm' },
            { size: 'G', measurements: 'Peito: 94-98cm | Cintura: 78-82cm | Quadril: 98-102cm' },
            { size: 'GG', measurements: 'Peito: 98-102cm | Cintura: 82-86cm | Quadril: 102-106cm' },
          ],
          type: 'category',
          isCustom: false,
          created_by: null,
        });
        return;
      }

      try {
        // 1. Tentar buscar tabela padrão da subcategoria primeiro
        if (data.subcategoryId) {
          const { data: subcategoryTable, error: subError } = await supabase
            .from('subcategory_size_tables')
            .select('*')
            .eq('subcategory_id', data.subcategoryId)
            .eq('gender', data.gender)
            .is('created_by', null)
            .eq('is_active', true)
            .single();

          if (!subError && subcategoryTable) {
            setDefaultTable({
              id: subcategoryTable.id,
              name: subcategoryTable.name,
              gender: subcategoryTable.gender,
              sizes: subcategoryTable.sizes || [],
              description: subcategoryTable.description,
              type: 'subcategory',
              isCustom: false,
              created_by: null,
            });
            return;
          }
        }

        // 2. Buscar tabela padrão da categoria
        const { data: categoryTable, error: catError } = await supabase
          .from('category_size_tables')
          .select('*')
          .eq('category_id', data.categoryId)
          .eq('gender', data.gender)
          .is('created_by', null)
          .eq('is_active', true)
          .single();

        if (!catError && categoryTable) {
          setDefaultTable({
            id: categoryTable.id,
            name: categoryTable.name,
            gender: categoryTable.gender,
            sizes: categoryTable.sizes || [],
            description: categoryTable.description,
            type: 'category',
            isCustom: false,
            created_by: null,
          });
        } else {
          setDefaultTable(null);
        }
      } catch (err) {
        console.error('Erro ao buscar tabela padrão:', err);
        setDefaultTable(null);
      }
    };

    fetchDefaultTable();
  }, [data.categoryId, data.subcategoryId, data.gender]);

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
    if (table?.isCustom) {
      // Tabela customizada: salvar no campo apropriado baseado no tipo
      onUpdate({
        selectedSizes,
        sizeTableId: type === 'category' ? table.id : undefined,
        subcategorySizeTableId: type === 'subcategory' ? table.id : undefined,
        customSizeTableId: table.id,
      });
    } else {
      // Tabela padrão: salvar normalmente
      onUpdate({
        selectedSizes,
        sizeTableId: type === 'category' ? table?.id : undefined,
        subcategorySizeTableId: type === 'subcategory' ? table?.id : undefined,
        customSizeTableId: undefined,
      });
    }
  }, [selectedSizes, table, type, onUpdate]);

  // Limpar seleção de tabela customizada quando categoria/subcategoria mudar
  useEffect(() => {
    const categoryChanged = prevCategoryRef.current !== data.categoryId;
    const subcategoryChanged = prevSubcategoryRef.current !== data.subcategoryId;
    
    if ((categoryChanged || subcategoryChanged) && selectedCustomTableId) {
      setSelectedCustomTableId(null);
    }
  }, [data.categoryId, data.subcategoryId, selectedCustomTableId]);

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
    <>
      <ScrollView className="flex-1 px-6 py-4">
        {/* Header com informações da tabela */}
        <View className="bg-white rounded-xl p-4 mb-4 border border-gray-200">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-1">
              <Text className="text-lg font-semibold text-gray-900">{table?.name}</Text>
              {table?.description && (
                <Text className="text-gray-600 text-sm mt-1">{table.description}</Text>
              )}
            </View>
            {table?.isCustom && (
              <View className="bg-cta/10 px-2 py-1 rounded">
                <Text className="text-cta text-xs font-medium">Customizada</Text>
              </View>
            )}
          </View>
          <View className="flex-row items-center gap-2 mt-2">
            <View className="bg-info-100 px-2 py-1 rounded">
              <Text className="text-info-700 text-xs font-medium">{table?.gender}</Text>
            </View>
            {!table?.isCustom && (
              <TouchableOpacity
                onPress={() => setShowCustomTableManager(true)}
                className="flex-row items-center bg-gray-100 px-3 py-1.5 rounded-lg"
              >
                <Ionicons name="settings-outline" size={16} color="#374151" />
                <Text className="text-gray-700 text-xs font-medium ml-1">
                  Gerenciar Tabelas
                </Text>
              </TouchableOpacity>
            )}
            {table?.isCustom && (
              <>
                <TouchableOpacity
                  onPress={() => {
                    setSelectedCustomTableId(null);
                    setSelectedSizes([]);
                  }}
                  className="flex-row items-center bg-green-100 px-3 py-1.5 rounded-lg"
                >
                  <Ionicons name="arrow-back-outline" size={16} color="#059669" />
                  <Text className="text-green-700 text-xs font-medium ml-1">
                    Voltar ao Padrão
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setShowCustomTableManager(true)}
                  className="flex-row items-center bg-gray-100 px-3 py-1.5 rounded-lg"
                >
                  <Ionicons name="settings-outline" size={16} color="#374151" />
                  <Text className="text-gray-700 text-xs font-medium ml-1">
                    Gerenciar
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Seleção de tamanhos */}
        <View className="bg-white rounded-xl p-4 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            Tamanhos disponíveis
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

      {/* Modal de Gerenciamento de Tabelas Customizadas */}
      {showCustomTableManager && (
        <>
          {console.log('🔍 DEBUG SizeStep - Valores passados para CustomSizeTableManager:', {
            categoryId: data.categoryId,
            subcategoryId: data.subcategoryId,
            gender: data.gender,
          })}
          <CustomSizeTableManager
            visible={showCustomTableManager}
            onClose={() => setShowCustomTableManager(false)}
            categoryId={data.categoryId}
            subcategoryId={data.subcategoryId}
            gender={data.gender}
            templateTable={defaultTable}
            onTableSelect={(tableId) => {
              // Se tableId for null ou vazio, limpar seleção de custom table para voltar à padrão
              if (!tableId) {
                setSelectedCustomTableId(null);
              } else {
                setSelectedCustomTableId(tableId);
              }
              setSelectedSizes([]); // Limpar seleção de tamanhos ao trocar tabela
            }}
            onTableCreated={(tableId) => {
              setSelectedCustomTableId(tableId);
              setSelectedSizes([]);
            }}
          />
        </>
      )}
    </>
  );
}
