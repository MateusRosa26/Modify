import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSizeTables, SizeMeasurement } from '../../../../hooks/use-size-tables';
import { SafeLayout } from '../../../../components/SafeLayout';

export default function AddSizeTableScreen() {
  const { createTable, isCreating } = useSizeTables();
  
  const [tableName, setTableName] = useState('');
  const [sizes, setSizes] = useState<SizeMeasurement[]>([]);
  const [showAddSize, setShowAddSize] = useState(false);
  
  const [newSize, setNewSize] = useState<SizeMeasurement>({
    size: '',
    bust_min: 0,
    bust_max: 0,
    waist_min: 0,
    waist_max: 0,
    hips_min: 0,
    hips_max: 0,
    length_min: 0,
    length_max: 0,
    description: '',
  });

  const addSize = () => {
    if (!newSize.size.trim()) {
      Alert.alert('Erro', 'Nome do tamanho é obrigatório');
      return;
    }

    if (newSize.bust_min >= newSize.bust_max || newSize.bust_min <= 0) {
      Alert.alert('Erro', 'Medidas do busto inválidas');
      return;
    }

    if (newSize.waist_min >= newSize.waist_max || newSize.waist_min <= 0) {
      Alert.alert('Erro', 'Medidas da cintura inválidas');
      return;
    }

    if (newSize.hips_min >= newSize.hips_max || newSize.hips_min <= 0) {
      Alert.alert('Erro', 'Medidas do quadril inválidas');
      return;
    }

    if (newSize.length_min && newSize.length_max && newSize.length_min >= newSize.length_max) {
      Alert.alert('Erro', 'Medidas do comprimento inválidas');
      return;
    }

    setSizes([...sizes, { ...newSize }]);
    setNewSize({
      size: '',
      bust_min: 0,
      bust_max: 0,
      waist_min: 0,
      waist_max: 0,
      hips_min: 0,
      hips_max: 0,
      length_min: 0,
      length_max: 0,
      description: '',
    });
    setShowAddSize(false);
  };

  const removeSize = (index: number) => {
    setSizes(sizes.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!tableName.trim()) {
      Alert.alert('Erro', 'Nome da tabela é obrigatório');
      return;
    }

    if (sizes.length === 0) {
      Alert.alert('Erro', 'Adicione pelo menos um tamanho');
      return;
    }

    try {
      await createTable({
        name: tableName.trim(),
        description: `Tabela personalizada - ${tableName.trim()}`,
        type: 'custom',
        fit_type: 'custom',
        is_default: false,
        sizes,
      });

      Alert.alert('Sucesso', 'Tabela criada com sucesso!', [
        { text: 'OK', onPress: () => router.push('/seller-dashboard/size-tables') }
      ]);
    } catch (error) {
      console.error('Erro ao criar tabela:', error);
      Alert.alert('Erro', 'Não foi possível criar a tabela. Tente novamente.');
    }
  };

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 pt-2 border-b border-neutral-200 bg-cardBg-primary">
                <TouchableOpacity
          onPress={() => router.push('/seller-dashboard/size-tables')}
          className="p-2"
        >
          <Text className="text-icon-neutral">
            <Ionicons name="arrow-back" size={24} color="currentColor" />
          </Text>
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text-primary">
          Nova Tabela Personalizada
        </Text>
        <View className="w-10" />
      </View>

      <ScrollView className="flex-1 p-4">
        {/* Nome da Tabela */}
        <View className="mb-6">
          <Text className="text-sm font-medium text-text-primary mb-2">
            Nome da Tabela *
          </Text>
          <TextInput
            className="border border-neutral-300 rounded-lg px-3 py-3 text-text-primary bg-cardBg-primary"
            placeholder="Ex: Vestidos Longos, Camisetas Básicas"
            value={tableName}
            onChangeText={setTableName}
          />
        </View>

        {/* Tamanhos Adicionados */}
        {sizes.length > 0 && (
          <View className="mb-6">
            <Text className="text-sm font-medium text-text-primary mb-3">
              Tamanhos Adicionados ({sizes.length})
            </Text>
            {sizes.map((size, index) => (
              <View key={index} className="bg-neutral-50 p-3 rounded-lg mb-2">
                <View className="flex-row items-center justify-between">
                  <View className="flex-1">
                    <Text className="font-medium text-text-primary">{size.size}</Text>
                    <Text className="text-sm text-text-secondary mt-1">
                      Busto: {size.bust_min}-{size.bust_max}cm | 
                      Cintura: {size.waist_min}-{size.waist_max}cm | 
                      Quadril: {size.hips_min}-{size.hips_max}cm
                      {size.length_min && size.length_max && ` | Comprimento: ${size.length_min}-${size.length_max}cm`}
                    </Text>
                  </View>
                  <TouchableOpacity 
                    onPress={() => removeSize(index)}
                    className="p-1"
                  >
                    <Text className="text-error-500">
                      <Ionicons name="trash-outline" size={20} color="currentColor" />
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Adicionar Novo Tamanho */}
        {!showAddSize ? (
          <TouchableOpacity
            onPress={() => setShowAddSize(true)}
            className="border-2 border-dashed border-neutral-300 rounded-lg p-4 items-center mb-6"
          >
            <Text className="text-icon-neutral">
              <Ionicons name="add-circle-outline" size={32} color="currentColor" />
            </Text>
            <Text className="text-text-secondary mt-2">Adicionar Tamanho</Text>
          </TouchableOpacity>
        ) : (
          <View className="border border-neutral-300 rounded-lg p-4 mb-6">
            <Text className="text-sm font-medium text-text-primary mb-3">
              Novo Tamanho
            </Text>
            
            {/* Nome do Tamanho */}
            <View className="mb-3">
              <Text className="text-xs text-text-secondary mb-1">Nome do Tamanho *</Text>
              <TextInput
                className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                placeholder="Ex: PP, P, M, G, 38, 40"
                value={newSize.size}
                onChangeText={(text) => setNewSize(prev => ({ ...prev, size: text }))}
              />
            </View>

            {/* Medidas */}
            <View className="mb-3">
              <Text className="text-xs text-text-secondary mb-2">Busto (cm) *</Text>
              <View className="flex-row space-x-2">
                <View className="flex-1">
                  <TextInput
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                    placeholder="Min"
                    value={newSize.bust_min > 0 ? newSize.bust_min.toString() : ''}
                    onChangeText={(text) => setNewSize(prev => ({ ...prev, bust_min: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
                <View className="flex-1">
                  <TextInput
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                    placeholder="Max"
                    value={newSize.bust_max > 0 ? newSize.bust_max.toString() : ''}
                    onChangeText={(text) => setNewSize(prev => ({ ...prev, bust_max: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            <View className="mb-3">
              <Text className="text-xs text-text-secondary mb-2">Cintura (cm) *</Text>
              <View className="flex-row space-x-2">
                <View className="flex-1">
                  <TextInput
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                    placeholder="Min"
                    value={newSize.waist_min > 0 ? newSize.waist_min.toString() : ''}
                    onChangeText={(text) => setNewSize(prev => ({ ...prev, waist_min: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
                <View className="flex-1">
                  <TextInput
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                    placeholder="Max"
                    value={newSize.waist_max > 0 ? newSize.waist_max.toString() : ''}
                    onChangeText={(text) => setNewSize(prev => ({ ...prev, waist_max: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            <View className="mb-3">
              <Text className="text-xs text-text-secondary mb-2">Quadril (cm) *</Text>
              <View className="flex-row space-x-2">
                <View className="flex-1">
                  <TextInput
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                    placeholder="Min"
                    value={newSize.hips_min > 0 ? newSize.hips_min.toString() : ''}
                    onChangeText={(text) => setNewSize(prev => ({ ...prev, hips_min: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
                <View className="flex-1">
                  <TextInput
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                    placeholder="Max"
                    value={newSize.hips_max > 0 ? newSize.hips_max.toString() : ''}
                    onChangeText={(text) => setNewSize(prev => ({ ...prev, hips_max: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            <View className="mb-3">
              <Text className="text-xs text-text-secondary mb-2">Comprimento (cm)</Text>
              <View className="flex-row space-x-2">
                <View className="flex-1">
                  <TextInput
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                    placeholder="Min"
                    value={newSize.length_min && newSize.length_min > 0 ? newSize.length_min.toString() : ''}
                    onChangeText={(text) => setNewSize(prev => ({ ...prev, length_min: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
                <View className="flex-1">
                  <TextInput
                    className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                    placeholder="Max"
                    value={newSize.length_max && newSize.length_max > 0 ? newSize.length_max.toString() : ''}
                    onChangeText={(text) => setNewSize(prev => ({ ...prev, length_max: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>

            <View className="mb-4">
              <Text className="text-xs text-text-secondary mb-2">Descrição</Text>
              <TextInput
                className="border border-neutral-300 rounded-lg px-3 py-2 text-text-primary bg-cardBg-primary"
                placeholder="Ex: Ajuste regular, confortável (opcional)"
                value={newSize.description}
                onChangeText={(text) => setNewSize(prev => ({ ...prev, description: text }))}
                multiline
                numberOfLines={2}
              />
            </View>

            <View className="flex-row space-x-2">
              <TouchableOpacity
                onPress={() => setShowAddSize(false)}
                className="flex-1 bg-neutral-200 rounded-lg py-3 items-center"
              >
                <Text className="text-text-secondary font-medium">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={addSize}
                className="flex-1 bg-cta rounded-lg py-3 items-center"
              >
                <Text className="text-white font-medium">Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Botão Salvar */}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isCreating || sizes.length === 0 || !tableName.trim()}
          className={`rounded-lg py-4 items-center ${
            isCreating || sizes.length === 0 || !tableName.trim()
              ? 'bg-neutral-300'
              : 'bg-cta'
          }`}
        >
          <Text className={`font-semibold ${
            isCreating || sizes.length === 0 || !tableName.trim()
                              ? 'text-text-muted'
              : 'text-white'
          }`}>
            {isCreating ? 'Criando...' : 'Criar Tabela'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeLayout>
  );
}