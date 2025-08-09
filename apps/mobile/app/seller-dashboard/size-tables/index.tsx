import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSizeTables } from '../../../hooks/use-size-tables';

export default function SizeTablesScreen() {
  const {
    sizeTables,
    defaultSizeTable,
    isLoading,
    error,
    deleteTable,
    setDefaultTable,
    refetch,
  } = useSizeTables();

  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleDeleteTable = async (tableId: string, tableName: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir a tabela "${tableName}"?\n\nEsta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTable(tableId);
              Alert.alert('Sucesso', 'Tabela excluída com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir a tabela');
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = async (tableId: string, tableName: string) => {
    Alert.alert(
      'Definir como Padrão',
      `Deseja definir "${tableName}" como sua tabela padrão?\n\nEla será usada automaticamente em novos produtos.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            try {
              await setDefaultTable(tableId);
              Alert.alert('Sucesso', 'Tabela padrão definida com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível definir tabela padrão');
            }
          },
        },
      ]
    );
  };

  const getFitTypeIcon = (fitType: string) => {
    switch (fitType) {
      case 'regular': return '👔';
      case 'slim': return '🎯';
      case 'oversized': return '🧥';
      default: return '📏';
    }
  };

  const getFitTypeDescription = (fitType: string) => {
    switch (fitType) {
      case 'regular': return 'Corte regular - mais comum';
      case 'slim': return 'Corte slim - mais ajustado';
      case 'oversized': return 'Corte oversized - mais amplo';
      default: return 'Corte personalizado';
    }
  };

  if (error) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center p-6">
        <Ionicons name="alert-circle" size={48} color="#EF4444" />
        <Text className="text-lg font-semibold text-gray-900 mt-4 text-center">
          Erro ao carregar tabelas
        </Text>
        <Text className="text-sm text-gray-600 mt-2 text-center">
          Não foi possível carregar suas tabelas de tamanhos
        </Text>
        <TouchableOpacity
          onPress={handleRefresh}
          className="bg-blue-600 px-6 py-3 rounded-lg mt-4"
        >
          <Text className="text-white font-medium">Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white border-b border-gray-200 px-6 py-4">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity
            onPress={() => router.push('/seller-dashboard/')}
            className="flex-row items-center"
          >
            <Ionicons name="arrow-back" size={24} color="#374151" />
            <Text className="ml-2 text-gray-700 font-medium">Dashboard</Text>
          </TouchableOpacity>
          
          <Text className="text-xl font-bold text-gray-900">
            Tabelas de Tamanhos
          </Text>
          
          <TouchableOpacity
            onPress={() => router.push('/seller-dashboard/size-tables/add')}
            className="bg-green-600 px-4 py-2 rounded-lg"
          >
            <Ionicons name="add" size={20} color="white" />
          </TouchableOpacity>
        </View>

        <Text className="text-sm text-gray-600 mt-2">
          Gerencie suas tabelas de medidas para produtos
        </Text>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Estatísticas */}
        <View className="bg-white mx-6 mt-6 p-4 rounded-lg border border-gray-200">
          <Text className="text-lg font-semibold text-gray-900 mb-3">
            📊 Resumo
          </Text>
          <View className="flex-row justify-between">
            <View className="items-center">
              <Text className="text-2xl font-bold text-blue-600">
                {sizeTables.length}
              </Text>
              <Text className="text-sm text-gray-600">Total de Tabelas</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-green-600">
                {sizeTables.filter(t => t.type === 'standard').length}
              </Text>
              <Text className="text-sm text-gray-600">Padrão</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-purple-600">
                {sizeTables.filter(t => t.type === 'custom').length}
              </Text>
              <Text className="text-sm text-gray-600">Personalizadas</Text>
            </View>
          </View>
        </View>

        {/* Tabela Padrão Atual */}
        {defaultSizeTable && (
          <View className="bg-white mx-6 mt-4 p-4 rounded-lg border border-green-200">
            <View className="flex-row items-center mb-3">
              <Ionicons name="star" size={20} color="#10B981" />
              <Text className="text-lg font-semibold text-gray-900 ml-2">
                Tabela Padrão Atual
              </Text>
            </View>
            <View className="bg-green-50 p-3 rounded-lg">
              <Text className="text-base font-medium text-green-900">
                {getFitTypeIcon(defaultSizeTable.fit_type)} {defaultSizeTable.name}
              </Text>
              <Text className="text-sm text-green-700 mt-1">
                {getFitTypeDescription(defaultSizeTable.fit_type)}
              </Text>
              <Text className="text-xs text-green-600 mt-2">
                ✨ Usada automaticamente em novos produtos
              </Text>
            </View>
          </View>
        )}

        {/* Lista de Tabelas */}
        <View className="mx-6 mt-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            📋 Suas Tabelas
          </Text>

          {isLoading ? (
            <View className="bg-white p-8 rounded-lg border border-gray-200 items-center">
              <Text className="text-gray-600">Carregando tabelas...</Text>
            </View>
          ) : sizeTables.length === 0 ? (
            <View className="bg-white p-8 rounded-lg border border-gray-200 items-center">
              <Ionicons name="documents-outline" size={48} color="#9CA3AF" />
              <Text className="text-lg font-semibold text-gray-900 mt-4">
                Nenhuma tabela encontrada
              </Text>
              <Text className="text-sm text-gray-600 mt-2 text-center">
                Crie sua primeira tabela de tamanhos para começar
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/seller-dashboard/size-tables/add')}
                className="bg-blue-600 px-6 py-3 rounded-lg mt-4"
              >
                <Text className="text-white font-medium">Criar Primeira Tabela</Text>
              </TouchableOpacity>
            </View>
          ) : (
            sizeTables.map((table) => (
              <View
                key={table.id}
                className={`bg-white p-4 rounded-lg border mb-3 ${
                  table.is_default ? 'border-green-300' : 'border-gray-200'
                }`}
              >
                {/* Header da Tabela */}
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-1">
                    <View className="flex-row items-center">
                      <Text className="text-lg font-semibold text-gray-900">
                        {getFitTypeIcon(table.fit_type)} {table.name}
                      </Text>
                      {table.is_default && (
                        <View className="bg-green-100 px-2 py-1 rounded-full ml-2">
                          <Text className="text-xs font-medium text-green-800">
                            PADRÃO
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text className="text-sm text-gray-600 mt-1">
                      {getFitTypeDescription(table.fit_type)}
                    </Text>
                    {table.description && (
                      <Text className="text-xs text-gray-500 mt-1">
                        {table.description}
                      </Text>
                    )}
                  </View>

                  {/* Actions */}
                  <View className="flex-row space-x-2">
                    <TouchableOpacity
                      onPress={() =>
                        router.push(`/seller-dashboard/size-tables/${table.id}`)
                      }
                      className="bg-blue-50 p-2 rounded-lg"
                    >
                      <Ionicons name="eye" size={18} color="#3B82F6" />
                    </TouchableOpacity>
                    
                    {table.type === 'custom' && (
                      <TouchableOpacity
                        onPress={() =>
                          router.push(`/seller-dashboard/size-tables/${table.id}/edit`)
                        }
                        className="bg-yellow-50 p-2 rounded-lg"
                      >
                        <Ionicons name="pencil" size={18} color="#F59E0B" />
                      </TouchableOpacity>
                    )}

                    {!table.is_default && (
                      <TouchableOpacity
                        onPress={() => handleSetDefault(table.id, table.name)}
                        className="bg-green-50 p-2 rounded-lg"
                      >
                        <Ionicons name="star-outline" size={18} color="#10B981" />
                      </TouchableOpacity>
                    )}

                    {table.type === 'custom' && (
                      <TouchableOpacity
                        onPress={() => handleDeleteTable(table.id, table.name)}
                        className="bg-red-50 p-2 rounded-lg"
                      >
                        <Ionicons name="trash" size={18} color="#EF4444" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {/* Info da Tabela */}
                <View className="flex-row justify-between items-center pt-3 border-t border-gray-100">
                  <View className="flex-row items-center">
                    <Ionicons name="resize" size={16} color="#6B7280" />
                    <Text className="text-sm text-gray-600 ml-1">
                      {table.sizes.length} tamanhos
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Ionicons
                      name={table.type === 'standard' ? 'shield-checkmark' : 'create'}
                      size={16}
                      color="#6B7280"
                    />
                    <Text className="text-sm text-gray-600 ml-1 capitalize">
                      {table.type === 'standard' ? 'Padrão' : 'Personalizada'}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        {/* CTA Bottom */}
        <View className="mx-6 mt-6 mb-8">
          <TouchableOpacity
            onPress={() => router.push('/seller-dashboard/size-tables/add')}
            className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-lg"
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="add-circle" size={24} color="white" />
              <Text className="text-white font-semibold text-lg ml-2">
                Criar Nova Tabela
              </Text>
            </View>
            <Text className="text-white text-sm text-center mt-1 opacity-90">
              Personalize medidas para diferentes tipos de produto
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
