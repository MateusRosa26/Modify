import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSellerColors } from '../../hooks/product-colors/useSellerColors';
import { useStandardColors } from '../../hooks/product-colors/useStandardColors';
import ColorSwatch from './ColorSwatch';
import ColorPicker from './ColorPicker';

export interface ColorManagerProps {
  sellerId: string;
  onColorsUpdate?: (colors: any[]) => void;
  showStandardColors?: boolean;
  showCustomColors?: boolean;
  allowEditing?: boolean;
  allowDeleting?: boolean;
  maxSelections?: number;
  mode?: 'view' | 'select' | 'manage';
}

export default function ColorManager({
  sellerId,
  onColorsUpdate,
  showStandardColors = true,
  showCustomColors = true,
  allowEditing = true,
  allowDeleting = true,
  maxSelections = 1,
  mode = 'manage'
}: ColorManagerProps) {
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'standard' | 'custom' | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Hooks para cores
  const { 
    standardColors, 
    isLoading: isLoadingStandard, 
    error: errorStandard,
    refreshColors: refreshStandardColors 
  } = useStandardColors();

  const { 
    sellerColors, 
    isLoading: isLoadingCustom, 
    error: errorCustom,
    addCustomColor,
    removeCustomColor,
    updateCustomColor,
    toggleColorStatus,
    refreshColors: refreshCustomColors,
    getColorStats
  } = useSellerColors(sellerId);

  // Estatísticas das cores
  const stats = getColorStats();

  // Combinar cores padrão e customizadas (memoizado)
  const allColors = useMemo(() => [
    ...(showStandardColors ? standardColors.map(color => ({
      id: `standard-${color.id}`,
      name: color.name,
      displayName: color.name.charAt(0).toUpperCase() + color.name.slice(1),
      hexCode: color.hex_code,
      category: 'standard' as const,
      isCustom: false,
      isAvailable: color.is_active,
      sortOrder: 0
    })) : []),
    ...(showCustomColors ? sellerColors.map(color => ({
      id: `custom-${color.id}`,
      name: color.name,
      displayName: color.name,
      hexCode: color.hex_code,
      category: 'custom' as const,
      isCustom: true,
      isAvailable: color.is_active,
      sellerId: color.seller_id,
      sortOrder: 1000
    })) : [])
  ], [showStandardColors, showCustomColors, standardColors, sellerColors]);

  // Filtrar cores por tab ativa (memoizado)
  const getFilteredColors = useMemo(() => {
    let filtered = allColors;

    // Filtrar por tab
    if (activeTab === 'standard') {
      filtered = filtered.filter(c => c.category === 'standard');
    } else if (activeTab === 'custom') {
      filtered = filtered.filter(c => c.category === 'custom');
    }

    // Filtrar por busca
    if (searchQuery.trim()) {
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.hexCode.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [allColors, activeTab, searchQuery]);

  // Selecionar cor (memoizado)
  const handleColorSelect = useCallback((color: any) => {
    if (mode === 'view') return;

    if (maxSelections === 1) {
      setSelectedColors([color.hexCode]);
    } else {
      setSelectedColors(prev => {
        if (prev.includes(color.hexCode)) {
          return prev.filter(c => c !== color.hexCode);
        } else if (prev.length < maxSelections) {
          return [...prev, color.hexCode];
        }
        return prev;
      });
    }

    if (onColorsUpdate) {
      onColorsUpdate([color]);
    }
  }, [mode, maxSelections, onColorsUpdate]);

  // Adicionar cor customizada
  const handleAddCustomColor = async (colorData: { name: string; hexCode: string }) => {
    try {
      await addCustomColor({
        name: colorData.name,
        hex_code: colorData.hexCode
      });
      
      Alert.alert('Sucesso', 'Cor customizada adicionada com sucesso!');
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Erro ao adicionar cor');
    }
  };

  // Editar cor customizada
  const handleEditColor = (color: any) => {
    if (color.category !== 'custom') return;

    Alert.prompt(
      'Editar Cor',
      'Digite o novo nome da cor:',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Salvar', 
          onPress: async (newName) => {
            if (!newName?.trim()) return;
            
            try {
              await updateCustomColor(color.id.replace('custom-', ''), {
                name: newName.trim()
              });
              Alert.alert('Sucesso', 'Cor atualizada com sucesso!');
            } catch (error) {
              Alert.alert('Erro', error instanceof Error ? error.message : 'Erro ao atualizar cor');
            }
          }
        }
      ],
      'plain-text',
      color.name
    );
  };

  // Deletar cor customizada
  const handleDeleteColor = (color: any) => {
    if (color.category !== 'custom') return;

    Alert.alert(
      'Deletar Cor',
      `Tem certeza que deseja deletar a cor "${color.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Deletar', 
          style: 'destructive',
          onPress: async () => {
            try {
              await removeCustomColor(color.id.replace('custom-', ''));
              Alert.alert('Sucesso', 'Cor deletada com sucesso!');
            } catch (error) {
              Alert.alert('Erro', error instanceof Error ? error.message : 'Erro ao deletar cor');
            }
          }
        }
      ]
    );
  };

  // Alternar status da cor
  const handleToggleStatus = async (color: any) => {
    if (color.category !== 'custom') return;

    try {
      await toggleColorStatus(color.id.replace('custom-', ''));
    } catch (error) {
      Alert.alert('Erro', error instanceof Error ? error.message : 'Erro ao alterar status da cor');
    }
  };

  // Refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refreshStandardColors(),
        refreshCustomColors()
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  // Loading state
  if (isLoadingStandard || isLoadingCustom) {
    return (
      <View className="flex-1 items-center justify-center p-8">
        <Ionicons name="refresh" size={32} color="#FFA368" />
        <Text className="text-text-secondary mt-2">Carregando cores...</Text>
      </View>
    );
  }

  // Error state
  if (errorStandard || errorCustom) {
    return (
      <View className="flex-1 items-center justify-center p-8">
        <Ionicons name="alert-circle" size={32} color="#EF4444" />
        <Text className="text-error-500 mt-2 text-center">
          {errorStandard || errorCustom}
        </Text>
        <TouchableOpacity
          onPress={handleRefresh}
          className="bg-cta rounded-lg px-4 py-2 mt-4"
        >
          <Text className="text-white font-medium">Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {/* Header com estatísticas */}
      <View className="bg-cardBg-primary border-b border-neutral-200 p-4">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-xl font-bold text-text-primary">
            Gerenciar Cores
          </Text>
          <TouchableOpacity onPress={handleRefresh}>
            <Ionicons name="refresh" size={24} color="#FFA368" />
          </TouchableOpacity>
        </View>

        {/* Estatísticas */}
        <View className="flex-row space-x-4">
          <View className="flex-1 bg-info-100 rounded-lg p-3">
            <Text className="text-info-700 text-sm font-medium">Padrão</Text>
            <Text className="text-info-900 text-lg font-bold">
              {standardColors.length}
            </Text>
          </View>
          <View className="flex-1 bg-brand-100 rounded-lg p-3">
            <Text className="text-brand-700 text-sm font-medium">Customizadas</Text>
            <Text className="text-brand-900 text-lg font-bold">
              {stats.total}
            </Text>
          </View>
          <View className="flex-1 bg-success-100 rounded-lg p-3">
            <Text className="text-success-700 text-sm font-medium">Ativas</Text>
            <Text className="text-success-900 text-lg font-bold">
              {stats.active}
            </Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View className="flex-row bg-cardBg-primary border-b border-neutral-200">
        <TouchableOpacity
          onPress={() => setActiveTab('all')}
          className={`flex-1 py-3 items-center ${
            activeTab === 'all' ? 'border-b-2 border-cta' : ''
          }`}
        >
          <Text className={`font-medium ${
            activeTab === 'all' ? 'text-cta' : 'text-text-secondary'
          }`}>
            Todas ({allColors.length})
          </Text>
        </TouchableOpacity>
        
        {showStandardColors && (
          <TouchableOpacity
            onPress={() => setActiveTab('standard')}
            className={`flex-1 py-3 items-center ${
              activeTab === 'standard' ? 'border-b-2 border-cta' : ''
            }`}
          >
            <Text className={`font-medium ${
              activeTab === 'standard' ? 'text-cta' : 'text-text-secondary'
            }`}>
              Padrão ({standardColors.length})
            </Text>
          </TouchableOpacity>
        )}
        
        {showCustomColors && (
          <TouchableOpacity
            onPress={() => setActiveTab('custom')}
            className={`flex-1 py-3 items-center ${
              activeTab === 'custom' ? 'border-b-2 border-cta' : ''
            }`}
          >
            <Text className={`font-medium ${
              activeTab === 'custom' ? 'text-cta' : 'text-text-secondary'
            }`}>
              Minhas ({stats.total})
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Lista de cores */}
        <FlatList
          data={getFilteredColors}
        keyExtractor={(item) => item.id}
        numColumns={3}
        contentContainerStyle={{ padding: 16 }}
        columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        renderItem={({ item }) => (
          <View className="items-center">
            <ColorSwatch
              color={item}
              isSelected={selectedColors.includes(item.hexCode)}
              onSelect={handleColorSelect}
              showLabel={true}
              showHexCode={false}
              showCategory={true}
              size="large"
              variant="circle"
              showActions={mode === 'manage' && item.category === 'custom'}
              onEdit={allowEditing ? handleEditColor : undefined}
              onDelete={allowDeleting ? handleDeleteColor : undefined}
              onToggleStatus={handleToggleStatus}
            />
          </View>
        )}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-12">
            <Ionicons name="color-palette-outline" size={48} color="#A3A3A3" />
            <Text className="text-text-secondary text-center mt-4">
              {searchQuery ? 'Nenhuma cor encontrada' : 'Nenhuma cor disponível'}
            </Text>
          </View>
        }
      />

      {/* Botão para adicionar cor customizada */}
      {mode === 'manage' && showCustomColors && (
        <View className="p-4 border-t border-neutral-200">
          <TouchableOpacity
            onPress={() => {
              // Aqui você pode abrir um modal ou navegar para uma tela de adição
              Alert.alert('Adicionar Cor', 'Funcionalidade será implementada');
            }}
            className="bg-cta rounded-xl p-4 items-center"
          >
            <Ionicons name="add-circle-outline" size={24} color="white" />
            <Text className="text-white font-medium mt-1">
              Adicionar Cor Customizada
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
