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
import { SafeLayout } from '../../../components/SafeLayout';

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
      <View className="flex-1 bg-background justify-center items-center p-6">
        <Text className="text-error-500">
          <Ionicons name="alert-circle" size={48} color="currentColor" />
        </Text>
        <Text className="text-lg font-semibold text-text-primary mt-4 text-center">
          Erro ao carregar tabelas
        </Text>
        <Text className="text-sm text-text-secondary mt-2 text-center">
          Não foi possível carregar suas tabelas de tamanhos
        </Text>
        <TouchableOpacity
          onPress={handleRefresh}
          className="bg-cta px-6 py-3 rounded-lg mt-4"
        >
          <Text className="text-white font-medium">Tentar Novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-cardBg-primary border-b border-neutral-200 px-6 py-2">
        <View className="flex-row items-center justify-between">
                     <TouchableOpacity
             onPress={() => router.push('/seller-dashboard/')}
             className="flex-row items-center"
           >
             <Text className="text-icon-neutral">
               <Ionicons name="arrow-back" size={24} color="currentColor" />
             </Text>
             <Text className="ml-2 text-text-secondary font-medium">Dashboard</Text>
           </TouchableOpacity>
          
          <Text className="text-xl font-bold text-text-primary">
            Tabelas de Tamanhos
          </Text>
          
          <TouchableOpacity
            onPress={() => router.push('/seller-dashboard/size-tables/add')}
            className="bg-cta px-4 py-2 rounded-lg"
          >
            <Text className="text-white">
              <Ionicons name="add" size={20} color="currentColor" />
            </Text>
          </TouchableOpacity>
        </View>

        <Text className="text-sm text-text-secondary mt-2">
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
        <View className="bg-cardBg-primary mx-6 mt-6 p-4 rounded-lg border border-neutral-200">
          <Text className="text-lg font-semibold text-text-primary mb-3">
            📊 Resumo
          </Text>
          <View className="flex-row justify-between">
            <View className="items-center">
              <Text className="text-2xl font-bold text-info-600">
                {sizeTables.length}
              </Text>
              <Text className="text-sm text-text-secondary">Total de Tabelas</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-success-600">
                {sizeTables.filter(t => t.type === 'standard').length}
              </Text>
              <Text className="text-sm text-text-secondary">Padrão</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-info-600">
                {sizeTables.filter(t => t.type === 'custom').length}
              </Text>
              <Text className="text-sm text-text-secondary">Personalizadas</Text>
            </View>
          </View>
        </View>

        {/* Tabela Padrão Atual */}
        {defaultSizeTable && (
          <View className="bg-cardBg-primary mx-6 mt-4 p-4 rounded-lg border border-success-200">
            <View className="flex-row items-center mb-3">
              <Text className="text-success-500">
                <Ionicons name="star" size={20} color="currentColor" />
              </Text>
              <Text className="text-lg font-semibold text-text-primary ml-2">
                Tabela Padrão Atual
              </Text>
            </View>
            <View className="bg-success-50 p-3 rounded-lg">
              <Text className="text-base font-medium text-success-900">
                {getFitTypeIcon(defaultSizeTable.fit_type)} {defaultSizeTable.name}
              </Text>
              <Text className="text-sm text-success-700 mt-1">
                {getFitTypeDescription(defaultSizeTable.fit_type)}
              </Text>
              <Text className="text-xs text-success-600 mt-2">
                ✨ Usada automaticamente em novos produtos
              </Text>
            </View>
          </View>
        )}

        {/* Lista de Tabelas */}
        <View className="mx-6 mt-6">
          <Text className="text-lg font-semibold text-text-primary mb-4">
            📋 Suas Tabelas
          </Text>

          {isLoading ? (
            <View className="bg-cardBg-primary p-8 rounded-lg border border-neutral-200 items-center">
              <Text className="text-text-secondary">Carregando tabelas...</Text>
            </View>
          ) : sizeTables.length === 0 ? (
            <View className="bg-cardBg-primary p-8 rounded-lg border border-neutral-200 items-center">
              <Text className="text-icon-neutral">
                <Ionicons name="documents-outline" size={48} color="currentColor" />
              </Text>
              <Text className="text-lg font-semibold text-text-primary mt-4">
                Nenhuma tabela encontrada
              </Text>
              <Text className="text-sm text-text-secondary mt-2 text-center">
                Crie sua primeira tabela de tamanhos para começar
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/seller-dashboard/size-tables/add')}
                className="bg-cta px-6 py-3 rounded-lg mt-4"
              >
                <Text className="text-white font-medium">Criar Primeira Tabela</Text>
              </TouchableOpacity>
            </View>
          ) : (
            sizeTables.map((table) => (
              <View
                key={table.id}
                className={`bg-cardBg-primary p-4 rounded-lg border mb-3 ${
                  table.is_default ? 'border-success-300' : 'border-neutral-200'
                }`}
              >
                {/* Header da Tabela */}
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-1">
                    <View className="flex-row items-center">
                      <Text className="text-lg font-semibold text-text-primary">
                        {getFitTypeIcon(table.fit_type)} {table.name}
                      </Text>
                      {table.is_default && (
                        <View className="bg-success-100 px-2 py-1 rounded-full ml-2">
                          <Text className="text-xs font-medium text-success-800">
                            PADRÃO
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text className="text-sm text-text-secondary mt-1">
                      {getFitTypeDescription(table.fit_type)}
                    </Text>
                    {table.description && (
                      <Text className="text-xs text-text-muted mt-1">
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
                      className="bg-info-50 p-2 rounded-lg"
                    >
                      <Text className="text-info-600">
                        <Ionicons name="eye" size={18} color="currentColor" />
                      </Text>
                    </TouchableOpacity>
                    
                    {table.type === 'custom' && (
                      <TouchableOpacity
                        onPress={() =>
                          router.push(`/seller-dashboard/size-tables/${table.id}/edit`)
                        }
                        className="bg-warning-50 p-2 rounded-lg"
                      >
                        <Text className="text-warning-600">
                          <Ionicons name="pencil" size={18} color="currentColor" />
                        </Text>
                      </TouchableOpacity>
                    )}

                    {!table.is_default && (
                      <TouchableOpacity
                        onPress={() => handleSetDefault(table.id, table.name)}
                        className="bg-success-50 p-2 rounded-lg"
                      >
                        <Text className="text-success-600">
                          <Ionicons name="star-outline" size={18} color="currentColor" />
                        </Text>
                      </TouchableOpacity>
                    )}

                    {table.type === 'custom' && (
                      <TouchableOpacity
                        onPress={() => handleDeleteTable(table.id, table.name)}
                        className="bg-error-50 p-2 rounded-lg"
                      >
                        <Text className="text-error-600">
                          <Ionicons name="trash" size={18} color="currentColor" />
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {/* Info da Tabela */}
                <View className="flex-row justify-between items-center pt-3 border-t border-neutral-100">
                  <View className="flex-row items-center">
                    <Text className="text-icon-neutral">
                      <Ionicons name="resize" size={16} color="currentColor" />
                    </Text>
                    <Text className="text-sm text-text-secondary ml-1">
                      {table.sizes.length} tamanhos
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <Text className="text-icon-neutral">
                      <Ionicons
                        name={table.type === 'standard' ? 'shield-checkmark' : 'create'}
                        size={16}
                        color="currentColor"
                      />
                    </Text>
                    <Text className="text-sm text-text-secondary ml-1 capitalize">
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
            className="bg-cta p-4 rounded-lg"
          >
            <View className="flex-row items-center justify-center">
              <Text className="text-white">
                <Ionicons name="add-circle" size={24} color="currentColor" />
              </Text>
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
    </SafeLayout>
  );
}
