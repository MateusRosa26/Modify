import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSizeTables, useSizeTable, SizeMeasurement } from '@/hooks/use-size-tables';

interface TableSize {
  id: string;
  size: string;
  bust_min: string;
  bust_max: string;
  waist_min: string;
  waist_max: string;
  hips_min: string;
  hips_max: string;
  length_min: string;
  length_max: string;
  description: string;
}

export default function EditSizeTableScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { updateTable, isUpdating } = useSizeTables();
  const { data: sizeTable, isLoading } = useSizeTable(id);
  
  const [tableName, setTableName] = useState('');
  const [sizes, setSizes] = useState<TableSize[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Inicializar dados quando a tabela carregar
  useEffect(() => {
    if (sizeTable && !isInitialized) {
      setTableName(sizeTable.name);
      
      // Converter os dados da tabela para o formato do formulário
      const formattedSizes: TableSize[] = sizeTable.sizes.map((size, index) => ({
        id: `${index}`,
        size: size.size,
        bust_min: size.bust_min?.toString() || '',
        bust_max: size.bust_max?.toString() || '',
        waist_min: size.waist_min?.toString() || '',
        waist_max: size.waist_max?.toString() || '',
        hips_min: size.hips_min?.toString() || '',
        hips_max: size.hips_max?.toString() || '',
        length_min: size.length_min?.toString() || '',
        length_max: size.length_max?.toString() || '',
        description: size.description,
      }));
      
      setSizes(formattedSizes);
      setIsInitialized(true);
    }
  }, [sizeTable, isInitialized]);

  const addSize = () => {
    const newSize: TableSize = {
      id: Date.now().toString(),
      size: '',
      bust_min: '',
      bust_max: '',
      waist_min: '',
      waist_max: '',
      hips_min: '',
      hips_max: '',
      length_min: '',
      length_max: '',
      description: '',
    };
    setSizes([...sizes, newSize]);
  };

  const removeSize = (sizeId: string) => {
    setSizes(sizes.filter(size => size.id !== sizeId));
  };

  const updateSize = (sizeId: string, field: keyof TableSize, value: string) => {
    setSizes(sizes.map(size => 
      size.id === sizeId 
        ? { ...size, [field]: value }
        : size
    ));
  };

  const validateForm = (): boolean => {
    if (!tableName.trim()) {
      Alert.alert('Erro', 'Nome da tabela é obrigatório');
      return false;
    }

    if (sizes.length === 0) {
      Alert.alert('Erro', 'Adicione pelo menos um tamanho');
      return false;
    }

    for (const size of sizes) {
      if (!size.size.trim()) {
        Alert.alert('Erro', 'Todos os tamanhos devem ter um nome');
        return false;
      }

    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm() || !id) return;

    try {
      // Converter os dados para o formato esperado
      const formattedSizes: SizeMeasurement[] = sizes.map(size => ({
        size: size.size,
        bust_min: parseFloat(size.bust_min) || undefined,
        bust_max: parseFloat(size.bust_max) || undefined,
        waist_min: parseFloat(size.waist_min) || undefined,
        waist_max: parseFloat(size.waist_max) || undefined,
        hips_min: parseFloat(size.hips_min) || undefined,
        hips_max: parseFloat(size.hips_max) || undefined,
        length_min: parseFloat(size.length_min) || undefined,
        length_max: parseFloat(size.length_max) || undefined,
        description: size.description.trim() || '',
      }));

      await updateTable({
        id,
        data: {
          name: tableName.trim(),
          sizes: formattedSizes,
        }
      });

      Alert.alert('Sucesso', 'Tabela atualizada com sucesso!', [
        { text: 'OK', onPress: () => router.push('/seller-dashboard/size-tables') }
      ]);
    } catch (error) {
      console.error('Erro ao atualizar tabela:', error);
      Alert.alert('Erro', 'Não foi possível atualizar a tabela. Tente novamente.');
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 justify-center items-center">
          <Text className="text-neutral-500">
            <ActivityIndicator size="large" color="currentColor" />
          </Text>
          <Text className="text-text-secondary mt-4">Carregando tabela...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!sizeTable) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 justify-center items-center">
          <Text className="text-error-500">
            <Ionicons name="alert-circle" size={64} color="currentColor" />
          </Text>
          <Text className="text-text-primary text-lg font-semibold mt-4">Tabela não encontrada</Text>
          <TouchableOpacity
            onPress={() => router.push('/seller-dashboard/size-tables')}
            className="bg-cta px-6 py-3 rounded-lg mt-6"
          >
            <Text className="text-white font-semibold">Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (sizeTable.type === 'standard') {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-1 justify-center items-center">
          <Text className="text-warning-500">
            <Ionicons name="lock-closed" size={64} color="currentColor" />
          </Text>
          <Text className="text-text-primary text-lg font-semibold mt-4">Tabela não editável</Text>
          <Text className="text-text-secondary text-center mt-2 mx-8">
            Tabelas padrão não podem ser editadas. Crie uma tabela personalizada para ter controle total.
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/seller-dashboard/size-tables')}
            className="bg-cta px-6 py-3 rounded-lg mt-6"
          >
            <Text className="text-white font-semibold">Voltar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-cardBg-primary px-6 py-4 border-b border-neutral-200">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity 
              onPress={() => router.push('/seller-dashboard/size-tables')}
              className="mr-4"
            >
              <Text className="text-icon-neutral">
                <Ionicons name="arrow-back" size={24} color="currentColor" />
              </Text>
            </TouchableOpacity>
            <View>
              <Text className="text-xl font-bold text-text-primary">Editar Tabela</Text>
              <Text className="text-sm text-text-secondary">{sizeTable.name}</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleSave}
            disabled={isUpdating}
            className={`px-4 py-2 rounded-lg ${
              isUpdating 
                ? 'bg-neutral-300' 
                : 'bg-cta'
            }`}
          >
            {isUpdating ? (
              <Text className="text-neutral-500">
                <ActivityIndicator size="small" color="currentColor" />
              </Text>
            ) : (
              <Text className="text-white font-semibold">Salvar</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Nome da Tabela */}
        <View className="bg-cardBg-primary mx-6 mt-6 p-4 rounded-lg">
          <Text className="text-base font-semibold text-text-primary mb-3">
            Nome da Tabela
          </Text>
          <TextInput
            value={tableName}
            onChangeText={setTableName}
            placeholder="Ex: Vestidos Verão 2024"
            className="border border-neutral-300 rounded-lg px-4 py-3 text-base"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        {/* Lista de Tamanhos */}
        <View className="bg-cardBg-primary mx-6 mt-4 p-4 rounded-lg">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-base font-semibold text-text-primary">
              Tamanhos ({sizes.length})
            </Text>
            <TouchableOpacity
              onPress={addSize}
              className="bg-cta px-3 py-2 rounded-lg flex-row items-center"
            >
              <Text className="text-white">
                <Ionicons name="add" size={16} color="currentColor" />
              </Text>
              <Text className="text-white font-medium ml-1">Adicionar</Text>
            </TouchableOpacity>
          </View>

          {sizes.map((size, index) => (
            <View key={size.id} className="border border-neutral-200 rounded-lg p-4 mb-4">
              {/* Header do tamanho */}
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-lg font-semibold text-text-primary">
                  Tamanho {index + 1}
                </Text>
                <TouchableOpacity
                  onPress={() => removeSize(size.id)}
                  className="bg-error-100 p-2 rounded-lg"
                >
                  <Text className="text-error-500">
                    <Ionicons name="trash" size={16} color="currentColor" />
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Nome do tamanho */}
              <View className="mb-4">
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Nome *
                </Text>
                <TextInput
                  value={size.size}
                  onChangeText={(value) => updateSize(size.id, 'size', value)}
                  placeholder="Ex: PP, P, M, G, GG"
                  className="border border-neutral-300 rounded-lg px-3 py-3 text-base"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              {/* Medidas */}
              <Text className="text-sm font-medium text-text-secondary mb-3">
                Medidas (cm) - Mínimo e Máximo
              </Text>

              {/* Busto */}
              <View className="flex-row mb-3">
                <View className="flex-1 mr-2">
                  <Text className="text-xs text-text-secondary mb-1">Busto Min</Text>
                  <TextInput
                    value={size.bust_min}
                    onChangeText={(value) => updateSize(size.id, 'bust_min', value)}
                    placeholder="82"
                    keyboardType="numeric"
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-xs text-text-secondary mb-1">Busto Max</Text>
                  <TextInput
                    value={size.bust_max}
                    onChangeText={(value) => updateSize(size.id, 'bust_max', value)}
                    placeholder="86"
                    keyboardType="numeric"
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Cintura */}
              <View className="flex-row mb-3">
                <View className="flex-1 mr-2">
                  <Text className="text-xs text-text-secondary mb-1">Cintura Min</Text>
                  <TextInput
                    value={size.waist_min}
                    onChangeText={(value) => updateSize(size.id, 'waist_min', value)}
                    placeholder="64"
                    keyboardType="numeric"
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-xs text-text-secondary mb-1">Cintura Max</Text>
                  <TextInput
                    value={size.waist_max}
                    onChangeText={(value) => updateSize(size.id, 'waist_max', value)}
                    placeholder="68"
                    keyboardType="numeric"
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Quadril */}
              <View className="flex-row mb-3">
                <View className="flex-1 mr-2">
                  <Text className="text-xs text-text-secondary mb-1">Quadril Min</Text>
                  <TextInput
                    value={size.hips_min}
                    onChangeText={(value) => updateSize(size.id, 'hips_min', value)}
                    placeholder="88"
                    keyboardType="numeric"
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-xs text-text-secondary mb-1">Quadril Max</Text>
                  <TextInput
                    value={size.hips_max}
                    onChangeText={(value) => updateSize(size.id, 'hips_max', value)}
                    placeholder="92"
                    keyboardType="numeric"
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Comprimento */}
              <View className="flex-row mb-4">
                <View className="flex-1 mr-2">
                  <Text className="text-xs text-text-secondary mb-1">Comprimento Min</Text>
                  <TextInput
                    value={size.length_min}
                    onChangeText={(value) => updateSize(size.id, 'length_min', value)}
                    placeholder="62"
                    keyboardType="numeric"
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View className="flex-1 ml-2">
                  <Text className="text-xs text-text-secondary mb-1">Comprimento Max</Text>
                  <TextInput
                    value={size.length_max}
                    onChangeText={(value) => updateSize(size.id, 'length_max', value)}
                    placeholder="67"
                    keyboardType="numeric"
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              {/* Descrição */}
              <View>
                <Text className="text-sm font-medium text-text-secondary mb-2">
                  Descrição
                </Text>
                <TextInput
                  value={size.description}
                  onChangeText={(value) => updateSize(size.id, 'description', value)}
                  placeholder="Ex: Pequeno - ideal para pessoas baixas (opcional)"
                  multiline
                  numberOfLines={2}
                  className="border border-neutral-300 rounded-lg px-3 py-3 text-base"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>
          ))}

          {sizes.length === 0 && (
            <View className="bg-neutral-50 p-8 rounded-lg items-center">
              <Text className="text-icon-neutral">
                <Ionicons name="shirt-outline" size={48} color="currentColor" />
              </Text>
              <Text className="text-text-secondary text-center mt-3">
                Nenhum tamanho adicionado ainda
              </Text>
              <Text className="text-text-muted text-sm text-center mt-1">
                Clique em "Adicionar" para criar o primeiro tamanho
              </Text>
            </View>
          )}
        </View>

        {/* Espaçamento inferior */}
        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
