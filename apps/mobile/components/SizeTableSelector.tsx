import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSizeTables, SizeTable } from '../hooks/use-size-tables';

interface SizeTableSelectorProps {
  selectedTableId?: string;
  selectedSizes: string[];
  onTableSelect: (table: SizeTable) => void;
  onSizeToggle: (size: string) => void;
  error?: string;
}

export default function SizeTableSelector({
  selectedTableId,
  selectedSizes,
  onTableSelect,
  onSizeToggle,
  error
}: SizeTableSelectorProps) {
  const { sizeTables, isLoading } = useSizeTables();
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const selectedTable = sizeTables.find(table => table.id === selectedTableId);

  const getFitTypeIcon = (fitType: string) => {
    switch (fitType) {
      case 'regular': return '👔';
      case 'slim': return '🎯';
      case 'oversized': return '🧥';
      default: return '📏';
    }
  };

  const handleTableSelect = (table: SizeTable) => {
    onTableSelect(table);
  };

  if (isLoading) {
    return (
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-900 mb-4">
          📏 Tabela de Tamanhos
        </Text>
        <View className="bg-gray-100 rounded-lg p-4">
          <Text className="text-gray-500">Carregando tabelas...</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="mb-6">
      <Text className="text-lg font-semibold text-gray-900 mb-4">
        📏 Tabela de Tamanhos
      </Text>

      {/* Seleção da Tabela */}
      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Tabela de Medidas *
        </Text>
        <View className={`border rounded-lg ${error ? 'border-red-300' : 'border-gray-300'}`}>
          {/* Tabelas Padrão */}
          <View className="bg-gray-50 px-3 py-2 border-b border-gray-200">
            <Text className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
              📋 Tabelas Padrão
            </Text>
          </View>
          {sizeTables.filter(table => table.type === 'standard').map((table, index, array) => (
            <TouchableOpacity
              key={table.id}
              onPress={() => handleTableSelect(table)}
              className={`px-3 py-3 ${
                index < array.length - 1 ? 'border-b border-gray-100' : ''
              } ${selectedTableId === table.id ? 'bg-blue-50' : 'bg-white'}`}
            >
              <View className="flex-row items-center justify-between">
                <View className="flex-1">
                  <Text className={`font-medium ${
                    selectedTableId === table.id ? 'text-blue-900' : 'text-gray-900'
                  }`}>
                    {getFitTypeIcon(table.fit_type)} {table.name}
                  </Text>
                  <Text className="text-xs text-gray-600 mt-1">
                    {table.description}
                  </Text>
                </View>
                {selectedTableId === table.id && (
                  <Ionicons name="checkmark-circle" size={20} color="#3B82F6" />
                )}
              </View>
            </TouchableOpacity>
          ))}

          {/* Tabelas Personalizadas (se existir) */}
          {sizeTables.filter(table => table.type === 'custom').length > 0 && (
            <>
              <View className="bg-gray-50 px-3 py-2 border-t border-gray-200">
                <Text className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                  ✨ Suas Tabelas Personalizadas
                </Text>
              </View>
              {sizeTables.filter(table => table.type === 'custom').map((table, index, array) => (
                <TouchableOpacity
                  key={table.id}
                  onPress={() => handleTableSelect(table)}
                  className={`px-3 py-3 ${
                    index < array.length - 1 ? 'border-b border-gray-100' : ''
                  } ${selectedTableId === table.id ? 'bg-purple-50' : 'bg-white'}`}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-1">
                      <Text className={`font-medium ${
                        selectedTableId === table.id ? 'text-purple-900' : 'text-gray-900'
                      }`}>
                        📏 {table.name}
                      </Text>
                      <Text className="text-xs text-gray-600 mt-1">
                        {table.sizes.length} tamanhos personalizados
                      </Text>
                    </View>
                    {selectedTableId === table.id && (
                      <Ionicons name="checkmark-circle" size={20} color="#7C3AED" />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}

          {/* Footer com link */}
          <TouchableOpacity
            onPress={() => router.push('/seller-dashboard/size-tables/add/')}
            className="px-3 py-3 border-t border-gray-200 bg-gray-50"
          >
            <Text className="text-blue-600 text-sm font-medium text-center">
              + Criar nova tabela personalizada
            </Text>
          </TouchableOpacity>
        </View>

        {error && (
          <Text className="text-red-600 text-sm mt-2">{error}</Text>
        )}
      </View>

      {/* Tamanhos Disponíveis */}
      {selectedTable && (
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-medium text-gray-700">
              Tamanhos Disponíveis *
            </Text>
            <TouchableOpacity
              onPress={() => setShowSizeGuide(!showSizeGuide)}
              className="flex-row items-center"
            >
              <Text className="text-xs text-blue-600 mr-1">Ver Medidas</Text>
              <Ionicons 
                name={showSizeGuide ? "chevron-up" : "chevron-down"} 
                size={16} 
                color="#2563EB" 
              />
            </TouchableOpacity>
          </View>

          <View className="flex-row flex-wrap gap-2">
            {selectedTable.sizes.map((size) => (
              <TouchableOpacity
                key={size.size}
                onPress={() => onSizeToggle(size.size)}
                className={`px-4 py-2 rounded-lg border ${
                  selectedSizes.includes(size.size)
                    ? 'bg-blue-600 border-blue-600'
                    : 'bg-white border-gray-300'
                }`}
              >
                <Text className={`font-medium ${
                  selectedSizes.includes(size.size) ? 'text-white' : 'text-gray-700'
                }`}>
                  {size.size}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {selectedSizes.length === 0 && (
            <Text className="text-red-600 text-sm mt-2">
              Selecione pelo menos um tamanho
            </Text>
          )}
        </View>
      )}

      {/* Guia de Medidas */}
      {showSizeGuide && selectedTable && (
        <View className="bg-gray-50 rounded-lg p-4 mb-4">
          <Text className="font-medium text-gray-900 mb-3">
            📐 Guia de Medidas - {selectedTable.name}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              <View className="flex-row bg-gray-200 rounded-t-lg">
                <Text className="px-3 py-2 font-medium text-xs text-gray-700 w-12">Tam</Text>
                <Text className="px-3 py-2 font-medium text-xs text-gray-700 w-20">Busto</Text>
                <Text className="px-3 py-2 font-medium text-xs text-gray-700 w-20">Cintura</Text>
                <Text className="px-3 py-2 font-medium text-xs text-gray-700 w-20">Quadril</Text>
                <Text className="px-3 py-2 font-medium text-xs text-gray-700 w-24">Descrição</Text>
              </View>
              {selectedTable.sizes.map((size, index) => (
                <View 
                  key={size.size} 
                  className={`flex-row ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                >
                  <Text className="px-3 py-2 text-xs text-gray-900 w-12 font-medium">
                    {size.size}
                  </Text>
                  <Text className="px-3 py-2 text-xs text-gray-600 w-20">
                    {size.bust_min}-{size.bust_max}
                  </Text>
                  <Text className="px-3 py-2 text-xs text-gray-600 w-20">
                    {size.waist_min}-{size.waist_max}
                  </Text>
                  <Text className="px-3 py-2 text-xs text-gray-600 w-20">
                    {size.hips_min}-{size.hips_max}
                  </Text>
                  <Text className="px-3 py-2 text-xs text-gray-600 w-24">
                    {size.description}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
          <Text className="text-xs text-gray-500 mt-2 text-center">
            * Todas as medidas em centímetros
          </Text>
        </View>
      )}
    </View>
  );
}