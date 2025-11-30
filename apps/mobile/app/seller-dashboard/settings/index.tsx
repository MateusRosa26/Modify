import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  Image,
  Alert,
  ScrollView,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useSellerProfile } from '../../../hooks/use-seller-profile';
import { useSellerTags } from '../../../hooks/use-seller-tags';
import { DeleteAccountModal } from '../../../components/DeleteAccountModal';
import { SafeLayout } from '../../../components/SafeLayout';

export default function SellerSettings() {
  const router = useRouter();

  // Hooks
  const {
    sellerProfile,
    isLoading: isLoadingProfile,
    error: profileError,
    updateSellerProfile,
    isUpdating,
    updateError,
    uploadImage,
    isUploading,
    updateImage,
    isUpdatingImage,
  } = useSellerProfile();

  const {
    availableTags,
    sellerTags,
    isLoadingTags,
    addTag,
    removeTag,
    getSellerTagsWithDetails,
  } = useSellerTags();

  // Estados locais
  const [brandName, setBrandName] = useState('');
  const [bio, setBio] = useState('');
  const [showTagsModal, setShowTagsModal] = useState(false);
  const [searchTag, setSearchTag] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Carregar dados do perfil quando disponível
  useEffect(() => {
    if (sellerProfile) {
      setBrandName(sellerProfile.brand_name || '');
      setBio(sellerProfile.bio || '');
    }
  }, [sellerProfile]);

  const pickImage = async (type: 'profile_image' | 'cover_image') => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar suas fotos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: type === 'profile_image' ? [1, 1] : [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      
      // Criar File object para upload
      const response = await fetch(asset.uri);
      const blob = await response.blob();
      const file = new File([blob], asset.fileName || 'image.jpg', { type: blob.type });

      try {
        // Upload da imagem
        const imageUrl = await new Promise<string>((resolve, reject) => {
          uploadImage({ file, type }, {
            onSuccess: (url) => resolve(url),
            onError: (error) => reject(error),
          });
        });

        // Atualizar perfil com nova URL
        updateImage({ imageUrl, type }, {
          onSuccess: () => {
            Alert.alert('Sucesso', `${type === 'profile_image' ? 'Avatar' : 'Foto de capa'} atualizada com sucesso!`);
          },
          onError: (error) => {
            Alert.alert('Erro', 'Erro ao atualizar imagem. Tente novamente.');
            console.error('Erro ao atualizar imagem:', error);
          },
        });
      } catch (error) {
        Alert.alert('Erro', 'Erro ao fazer upload da imagem. Tente novamente.');
        console.error('Erro no upload:', error);
      }
    }
  };

  const handleSave = () => {
    // Validações
    if (!brandName.trim()) {
      Alert.alert('Erro', 'Nome da loja é obrigatório.');
      return;
    }

    if (brandName.length > 70) {
      Alert.alert('Erro', 'Nome da loja deve ter no máximo 70 caracteres.');
      return;
    }

    if (!bio.trim()) {
      Alert.alert('Erro', 'Descrição da loja é obrigatória.');
      return;
    }

    if (bio.length > 500) {
      Alert.alert('Erro', 'Descrição da loja deve ter no máximo 500 caracteres.');
      return;
    }

    // Atualizar perfil
    updateSellerProfile({
      brand_name: brandName.trim(),
      bio: bio.trim(),
    }, {
      onSuccess: () => {
        Alert.alert('Sucesso', 'Dados salvos com sucesso!', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      },
      onError: (error) => {
        Alert.alert('Erro', 'Erro ao salvar dados. Tente novamente.');
        console.error('Erro ao salvar:', error);
      },
    });
  };

  const handleBack = () => {
    router.back();
  };

  // Funções para gerenciar tags
  const handleAddTag = (tagValue: string) => {
    addTag(tagValue, {
      onSuccess: () => {
        Alert.alert('Sucesso', 'Tag adicionada com sucesso!');
      },
      onError: (error: any) => {
        Alert.alert('Erro', error.message || 'Erro ao adicionar tag.');
      },
    });
  };

  const handleRemoveTag = (tagValue: string) => {
    removeTag(tagValue, {
      onSuccess: () => {
        Alert.alert('Sucesso', 'Tag removida com sucesso!');
      },
      onError: (error: any) => {
        Alert.alert('Erro', error.message || 'Erro ao remover tag.');
      },
    });
  };

  // Filtrar tags por busca
  const filteredTags = availableTags?.filter(tag =>
    tag.label.toLowerCase().includes(searchTag.toLowerCase())
  ) || [];

  // Obter tags com detalhes
  const tagsWithDetails = getSellerTagsWithDetails();

  // Loading state
  if (isLoadingProfile) {
    return (
      <SafeLayout className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#E6A57E" />
        <Text className="mt-4 text-text-secondary">Carregando configurações...</Text>
      </SafeLayout>
    );
  }

  // Error state
  if (profileError) {
    return (
      <SafeLayout className="flex-1 bg-background items-center justify-center p-4">
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
        <Text className="text-lg font-semibold text-text-primary mt-4 text-center">
          Erro ao carregar configurações
        </Text>
        <Text className="text-text-secondary mt-2 text-center">
          {profileError instanceof Error ? profileError.message : "Erro desconhecido"}
        </Text>
        <TouchableOpacity
          className="bg-cta rounded-xl px-6 py-3 mt-4"
          onPress={() => router.back()}
        >
          <Text className="text-white font-semibold">Voltar</Text>
        </TouchableOpacity>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity onPress={handleBack} className="p-2 rounded-full bg-neutral-100">
          <Image
            source={require("../../../assets/Icons/Icones Principais/Voltar.webp")}
            style={{ 
              width: 32, 
              height: 32,
              tintColor: '#1F2937'
            }}
            resizeMode="contain"
          />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text-primary">Configurações da Loja</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Seção Visual */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-4">Visual da Loja</Text>
            
            {/* Avatar */}
            <View className="items-center mb-4">
              <TouchableOpacity 
                onPress={() => pickImage('profile_image')} 
                className="relative"
                disabled={isUploading || isUpdatingImage}
              >
                {sellerProfile?.profile_image ? (
                  <Image 
                    source={{ uri: sellerProfile.profile_image }} 
                    className="w-24 h-24 rounded-full" 
                  />
                ) : (
                  <View className="w-24 h-24 rounded-full bg-neutral-200 items-center justify-center">
                    <Ionicons name="camera" size={28} color="#9CA3AF" />
                  </View>
                )}
                {(isUploading || isUpdatingImage) && (
                  <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                    <ActivityIndicator size="small" color="white" />
                  </View>
                )}
              </TouchableOpacity>
              <Text className="text-center text-text-secondary mt-2">Avatar da Loja</Text>
            </View>

            {/* Foto de Capa */}
            <View className="items-center mb-4">
              <TouchableOpacity 
                onPress={() => pickImage('cover_image')} 
                className="relative w-full h-32 rounded-lg overflow-hidden"
                disabled={isUploading || isUpdatingImage}
              >
                {sellerProfile?.cover_image ? (
                  <Image 
                    source={{ uri: sellerProfile.cover_image }} 
                    className="w-full h-full" 
                    resizeMode="cover"
                  />
                ) : (
                  <View className="w-full h-full bg-neutral-200 items-center justify-center">
                    <Ionicons name="image-outline" size={32} color="#9CA3AF" />
                  </View>
                )}
                {(isUploading || isUpdatingImage) && (
                  <View className="absolute inset-0 bg-black/50 items-center justify-center">
                    <ActivityIndicator size="small" color="white" />
                  </View>
                )}
              </TouchableOpacity>
              <Text className="text-center text-text-secondary mt-2">Foto de Capa da Loja</Text>
            </View>
          </View>

          {/* Seção Informações Básicas */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-4">Informações Básicas</Text>
            
            {/* Nome da Loja */}
            <View className="mb-4">
              <View className="flex-row items-center justify-between mb-1">
                <Text className="text-sm font-medium text-text-primary">Nome da Loja *</Text>
                <Text className="text-xs text-text-secondary">
                  {brandName.length}/70
                </Text>
              </View>
              <TextInput
                value={brandName}
                onChangeText={(text) => {
                  if (text.length <= 70) {
                    setBrandName(text);
                  }
                }}
                placeholder="Nome da sua loja"
                maxLength={70}
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>

            {/* Bio */}
            <View className="mb-4">
              <View className="flex-row items-center justify-between mb-1">
                <Text className="text-sm font-medium text-text-primary">Descrição da Loja *</Text>
                <Text className="text-xs text-text-secondary">
                  {bio.length}/500
                </Text>
              </View>
              <TextInput
                value={bio}
                onChangeText={(text) => {
                  if (text.length <= 500) {
                    setBio(text);
                  }
                }}
                placeholder="Fale sobre sua loja, especialidades e estilo"
                multiline
                numberOfLines={4}
                maxLength={500}
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2 h-24"
                textAlignVertical="top"
              />
            </View>
          </View>

          {/* Seção Tags */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text-primary">Tags da Loja</Text>
              <TouchableOpacity 
                onPress={() => setShowTagsModal(true)}
                className="bg-brand-100 px-3 py-1 rounded-full"
              >
                <Text className="text-brand-600 text-sm font-medium">
                  {sellerTags?.length || 0}/3
                </Text>
              </TouchableOpacity>
            </View>

            {/* Tags Selecionadas */}
            <View className="flex-row flex-wrap gap-2 mb-4">
              {tagsWithDetails
                .filter(tag => tag.isSelected)
                .map(tag => (
                  <TouchableOpacity
                    key={tag.id}
                    onPress={() => handleRemoveTag(tag.value)}
                    className="flex-row items-center px-3 py-1 rounded-full"
                    style={{ backgroundColor: tag.background_color }}
                  >
                    <Text style={{ color: tag.color }} className="text-sm font-medium mr-2">
                      {tag.label}
                    </Text>
                    <Ionicons name="close" size={16} color={tag.color} />
                  </TouchableOpacity>
                ))}
            </View>

            <TouchableOpacity 
              onPress={() => setShowTagsModal(true)}
              className="border-2 border-dashed border-neutral-300 rounded-lg py-1.5 px-3 items-center flex-row justify-center"
            >
              <Ionicons name="add" size={18} color="#9CA3AF" />
              <Text className="text-text-secondary text-sm ml-1">
                {sellerTags?.length === 0 ? 'Adicionar tags' : 'Gerenciar tags'}
              </Text>
            </TouchableOpacity>
          </View>


          {/* Botão Salvar */}
          <TouchableOpacity 
            onPress={handleSave} 
            className="bg-cta rounded-xl py-3 items-center mb-6"
            disabled={isUpdating}
          >
            {isUpdating ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-semibold text-lg">Salvar Alterações</Text>
            )}
          </TouchableOpacity>

          {/* Seção de Perigo */}
          <View className="border-t border-error-200 pt-6">
            <TouchableOpacity 
              onPress={() => setShowDeleteModal(true)}
              className="bg-error-50 border border-error-200 rounded-xl py-2 items-center"
            >
              <View className="flex-row items-center">
                <Ionicons name="trash-outline" size={18} color="#DC2626" />
                <Text className="text-error-600 font-semibold text-base ml-2">Deletar Conta</Text>
              </View>
              <Text className="text-error-500 text-xs mt-0.5">Esta ação não pode ser desfeita</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Modal de Tags */}
      <Modal
        visible={showTagsModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeLayout className="flex-1 bg-background">
          <View className="px-4 pt-4 pb-2 flex-row items-center justify-between border-b border-neutral-100">
            <TouchableOpacity onPress={() => setShowTagsModal(false)}>
              <Text className="text-brand-500 font-medium">Cancelar</Text>
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-text-primary">Escolher Tags</Text>
            <View style={{ width: 60 }} />
          </View>

          <View className="p-4">
            {/* Busca */}
            <TextInput
              value={searchTag}
              onChangeText={setSearchTag}
              placeholder="Buscar tags..."
              className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2 mb-4"
            />

            {/* Lista de Tags */}
            <FlatList
              data={filteredTags}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isSelected = tagsWithDetails.find(t => t.id === item.id)?.isSelected || false;
                const canAdd = !isSelected && (sellerTags?.length || 0) < 3;
                
                return (
                  <TouchableOpacity
                    onPress={() => {
                      if (isSelected) {
                        handleRemoveTag(item.value);
                      } else if (canAdd) {
                        handleAddTag(item.value);
                      }
                    }}
                    disabled={!isSelected && !canAdd}
                    className={`flex-row items-center justify-between p-3 rounded-lg mb-2 ${
                      isSelected ? 'bg-brand-50' : canAdd ? 'bg-cardBg-primary' : 'bg-neutral-100'
                    }`}
                  >
                    <View className="flex-row items-center flex-1">
                      <View 
                        className="w-4 h-4 rounded-full mr-3"
                        style={{ backgroundColor: item.color }}
                      />
                      <Text className={`flex-1 ${
                        isSelected ? 'text-brand-700' : canAdd ? 'text-text-primary' : 'text-text-secondary'
                      }`}>
                        {item.label}
                      </Text>
                    </View>
                    {isSelected && (
                      <Ionicons name="checkmark" size={20} color="#E6A57E" />
                    )}
                    {!isSelected && !canAdd && (
                      <Text className="text-text-secondary text-sm">Máximo 3</Text>
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </SafeLayout>
      </Modal>

      {/* Modal de Deletar Conta */}
      <DeleteAccountModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        userType="SELLER"
      />
    </SafeLayout>
  );
} 