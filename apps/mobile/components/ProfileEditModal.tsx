import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useQueryClient } from '@tanstack/react-query';
import { User } from '../mock/types/user';
import { useProfile } from '../hooks/use-profile';
import { useAuthSupabase } from '../hooks/use-auth-supabase';

interface ProfileEditModalProps {
  visible: boolean;
  onClose: () => void;
  user: User;
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  visible,
  onClose,
  user,
}) => {
  const queryClient = useQueryClient();
  const { user: authUser } = useAuthSupabase();
  const { profile, updateProfile, isUpdating } = useProfile();
  const [displayName, setDisplayName] = useState(user.name);
  const [profileImage, setProfileImage] = useState(user.avatar);
  const [isUploading, setIsUploading] = useState(false);

  // Sincronizar estado quando o modal abrir ou o user mudar
  useEffect(() => {
    if (visible && user) {
      setDisplayName(user.name);
      setProfileImage(user.avatar);
    }
  }, [visible, user]);

  // Sincronizar com o perfil do banco quando disponível
  useEffect(() => {
    if (profile && visible) {
      const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim();
      if (fullName) {
        setDisplayName(fullName);
      }
      if (profile.avatar_url) {
        setProfileImage(profile.avatar_url);
      }
    }
  }, [profile, visible]);

  const pickImage = async () => {
    try {
      // Solicitar permissão
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar suas fotos.');
        return;
      }

      // Abrir seletor de imagem
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setIsUploading(true);
        // Simular upload da imagem
        setTimeout(() => {
          setProfileImage(result.assets[0].uri);
          setIsUploading(false);
        }, 1500);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
      setIsUploading(false);
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para usar a câmera.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setIsUploading(true);
        setTimeout(() => {
          setProfileImage(result.assets[0].uri);
          setIsUploading(false);
        }, 1500);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível tirar a foto.');
      setIsUploading(false);
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Foto do Perfil',
      'Escolha uma opção:',
      [
        { text: 'Galeria', onPress: pickImage },
        { text: 'Câmera', onPress: takePhoto },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert('Erro', 'O nome não pode estar vazio.');
      return;
    }

    if (!authUser) {
      Alert.alert('Erro', 'Usuário não autenticado.');
      return;
    }

    try {
      // Separar o nome completo em first_name e last_name
      const nameParts = displayName.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      // Preparar dados para atualização
      const updates: any = {
        first_name: firstName,
        last_name: lastName,
      };

      // Se a imagem foi alterada e é uma URL válida, atualizar avatar_url
      if (profileImage && profileImage.startsWith('http') && profileImage !== user.avatar) {
        updates.avatar_url = profileImage;
      }

      // Atualizar perfil no banco de dados
      await updateProfile(updates);

      // Invalidar queries para forçar atualização de todos os componentes que usam o perfil
      queryClient.invalidateQueries({ queryKey: ['profile', authUser.id] });

      onClose();
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o perfil. Tente novamente.');
    }
  };

  const resetForm = () => {
    setDisplayName(user.name);
    setProfileImage(user.avatar);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-4">
        <View className="bg-white rounded-3xl p-6 w-full max-w-md max-h-[90%]">
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-bold text-black">Editar Perfil</Text>
              <TouchableOpacity onPress={onClose}>
                <Ionicons name="close" size={24} color="#7A8450" />
              </TouchableOpacity>
            </View>

            {/* Profile Photo Section */}
            <View className="items-center mb-6">
              <View className="relative">
                <Image
                  source={{ uri: profileImage }}
                  className="w-32 h-32 rounded-full"
                  style={{ borderWidth: 3, borderColor: '#7A8450' }}
                />
                
                {/* Upload overlay */}
                <TouchableOpacity
                  onPress={showImageOptions}
                  className="absolute inset-0 bg-black/30 rounded-full items-center justify-center"
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <ActivityIndicator color="white" size="large" />
                  ) : (
                    <Ionicons name="camera" size={32} color="white" />
                  )}
                </TouchableOpacity>

                {/* Edit icon */}
                <TouchableOpacity
                  onPress={showImageOptions}
                  className="absolute -bottom-2 -right-2 bg-primary rounded-full w-10 h-10 items-center justify-center"
                  disabled={isUploading}
                >
                  <Ionicons name="pencil" size={16} color="white" />
                </TouchableOpacity>
              </View>
              
              <Text className="text-gray-600 text-sm mt-2">
                Toque para alterar a foto
              </Text>
            </View>

            {/* Display Name */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 mb-2">Nome de exibição</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Seu nome"
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base"
                maxLength={50}
              />
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => {
                  resetForm();
                  onClose();
                }}
                className="flex-1 bg-gray-200 py-3 rounded-xl items-center"
              >
                <Text className="text-gray-700 font-medium">Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={handleSave}
                disabled={isUpdating}
                className={`flex-1 py-3 rounded-xl items-center ${
                  isUpdating ? 'bg-primary/60' : 'bg-primary'
                }`}
              >
                {isUpdating ? (
                  <ActivityIndicator color="white" size="small" />
                ) : (
                  <Text className="text-white font-medium">Salvar</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}; 