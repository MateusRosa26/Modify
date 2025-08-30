import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  SafeAreaView,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

export default function SellerSettings() {
  const router = useRouter();

  // Local mock state (would normally come from API)
  const [name, setName] = useState('Minha Loja Criativa');
  const [bio, setBio] = useState('Somos especialistas em moda sustentável e upcycling.');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images });
    if (!result.canceled && result.assets.length > 0) {
      setAvatar(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    // Aqui apenas salvamos no estado local (mock)
    Alert.alert('Sucesso', 'Dados salvos com sucesso!', [
      { text: 'OK', onPress: () => router.back() }
    ]);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header simples */}
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity onPress={handleBack} className="p-2 rounded-full bg-neutral-100">
          <Text className="text-icon-neutral">
            <Ionicons name="arrow-back" size={20} color="currentColor" />
          </Text>
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text-primary">Configurações da Loja</Text>
        <View style={{ width: 32 }} /> {/* placeholder to balance flex-row */}
      </View>

      <View className="flex-1 p-4">
        {/* Avatar */}
        <TouchableOpacity onPress={pickImage} className="self-center mb-6">
          {avatar ? (
            <Image source={{ uri: avatar }} className="w-24 h-24 rounded-full" />
          ) : (
            <View className="w-24 h-24 rounded-full bg-neutral-200 items-center justify-center">
              <Text className="text-icon-neutral">
                <Ionicons name="camera" size={28} color="currentColor" />
              </Text>
            </View>
          )}
          <Text className="text-center text-text-secondary mt-2">Alterar Foto</Text>
        </TouchableOpacity>

        {/* Nome da Loja */}
        <Text className="text-sm font-medium text-text-primary mb-1">Nome da Loja</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nome da Loja"
          className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2 mb-4"
        />

        {/* Bio */}
        <Text className="text-sm font-medium text-text-primary mb-1">Descrição / Bio</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          placeholder="Fale sobre sua loja"
          multiline
          numberOfLines={4}
          className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2 mb-4 h-24 text-justify"
          textAlignVertical="top"
        />

        {/* Notificações */}
        <View className="flex-row items-center justify-between mb-6">
          <Text className="text-sm font-medium text-text-primary">Receber Notificações</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#9ca3af', true: '#E6A57E' }}
            thumbColor="#ffffff"
          />
        </View>

        {/* Botão Salvar */}
        <TouchableOpacity onPress={handleSave} className="bg-cta rounded-xl py-3 items-center">
          <Text className="text-white font-semibold">Salvar Alterações</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
} 