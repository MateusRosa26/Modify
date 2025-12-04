import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors, useCreateCustomColor, useDeleteCustomColor } from '../../../hooks/use-colors';
import { useAuthSupabase } from '../../../hooks/use-auth-supabase';
import { Alert, ConfirmDialog, CustomModal } from '../../../components/ui';
import SvgIcon from '../../SvgIcon';
import DicaIcon from '../../../assets/Icons/Cadastro de Produto/Dica.svg';

interface StepProps {
  data: {
    selectedColors: string[];
    customColors: Array<{ name: string; hex: string; }>;
  };
  onUpdate: (data: Partial<StepProps['data']>) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors?: string[];
}

export function ColorStep({ data, onUpdate, onNext, onPrevious, errors = [] }: StepProps) {
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [customColors, setCustomColors] = useState<Array<{ id: string; name: string; hex: string; }>>([]);
  const [showAddColorModal, setShowAddColorModal] = useState(false);
  const [showDeleteMode, setShowDeleteMode] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [colorToDelete, setColorToDelete] = useState<{ id: string; name: string } | null>(null);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#');
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  const { user } = useAuthSupabase();
  const { standardColors, customColors: sellerCustomColors, loading, error } = useColors(user?.id);
  const { createCustomColor, loading: creatingColor } = useCreateCustomColor();
  const { deleteCustomColor, loading: deletingColor } = useDeleteCustomColor();

  // LIMPEZA FORÇADA: Limpar dados antigos na montagem
  useEffect(() => {
    console.log('🎨 ColorStep: Limpando dados antigos na montagem');
    onUpdate({
      selectedColors: [],
      customColors: []
    });
  }, []);

  // Atualizar dados sempre que as cores mudarem
  useEffect(() => {
    // LIMPEZA FORÇADA: Limpar dados antigos primeiro
    onUpdate({
      selectedColors: [],
      customColors: []
    });
    
    // Buscar informações completas das cores selecionadas
    const selectedColorsWithInfo = selectedColors.map(colorId => {
      // Verificação de segurança
      if (!colorId || typeof colorId !== 'string') {
        console.log('⚠️ colorId inválido no ColorStep:', colorId);
        return { id: 'unknown', name: 'Cor', hex: '#cccccc' };
      }
      
      // Se for cor customizada
      if (colorId.startsWith('custom_')) {
        const customColor = customColors.find(c => c.id === colorId);
        if (customColor) {
          return customColor;
        }
        
        // Se não encontrou pelo ID, buscar pelo nome
        const colorName = colorId.replace('custom_', '');
        const customColorByName = customColors.find(c => c.name === colorName);
        return customColorByName || { id: colorId, name: colorName, hex: '#cccccc' };
      }
      
      // Se for cor padrão
      const standardColor = standardColors.find(c => c.id === colorId);
      return standardColor ? { 
        id: standardColor.id, 
        name: standardColor.name, 
        hex: standardColor.hex_code 
      } : { id: colorId, name: 'Cor', hex: '#cccccc' };
    });

    onUpdate({
      selectedColors: selectedColorsWithInfo,
      customColors: customColors.map(color => ({ id: color.id, name: color.name, hex: color.hex })),
    });
  }, [selectedColors, customColors, standardColors, onUpdate]);

  // Sincronizar cores customizadas do hook com o estado local
  useEffect(() => {
    if (sellerCustomColors && sellerCustomColors.length > 0) {
      setCustomColors(sellerCustomColors.map(color => ({
        id: color.id,
        name: color.name,
        hex: color.hex_code
      })));
    }
  }, [sellerCustomColors]);

  const handleColorToggle = (colorId: string) => {
    console.log('🎨 ColorStep: Toggle cor', colorId);
    
    // LIMPEZA FORÇADA: Limpar dados antigos primeiro
    onUpdate({
      selectedColors: [],
      customColors: []
    });
    
    setSelectedColors(prev => 
      prev.includes(colorId) 
        ? prev.filter(id => id !== colorId)
        : [...prev, colorId]
    );
  };

  const handleCustomColorToggle = (customColor: { name: string; hex: string; }) => {
    const colorId = `custom_${customColor.name}`;
    console.log('🎨 ColorStep: Toggle cor customizada', colorId);
    
    // LIMPEZA FORÇADA: Limpar dados antigos primeiro
    onUpdate({
      selectedColors: [],
      customColors: []
    });
    
    setSelectedColors(prev => 
      prev.includes(colorId) 
        ? prev.filter(id => id !== colorId)
        : [...prev, colorId]
    );
  };

  const handleAddCustomColor = async () => {
    if (!newColorName.trim() || !newColorHex.trim()) {
      setSuccessMessage('Preencha nome e código da cor');
      setShowSuccessAlert(true);
      return;
    }

    if (!user?.id) {
      setSuccessMessage('Usuário não autenticado');
      setShowSuccessAlert(true);
      return;
    }

    try {
      const createdColor = await createCustomColor(user.id, newColorName.trim(), newColorHex.trim());
      
      // Adicionar à lista local
      const newCustomColor = {
        id: createdColor.id,
        name: newColorName.trim(),
        hex: newColorHex.trim().toUpperCase()
      };
      setCustomColors(prev => [...prev, newCustomColor]);
      
      // Limpar formulário e fechar modal
      setNewColorName('');
      setNewColorHex('#');
      setShowAddColorModal(false);
      
      setSuccessMessage('Cor customizada adicionada com sucesso!');
      setShowSuccessAlert(true);
    } catch (error) {
      setSuccessMessage(error instanceof Error ? error.message : 'Erro ao criar cor');
      setShowSuccessAlert(true);
    }
  };

  const handleDeleteCustomColor = async (colorId: string, colorName: string) => {
    if (!user?.id) {
      setSuccessMessage('Usuário não autenticado');
      setShowSuccessAlert(true);
      return;
    }

    setColorToDelete({ id: colorId, name: colorName });
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!colorToDelete || !user?.id) return;

    try {
      await deleteCustomColor(user.id, colorToDelete.id);
      
      // Remover da lista local
      setCustomColors(prev => prev.filter(c => c.id !== colorToDelete.id));
      
      // Remover das cores selecionadas se estiver selecionada
      setSelectedColors(prev => prev.filter(id => id !== `custom_${colorToDelete.name}`));
      
      setShowDeleteConfirm(false);
      setColorToDelete(null);
      
      setSuccessMessage('Cor customizada removida com sucesso!');
      setShowSuccessAlert(true);
    } catch (error) {
      setSuccessMessage(error instanceof Error ? error.message : 'Erro ao remover cor');
      setShowSuccessAlert(true);
    }
  };

  const handleNext = () => {
    if (selectedColors.length > 0) {
      onNext();
    }
  };

  const canGoNext = () => {
    return selectedColors.length > 0;
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#007AFF" />
        <Text className="text-gray-600 mt-2">Carregando cores...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-red-600 text-center">Erro ao carregar cores: {error}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <ScrollView className="flex-1 p-4" contentContainerStyle={{ paddingBottom: 24 }}>
        {/* Título */}
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Cores do Produto
          </Text>
          <Text className="text-gray-600">
            Selecione as cores disponíveis para este produto
          </Text>
        </View>

        {/* Cores Padrão */}
        <View className="mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-3">
            🎨 Cores Padrão
          </Text>
          
          <View className="flex-row flex-wrap gap-3">
            {standardColors.map((color) => (
              <TouchableOpacity
                key={color.id}
                onPress={() => handleColorToggle(color.id)}
                className={`px-4 py-3 rounded-xl border-2 flex-row items-center ${
                  selectedColors.includes(color.id)
                    ? 'border-cta bg-cta/10'
                    : 'border-neutral-200 bg-background-surface'
                }`}
              >
                <View 
                  className="w-4 h-4 rounded-full mr-2"
                  style={{ backgroundColor: color.hex_code }}
                />
                <Text className={`font-medium ${
                  selectedColors.includes(color.id) ? 'text-cta' : 'text-neutral-700'
                }`}>
                  {color.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Cores Customizadas */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-semibold text-gray-900">
              🎨 Suas Cores
            </Text>
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setShowDeleteMode(!showDeleteMode)}
                className={`px-3 py-2 rounded-lg ${
                  showDeleteMode ? 'bg-red-100' : 'bg-gray-100'
                }`}
              >
                <Text className={`text-sm font-medium ${
                  showDeleteMode ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {showDeleteMode ? 'Cancelar' : 'Deletar'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setShowAddColorModal(true)}
                className="px-3 py-2 bg-blue-100 rounded-lg"
              >
                <Text className="text-sm font-medium text-blue-600">Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {customColors.length > 0 ? (
            <View className="flex-row flex-wrap gap-3">
              {customColors.map((color) => (
                <TouchableOpacity
                  key={color.id}
                  onPress={() => showDeleteMode 
                    ? handleDeleteCustomColor(color.id, color.name)
                    : handleCustomColorToggle(color)
                  }
                  className={`px-4 py-3 rounded-xl border-2 flex-row items-center ${
                    showDeleteMode
                      ? 'border-red-300 bg-red-50'
                      : selectedColors.includes(`custom_${color.name}`)
                      ? 'border-cta bg-cta/10'
                      : 'border-neutral-200 bg-background-surface'
                  }`}
                >
                  <View 
                    className="w-4 h-4 rounded-full mr-2"
                    style={{ backgroundColor: color.hex }}
                  />
                  <Text className={`font-medium ${
                    showDeleteMode
                      ? 'text-red-600'
                      : selectedColors.includes(`custom_${color.name}`)
                      ? 'text-cta'
                      : 'text-neutral-700'
                  }`}>
                    {color.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View className="p-4 bg-gray-50 rounded-lg">
              <Text className="text-gray-600 text-center">
                Nenhuma cor customizada ainda
              </Text>
            </View>
          )}
        </View>

        {/* Erros */}
        {errors.length > 0 && (
          <View className="mb-4 p-3 bg-red-50 rounded-lg">
            {errors.map((error, index) => (
              <Text key={index} className="text-red-600 text-sm">
                {error}
              </Text>
            ))}
          </View>
        )}

        {/* Informação adicional */}
        <View className="mt-6 mb-6 p-4 bg-blue-50 rounded-lg">
          <View className="flex-row items-center mb-2">
            <View style={{ marginRight: 10 }}>
              <SvgIcon
                source={DicaIcon}
                width={28}
                height={28}
              />
            </View>
            <Text className="text-base text-blue-800 font-semibold">
              Dica Importante:
            </Text>
          </View>
          <Text className="text-blue-700 text-sm">
            Selecione pelo menos uma cor para continuar. Você pode adicionar cores customizadas 
            que ficarão salvas para uso futuro.
          </Text>
        </View>
      </ScrollView>

      {/* Modal para adicionar cor customizada */}
      <Modal
        visible={showAddColorModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAddColorModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center p-4">
          <View className="bg-white rounded-lg p-6 w-full max-w-sm">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Adicionar Cor Customizada
            </Text>
            
            <View className="space-y-4">
              <View>
                <Text className="text-gray-700 font-medium mb-1">Nome da Cor</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="Ex: Verde Neon"
                  value={newColorName}
                  onChangeText={setNewColorName}
                />
              </View>
              
              <View>
                <Text className="text-gray-700 font-medium mb-1">Código da Cor</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                  placeholder="#39FF14"
                  value={newColorHex}
                  onChangeText={setNewColorHex}
                />
              </View>
            </View>
            
            <View className="flex-row gap-3 mt-6">
              <TouchableOpacity
                onPress={() => setShowAddColorModal(false)}
                className="flex-1 bg-gray-100 py-3 rounded-lg"
              >
                <Text className="text-gray-600 font-medium text-center">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddCustomColor}
                disabled={creatingColor}
                className="flex-1 bg-blue-500 py-3 rounded-lg"
              >
                {creatingColor ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-medium text-center">Adicionar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de confirmação de exclusão */}
      <Modal
        visible={showDeleteConfirm}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowDeleteConfirm(false)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center p-4">
          <View className="bg-white rounded-lg p-6 w-full max-w-sm">
            <Text className="text-lg font-semibold text-gray-900 mb-2">
              Confirmar Exclusão
            </Text>
            <Text className="text-gray-600 mb-6">
              Tem certeza que deseja remover a cor "{colorToDelete?.name}"?
            </Text>
            
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setShowDeleteConfirm(false)}
                className="flex-1 bg-gray-100 py-3 rounded-lg"
              >
                <Text className="text-gray-600 font-medium text-center">Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={confirmDelete}
                disabled={deletingColor}
                className="flex-1 bg-red-500 py-3 rounded-lg"
              >
                {deletingColor ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text className="text-white font-medium text-center">Remover</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Alert de sucesso */}
      {showSuccessAlert && (
        <View className="absolute inset-0 bg-black/50 justify-center items-center p-4">
          <View className="bg-white rounded-lg p-6 w-full max-w-sm">
            <Text className="text-lg font-semibold text-gray-900 mb-2">
              {successMessage}
            </Text>
            <TouchableOpacity
              onPress={() => setShowSuccessAlert(false)}
              className="bg-blue-500 py-3 rounded-lg mt-4"
            >
              <Text className="text-white font-medium text-center">OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

    </View>
  );
}