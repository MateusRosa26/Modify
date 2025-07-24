import React, { useState } from 'react';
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
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { User } from '../mock/types/user';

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
  const [displayName, setDisplayName] = useState(user.name);
  const [username, setUsername] = useState(user.username || '');
  const [profileImage, setProfileImage] = useState(user.avatar);
  const [isUploading, setIsUploading] = useState(false);

  const updateMutation = useMutation({
    mutationFn: async (data: { name: string; username: string; avatar: string }) => {
      // Simulação de API call
      return new Promise((resolve) => setTimeout(() => resolve(data), 1000));
    },
    onSuccess: (data) => {
      // Atualizar cache do usuário
      queryClient.setQueryData(['user'], (prev: any) => ({ 
        ...prev, 
        name: data.name,
        username: data.username,
        avatar: data.avatar 
      }));
      Alert.alert('Sucesso', 'Perfil atualizado com sucesso!');
      onClose();
    },
    onError: () => {
      Alert.alert('Erro', 'Não foi possível atualizar o perfil. Tente novamente.');
    },
  });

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

  const handleSave = () => {
    if (!displayName.trim()) {
      Alert.alert('Erro', 'O nome não pode estar vazio.');
      return;
    }

    updateMutation.mutate({
      name: displayName.trim(),
      username: username.trim(),
      avatar: profileImage,
    });
  };

  const resetForm = () => {
    setDisplayName(user.name);
    setUsername(user.username || '');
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
              <Text className="text-xl font-bold text-primary">Editar Perfil</Text>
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
            <View className="mb-4">
              <Text className="text-sm font-medium text-gray-700 mb-2">Nome de exibição</Text>
              <TextInput
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Seu nome"
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base"
                maxLength={50}
              />
            </View>

            {/* Username */}
            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-700 mb-2">Nome de usuário</Text>
              <TextInput
                value={username}
                onChangeText={(text) => setUsername(text.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                placeholder="@usuario"
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-base"
                maxLength={30}
                autoCapitalize="none"
              />
              <Text className="text-xs text-gray-500 mt-1">
                Apenas letras minúsculas, números e underscore
              </Text>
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
                disabled={updateMutation.isPending}
                className={`flex-1 py-3 rounded-xl items-center ${
                  updateMutation.isPending ? 'bg-primary/60' : 'bg-primary'
                }`}
              >
                {updateMutation.isPending ? (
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