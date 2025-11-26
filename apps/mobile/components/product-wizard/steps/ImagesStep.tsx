import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, Alert } from 'react-native';
import { WizardData } from '../../../types/product-wizard';
import { StepNavigation } from '../shared/StepNavigation';
import { Alert as CustomAlert, ConfirmDialog } from '../../../components/ui';
import * as ImagePicker from 'expo-image-picker';

interface ImagesStepProps {
  data: WizardData;
  onUpdate: (updates: Partial<WizardData>) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors: Record<string, string[]>;
  isLoading?: boolean;
}

export function ImagesStep({ 
  data, 
  onUpdate, 
  onNext, 
  onPrevious, 
  errors, 
  isLoading = false 
}: ImagesStepProps) {
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Solicitar permissões de câmera e galeria
  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaLibraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || mediaLibraryStatus !== 'granted') {
      Alert.alert(
        'Permissões Necessárias',
        'Este app precisa acessar sua câmera e galeria para adicionar imagens dos produtos. Por favor, permita o acesso nas configurações.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  // Selecionar imagem da galeria
  const pickImageFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        await handleImageUpload(imageUri);
      }
    } catch (error) {
      setAlertMessage('Erro ao selecionar imagem da galeria');
      setShowAlert(true);
    }
  };

  // Tirar foto com a câmera
  const takePhotoWithCamera = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        await handleImageUpload(imageUri);
      }
    } catch (error) {
      setAlertMessage('Erro ao tirar foto');
      setShowAlert(true);
    }
  };

  // Mostrar opções de seleção de imagem
  const showImageOptions = () => {
    Alert.alert(
      'Adicionar Imagem',
      'Como você gostaria de adicionar a imagem?',
      [
        { text: 'Galeria', onPress: pickImageFromGallery },
        { text: 'Câmera', onPress: takePhotoWithCamera },
        { text: 'Cancelar', style: 'cancel' }
      ]
    );
  };

  // Upload da imagem selecionada
  const handleImageUpload = async (imageUri: string) => {
    setIsUploading(true);
    
    try {
      // Simular upload - em produção, você faria upload real para Supabase
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const updatedImages = [...data.images, imageUri];
      
      onUpdate({ 
        images: updatedImages,
        // Se é a primeira imagem, automaticamente vira capa
        coverImageIndex: data.images.length === 0 ? 0 : data.coverImageIndex
      });
      
      setAlertMessage('Imagem adicionada com sucesso!');
      setShowAlert(true);
    } catch (error) {
      setAlertMessage('Erro ao fazer upload da imagem');
      setShowAlert(true);
    } finally {
      setIsUploading(false);
    }
  };

  // Iniciar processo de adicionar imagem
  const handleAddImage = async () => {
    const hasPermissions = await requestPermissions();
    if (hasPermissions) {
      showImageOptions();
    }
  };

  const handleRemoveImage = (index: number) => {
    if (data.images.length <= 1) {
      setAlertMessage('Pelo menos uma imagem é obrigatória');
      setShowAlert(true);
      return;
    }

    setImageToDelete(index);
    setShowConfirm(true);
  };

  const confirmDeleteImage = () => {
    if (imageToDelete === null) return;

    const newImages = data.images.filter((_, i) => i !== imageToDelete);
    let newCoverIndex = data.coverImageIndex;

    // Ajustar índice da capa se necessário
    if (imageToDelete === data.coverImageIndex) {
      newCoverIndex = newImages.length > 0 ? 0 : 0;
    } else if (imageToDelete < data.coverImageIndex) {
      newCoverIndex = Math.max(0, data.coverImageIndex - 1);
    }

    onUpdate({
      images: newImages,
      coverImageIndex: newCoverIndex
    });

    setShowConfirm(false);
    setImageToDelete(null);
  };

  const handleSetCoverImage = (index: number) => {
    onUpdate({ coverImageIndex: index });
  };

  const canGoNext = data.images.length > 0 && data.images.length <= 4;
  const imageErrors = errors.images || [];

  return (
    <View className="flex-1 bg-background">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
        <View className="mb-6">
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Adicione as imagens do produto
          </Text>
          <Text className="text-gray-600 mb-4">
            Adicione até 4 imagens. Escolha uma como imagem de capa.
          </Text>
          
          {/* Informações sobre imagens */}
          <View className="bg-blue-50 p-4 rounded-lg mb-4">
            <View className="flex-row items-center mb-2">
              <Image
                source={require('../../../assets/Icons/Cadastro de Produto/Imagens do produto.webp')}
                style={{ width: 28, height: 28, marginRight: 10 }}
                resizeMode="contain"
              />
              <Text className="text-blue-800 font-medium text-base">Sobre as Imagens:</Text>
            </View>
            <Text className="text-blue-700 text-sm mb-1">
              • Você pode adicionar até 4 imagens base do produto
            </Text>
            <Text className="text-blue-700 text-sm">
              • + 1 imagem adicional para cada variação de cor
            </Text>
            <Text className="text-blue-600 text-xs mt-2">
              Total máximo: {4 + (data?.selectedColors?.length || 0)} imagens
            </Text>
          </View>
          
          {/* Contador de imagens */}
          <View className="bg-blue-50 p-3 rounded-lg mb-4">
            <Text className="text-blue-800 font-medium">
              {data.images.length} de 4 imagens adicionadas
            </Text>
            {data.images.length > 0 && (
              <Text className="text-blue-600 text-sm mt-1">
                Imagem de capa: {data.coverImageIndex + 1}
              </Text>
            )}
          </View>

          {/* Erros de validação */}
          {imageErrors.length > 0 && (
            <View className="bg-red-50 p-3 rounded-lg mb-4">
              {imageErrors.map((error, index) => (
                <Text key={index} className="text-red-600 text-sm">
                  • {error}
                </Text>
              ))}
            </View>
          )}

          {/* Grid de imagens */}
          <View className="flex-row flex-wrap gap-3 mb-6">
            {data.images.map((imageUrl, index) => (
              <View key={index} className="relative">
                <View className={`w-24 h-24 rounded-lg overflow-hidden border-2 ${
                  index === data.coverImageIndex 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200'
                }`}>
                  <Image 
                    source={{ uri: imageUrl }} 
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                  
                  {/* Badge de capa */}
                  {index === data.coverImageIndex && (
                    <View className="absolute top-1 left-1 bg-blue-500 px-2 py-1 rounded">
                      <Text className="text-white text-xs font-bold">CAPA</Text>
                    </View>
                  )}
                  
                  {/* Botão de remover */}
                  <TouchableOpacity
                    className="absolute top-1 right-1 bg-red-500 w-6 h-6 rounded-full items-center justify-center"
                    onPress={() => handleRemoveImage(index)}
                  >
                    <Text className="text-white text-xs font-bold">×</Text>
                  </TouchableOpacity>
                </View>
                
                {/* Botão para definir como capa */}
                {index !== data.coverImageIndex && (
                  <TouchableOpacity
                    className="mt-2 bg-gray-100 py-1 px-2 rounded"
                    onPress={() => handleSetCoverImage(index)}
                  >
                    <Text className="text-gray-700 text-xs text-center">
                      Definir como capa
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}

            {/* Botão de adicionar imagem */}
            {data.images.length < 4 && (
              <TouchableOpacity
                className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg items-center justify-center"
                onPress={handleAddImage}
                disabled={isUploading}
              >
                {isUploading ? (
                  <Text className="text-gray-500 text-xs">Enviando...</Text>
                ) : (
                  <>
                    <Text className="text-gray-400 text-2xl">+</Text>
                    <Text className="text-gray-400 text-xs">Adicionar</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* Dicas */}
          <View className="bg-yellow-50 p-4 rounded-lg">
            <View className="flex-row items-center mb-2">
              <Image
                source={require('../../../assets/Icons/Cadastro de Produto/Dica.webp')}
                style={{ width: 28, height: 28, marginRight: 10 }}
                resizeMode="contain"
              />
              <Text className="text-base text-yellow-800 font-semibold">Dicas:</Text>
            </View>
            <Text className="text-yellow-700 text-sm mb-1">
              • A imagem de capa aparece no card do produto
            </Text>
            <Text className="text-yellow-700 text-sm mb-1">
              • Use imagens de boa qualidade (mínimo 600x800px)
            </Text>
            <Text className="text-yellow-700 text-sm mb-1">
              • Mostre o produto de diferentes ângulos
            </Text>
            <Text className="text-yellow-700 text-sm">
              • O app precisa acessar sua câmera/galeria para adicionar imagens
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Navegação */}
      <StepNavigation
        currentStep={7}
        totalSteps={11}
        onNext={onNext}
        onPrev={onPrevious}
        canGoNext={canGoNext}
        canGoPrev={true}
        isLoading={isLoading}
      />

      {/* Alertas personalizados */}
      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title="Aviso"
        message={alertMessage}
        type="info"
      />

      <ConfirmDialog
        visible={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Confirmar Exclusão"
        message="Tem certeza que deseja remover esta imagem?"
        confirmText="Remover"
        cancelText="Cancelar"
        onConfirm={confirmDeleteImage}
        type="danger"
      />
    </View>
  );
}
