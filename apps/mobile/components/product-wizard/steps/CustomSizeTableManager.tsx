import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCustomSizeTables, CreateCustomTableData } from '../../../hooks/use-custom-size-tables';
import { SizeTable } from '../../../hooks/use-size-tables';

interface CustomSizeTableManagerProps {
  visible: boolean;
  onClose: () => void;
  categoryId: string | null;
  subcategoryId: string | null;
  gender: string | null;
  templateTable: SizeTable | null;
  onTableSelect?: (tableId: string | null) => void;
  onTableCreated?: (tableId: string) => void;
}

interface SizeItem {
  size: string;
  measurements: string;
}

interface MeasurementField {
  name: string;
  value: string;
}

export function CustomSizeTableManager({
  visible,
  onClose,
  categoryId,
  subcategoryId,
  gender,
  templateTable,
  onTableSelect,
  onTableCreated,
}: CustomSizeTableManagerProps) {
  const { customTables, loading, createTable, updateTable, deleteTable, refetch } =
    useCustomSizeTables(categoryId, subcategoryId);

  // Debug: verificar se templateTable está sendo recebido
  console.log('🔍 DEBUG CustomSizeTableManager - templateTable:', {
    hasTemplateTable: !!templateTable,
    templateTableName: templateTable?.name,
    templateTableId: templateTable?.id,
  });

  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');
  const [editingTableId, setEditingTableId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    sizes: SizeItem[];
  }>({
    name: '',
    description: '',
    sizes: [],
  });
  const [saving, setSaving] = useState(false);

  // Inicializar form com template quando criar nova tabela
  useEffect(() => {
    if (mode === 'create' && templateTable) {
      setFormData({
        name: `${templateTable.name} (Customizada)`,
        description: templateTable.description || '',
        sizes: templateTable.sizes.map(s => ({ ...s })),
      });
    }
  }, [mode, templateTable]);

  // Carregar dados da tabela ao editar
  useEffect(() => {
    if (mode === 'edit' && editingTableId) {
      const table = customTables.find(t => t.id === editingTableId);
      if (table) {
        setFormData({
          name: table.name,
          description: table.description || '',
          sizes: table.sizes.map(s => ({ ...s })),
        });
      }
    }
  }, [mode, editingTableId, customTables]);

  const handleCreate = () => {
    if (!templateTable) {
      console.error('Erro: Nenhuma tabela padrão disponível como template');
      return;
    }
    setMode('create');
    setEditingTableId(null);
  };

  const handleEdit = (tableId: string) => {
    setMode('edit');
    setEditingTableId(tableId);
  };

  const handleDelete = async (tableId: string) => {
    try {
      await deleteTable(tableId);
      await refetch();
      console.log('Tabela deletada com sucesso');
    } catch (error) {
      console.error('Erro ao deletar tabela:', error instanceof Error ? error.message : 'Erro ao deletar tabela');
    }
  };

  const handleSave = async () => {
    // Debug: verificar valores recebidos
    console.log('🔍 DEBUG handleSave:', {
      categoryId,
      subcategoryId,
      gender,
      mode,
      formDataName: formData.name,
      sizesCount: formData.sizes.length,
    });

    if (!formData.name.trim()) {
      console.error('Erro: Nome da tabela é obrigatório');
      return;
    }

    if (formData.sizes.length === 0) {
      console.error('Erro: Adicione pelo menos um tamanho');
      return;
    }

    // Validar que todos os tamanhos têm medidas
    const invalidSizes = formData.sizes.filter(s => !s.size.trim() || !s.measurements.trim());
    if (invalidSizes.length > 0) {
      console.error('Erro: Todos os tamanhos devem ter nome e medidas preenchidos');
      return;
    }

    if (!gender) {
      console.error('Erro: Gênero é obrigatório');
      return;
    }

    // Validar que temos pelo menos category_id ou subcategory_id
    // categoryId sempre deve existir, subcategoryId pode ser null
    if (!categoryId) {
      console.error('Erro: Categoria é obrigatória. categoryId:', categoryId);
      return;
    }

    setSaving(true);

    try {
      const tableData: CreateCustomTableData = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        gender: gender as 'MASCULINO' | 'FEMININO' | 'UNISEX',
        sizes: formData.sizes.map(s => ({
          size: s.size.trim(),
          measurements: s.measurements.trim(),
        })),
      };

      // Se há subcategoria, criar tabela de subcategoria, senão criar de categoria
      if (subcategoryId) {
        tableData.subcategory_id = subcategoryId;
        console.log('📝 Criando tabela de subcategoria:', subcategoryId);
      } else if (categoryId) {
        tableData.category_id = categoryId;
        console.log('📝 Criando tabela de categoria:', categoryId);
      } else {
        console.error('❌ Erro: Nem categoryId nem subcategoryId estão disponíveis');
        throw new Error('Categoria ou subcategoria é obrigatória');
      }

      console.log('📦 Dados da tabela a ser criada:', JSON.stringify(tableData, null, 2));

      if (mode === 'create') {
        const newTable = await createTable(tableData);
        await refetch();
        console.log('Tabela customizada criada com sucesso:', newTable.id);
        onTableCreated?.(newTable.id);
        setMode('list');
      } else if (mode === 'edit' && editingTableId) {
        await updateTable(editingTableId, tableData);
        await refetch();
        console.log('Tabela customizada atualizada com sucesso');
        setMode('list');
        setEditingTableId(null);
      }
    } catch (error) {
      console.error('Erro ao salvar tabela:', error instanceof Error ? error.message : 'Erro ao salvar tabela');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSize = () => {
    setFormData(prev => ({
      ...prev,
      sizes: [...prev.sizes, { size: '', measurements: '' }],
    }));
  };

  const handleRemoveSize = (index: number) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.filter((_, i) => i !== index),
    }));
  };

  const handleSizeChange = (index: number, field: 'size' | 'measurements', value: string) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes.map((s, i) => (i === index ? { ...s, [field]: value } : s)),
    }));
  };

  // Função para extrair medidas do texto de measurements
  const parseMeasurements = (measurementsText: string): MeasurementField[] => {
    if (!measurementsText.trim()) return [];
    
    const measurements: MeasurementField[] = [];
    const measureRegex = /(\w+)\s+(\d+)-(\d+)cm/gi;
    let match;
    
    while ((match = measureRegex.exec(measurementsText)) !== null) {
      measurements.push({
        name: match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase(),
        value: `${match[2]}-${match[3]}`,
      });
    }
    
    return measurements;
  };

  // Função para obter todas as medidas únicas de todos os tamanhos
  const getAllMeasurements = (): string[] => {
    const measureSet = new Set<string>();
    
    formData.sizes.forEach(size => {
      if (size.measurements) {
        const parsed = parseMeasurements(size.measurements);
        parsed.forEach(m => measureSet.add(m.name));
      }
    });
    
    // Se não encontrou medidas, retornar padrão
    if (measureSet.size === 0) {
      return ['Torax', 'Cintura', 'Quadril', 'Comprimento'];
    }
    
    return Array.from(measureSet);
  };

  // Função para obter valor de uma medida específica de um tamanho
  const getMeasureValue = (sizeItem: SizeItem, measureName: string): string => {
    const parsed = parseMeasurements(sizeItem.measurements);
    const measure = parsed.find(m => m.name.toLowerCase() === measureName.toLowerCase());
    return measure ? measure.value : '';
  };

  // Função para atualizar uma medida específica
  const handleMeasureChange = (sizeIndex: number, measureName: string, value: string) => {
    setFormData(prev => {
      const newSizes = [...prev.sizes];
      const sizeItem = newSizes[sizeIndex];
      const parsed = parseMeasurements(sizeItem.measurements);
      
      // Atualizar ou adicionar medida
      const measureIndex = parsed.findIndex(m => m.name.toLowerCase() === measureName.toLowerCase());
      if (measureIndex >= 0) {
        parsed[measureIndex].value = value;
      } else {
        parsed.push({ name: measureName, value });
      }
      
      // Reconstruir string de measurements
      const measurementsString = parsed
        .map(m => `${m.name} ${m.value.replace('-', '-')}cm`)
        .join(', ');
      
      newSizes[sizeIndex] = {
        ...sizeItem,
        measurements: measurementsString,
      };
      
      return {
        ...prev,
        sizes: newSizes,
      };
    });
  };

  const handleSelectTable = (tableId: string | null) => {
    onTableSelect?.(tableId);
    onClose();
  };

  const handleUseDefaultTable = () => {
    // Passar null para voltar à tabela padrão
    onTableSelect?.(null);
    onClose();
  };

  const renderList = () => (
    <View className="flex-1">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-xl font-bold text-gray-900">Gerenciar Tabelas</Text>
        <TouchableOpacity
          onPress={handleCreate}
          className="bg-cta px-4 py-2 rounded-lg flex-row items-center"
        >
          <Ionicons name="add" size={20} color="white" />
          <Text className="text-white font-semibold ml-2">Nova</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1">
        {/* Tabela Padrão do Sistema - SEMPRE aparece primeiro */}
        {templateTable && (
          <View className="bg-white border-2 border-gray-300 rounded-xl p-4 mb-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <View className="flex-row items-center mb-1">
                  <Text className="text-lg font-semibold text-gray-900">{templateTable.name}</Text>
                </View>
                {templateTable.description && (
                  <Text className="text-gray-600 text-sm mt-1">{templateTable.description}</Text>
                )}
                <View className="flex-row items-center mt-2">
                  <View className="bg-info-100 px-2 py-1 rounded mr-2">
                    <Text className="text-info-700 text-xs font-medium">{templateTable.gender}</Text>
                  </View>
                  <Text className="text-gray-500 text-xs">
                    {templateTable.sizes.length} tamanho{templateTable.sizes.length > 1 ? 's' : ''}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={handleUseDefaultTable}
                className="bg-cta px-4 py-2 rounded-lg ml-3"
              >
                <Text className="text-white font-semibold">Usar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Título das Tabelas Customizadas */}
        {customTables.length > 0 && (
          <View className="mb-3">
            <Text className="text-lg font-semibold text-gray-900">Tabelas Customizadas</Text>
          </View>
        )}

        {loading ? (
          <View className="items-center justify-center py-12">
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : customTables.length === 0 ? (
          <View className="items-center justify-center py-12">
            <Ionicons name="document-text-outline" size={64} color="#9CA3AF" />
            <Text className="text-gray-600 text-center mt-4">
              Nenhuma tabela customizada criada ainda
            </Text>
            <Text className="text-gray-500 text-center text-sm mt-2">
              Crie uma tabela personalizada baseada na tabela padrão
            </Text>
          </View>
        ) : (
          <>
            {customTables.map(table => (
            <View
              key={table.id}
              className="bg-white rounded-xl p-4 mb-3 border border-gray-200"
            >
              <View className="flex-row items-start justify-between mb-2">
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-gray-900">{table.name}</Text>
                  {table.description && (
                    <Text className="text-gray-600 text-sm mt-1">{table.description}</Text>
                  )}
                  <View className="flex-row items-center mt-2">
                    <View className="bg-info-100 px-2 py-1 rounded mr-2">
                      <Text className="text-info-700 text-xs font-medium">{table.gender}</Text>
                    </View>
                    <Text className="text-gray-500 text-xs">
                      {table.sizes.length} tamanho{table.sizes.length > 1 ? 's' : ''}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="flex-row gap-2 mt-3">
                <TouchableOpacity
                  onPress={() => handleSelectTable(table.id)}
                  className="flex-1 bg-cta py-2 rounded-lg items-center"
                >
                  <Text className="text-white font-semibold">Usar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleEdit(table.id)}
                  className="bg-gray-200 px-4 py-2 rounded-lg"
                >
                  <Ionicons name="pencil" size={20} color="#374151" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDelete(table.id)}
                  className="bg-red-100 px-4 py-2 rounded-lg"
                >
                  <Ionicons name="trash" size={20} color="#DC2626" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          </>
        )}
      </ScrollView>
    </View>
  );

  const renderForm = () => (
    <ScrollView className="flex-1">
      <View className="mb-4">
        <Text className="text-sm font-semibold text-gray-700 mb-2">Nome da Tabela *</Text>
        <TextInput
          value={formData.name}
          onChangeText={text => setFormData(prev => ({ ...prev, name: text }))}
          placeholder="Ex: Tabela Personalizada - Camisetas"
          className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <View className="mb-4">
        <Text className="text-sm font-semibold text-gray-700 mb-2">Descrição (Opcional)</Text>
        <TextInput
          value={formData.description}
          onChangeText={text => setFormData(prev => ({ ...prev, description: text }))}
          placeholder="Descrição da tabela..."
          multiline
          numberOfLines={3}
          className="bg-white border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
          placeholderTextColor="#9CA3AF"
        />
      </View>

      <View className="mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-sm font-semibold text-gray-700">Tamanhos *</Text>
          <TouchableOpacity
            onPress={handleAddSize}
            className="bg-cta px-3 py-1.5 rounded-lg flex-row items-center"
          >
            <Ionicons name="add" size={16} color="white" />
            <Text className="text-white text-sm font-medium ml-1">Adicionar</Text>
          </TouchableOpacity>
        </View>

        {formData.sizes.length === 0 ? (
          <View className="bg-gray-50 rounded-lg p-6 items-center">
            <Ionicons name="information-circle-outline" size={32} color="#9CA3AF" />
            <Text className="text-gray-600 text-center mt-2">
              Adicione pelo menos um tamanho
            </Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="bg-white border border-gray-200 rounded-lg overflow-hidden min-w-full">
              {/* Cabeçalho da tabela */}
              <View className="flex-row bg-gray-100">
              <View 
                className="border-r border-gray-200"
                style={{ 
                  width: 80,
                  padding: 12,
                }}
              >
                <Text className="font-semibold text-gray-900 text-center text-xs">
                  Tamanho
                </Text>
              </View>
              {getAllMeasurements().map((measure, index) => (
                <View 
                  key={index}
                  className="flex-1 border-l border-gray-200"
                  style={{ 
                    padding: 12,
                    minWidth: 70,
                  }}
                >
                  <Text 
                    className="font-semibold text-gray-900 text-center text-xs"
                    numberOfLines={1}
                    adjustsFontSizeToFit={true}
                    minimumFontScale={0.8}
                  >
                    {measure}
                  </Text>
                </View>
              ))}
              {formData.sizes.length > 1 && (
                <View 
                  className="border-l border-gray-200"
                  style={{ 
                    width: 50,
                    padding: 12,
                  }}
                >
                  <Text className="font-semibold text-gray-900 text-center text-xs">
                    Ações
                  </Text>
                </View>
              )}
            </View>
            
            {/* Linhas de tamanhos */}
            {formData.sizes.map((sizeItem, index) => {
              const measurements = getAllMeasurements();
              return (
                <View key={index} className="flex-row border-b border-gray-200">
                  {/* Coluna do nome do tamanho */}
                  <View 
                    className="border-r border-gray-200 bg-gray-50"
                    style={{ 
                      width: 80,
                      padding: 12,
                    }}
                  >
                    <TextInput
                      value={sizeItem.size}
                      onChangeText={text => handleSizeChange(index, 'size', text)}
                      placeholder="Ex: P, M, G"
                      className="font-medium text-gray-900 text-center text-xs"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>
                  
                  {/* Colunas de medidas */}
                  {measurements.map((measure, measureIndex) => {
                    const measureValue = getMeasureValue(sizeItem, measure);
                    return (
                      <View 
                        key={measureIndex}
                        className="flex-1 border-l border-gray-200"
                        style={{ 
                          padding: 8,
                          minWidth: 70,
                        }}
                      >
                        <TextInput
                          value={measureValue}
                          onChangeText={text => handleMeasureChange(index, measure, text)}
                          placeholder="Ex: 78-82"
                          className="text-gray-700 text-center text-xs"
                          placeholderTextColor="#9CA3AF"
                          keyboardType="numeric"
                        />
                      </View>
                    );
                  })}
                  
                  {/* Coluna de ações */}
                  {formData.sizes.length > 1 && (
                    <View 
                      className="border-l border-gray-200 bg-gray-50"
                      style={{ 
                        width: 50,
                        padding: 8,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => handleRemoveSize(index)}
                        className="bg-red-100 px-2 py-1 rounded"
                      >
                        <Ionicons name="trash" size={14} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
            </View>
          </ScrollView>
        )}
      </View>
    </ScrollView>
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-white border-b border-gray-200 px-4 py-4 flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-xl font-bold text-gray-900">
              {mode === 'list'
                ? 'Gerenciar Tabelas'
                : mode === 'create'
                ? 'Criar Tabela Customizada'
                : 'Editar Tabela Customizada'}
            </Text>
            {mode === 'list' && (
              <Text className="text-sm text-gray-600 mt-1">
                Gerencie suas tabelas de tamanho personalizadas
              </Text>
            )}
          </View>
          <TouchableOpacity
            onPress={() => {
              if (mode === 'list') {
                onClose();
              } else {
                setMode('list');
                setEditingTableId(null);
              }
            }}
            className="ml-4"
          >
            <Ionicons name="close" size={28} color="#374151" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="flex-1 px-4 py-4">
          {mode === 'list' ? renderList() : renderForm()}
        </View>

        {/* Footer Actions */}
        {mode !== 'list' && (
          <View className="bg-white border-t border-gray-200 px-4 py-4 flex-row gap-3">
            <TouchableOpacity
              onPress={() => {
                setMode('list');
                setEditingTableId(null);
              }}
              className="flex-1 bg-gray-200 py-3 rounded-lg items-center"
              disabled={saving}
            >
              <Text className="text-gray-700 font-semibold">Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              className="flex-1 bg-cta py-3 rounded-lg items-center"
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text className="text-white font-semibold">Salvar</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </View>
    </Modal>
  );
}

