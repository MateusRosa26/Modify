import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSellerPersonalData } from '../../../hooks/use-seller-personal-data';
import { SafeLayout } from '../../../components/SafeLayout';

export default function SellerPersonalData() {
  const router = useRouter();
  const { 
    personalData, 
    isLoading, 
    updatePersonalData, 
    isUpdating, 
    updateError,
    changePassword,
    isChangingPassword,
    changePasswordError
  } = useSellerPersonalData();

  // Estados locais
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [cep, setCep] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Carregar dados pessoais quando disponível
  useEffect(() => {
    if (personalData) {
      setPhone(personalData.phone || '');
      setAddress(personalData.address || '');
      setCep(personalData.cep || '');
    }
  }, [personalData]);

  // Função para aplicar máscara de telefone
  const applyPhoneMask = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{2})(\d{5})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return value;
  };

  // Função para aplicar máscara de CEP
  const applyCepMask = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const match = cleaned.match(/^(\d{5})(\d{3})$/);
    if (match) {
      return `${match[1]}-${match[2]}`;
    }
    return cleaned;
  };

  // Função para buscar CEP
  const fetchCEP = async (cepValue: string) => {
    const cleanedCep = cepValue.replace(/\D/g, '');
    if (cleanedCep.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanedCep}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
          const fullAddress = `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`;
          setAddress(fullAddress);
        }
      } catch (error) {
        console.log('Erro ao buscar CEP:', error);
      }
    }
  };

  const handlePhoneChange = (value: string) => {
    const masked = applyPhoneMask(value);
    setPhone(masked);
  };

  const handleCepChange = (value: string) => {
    const masked = applyCepMask(value);
    setCep(masked);
    
    // Buscar endereço automaticamente
    if (masked.length === 10) { // 00000-000
      fetchCEP(masked);
    }
  };

  const handleSavePersonalData = () => {
    // Validações
    if (!phone.trim()) {
      Alert.alert('Erro', 'Telefone é obrigatório.');
      return;
    }

    if (!address.trim()) {
      Alert.alert('Erro', 'Endereço é obrigatório.');
      return;
    }

    if (!cep.trim()) {
      Alert.alert('Erro', 'CEP é obrigatório.');
      return;
    }

    // Atualizar dados pessoais
    updatePersonalData({
      phone: phone.trim(),
      address: address.trim(),
      cep: cep.trim(),
    }, {
      onSuccess: () => {
        Alert.alert('Sucesso', 'Dados pessoais salvos com sucesso!');
      },
      onError: (error) => {
        Alert.alert('Erro', 'Erro ao salvar dados pessoais. Tente novamente.');
        console.error('Erro ao salvar dados pessoais:', error);
      },
    });
  };

  const handleChangePassword = () => {
    // Validações
    if (!currentPassword.trim()) {
      Alert.alert('Erro', 'Senha atual é obrigatória.');
      return;
    }

    if (!newPassword.trim()) {
      Alert.alert('Erro', 'Nova senha é obrigatória.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Erro', 'Nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Erro', 'Confirmação de senha não confere.');
      return;
    }

    // Alterar senha
    changePassword({
      currentPassword: currentPassword.trim(),
      newPassword: newPassword.trim(),
    }, {
      onSuccess: () => {
        Alert.alert('Sucesso', 'Senha alterada com sucesso!');
        // Limpar campos
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      },
      onError: (error) => {
        Alert.alert('Erro', error.message || 'Erro ao alterar senha. Tente novamente.');
        console.error('Erro ao alterar senha:', error);
      },
    });
  };

  const handleBack = () => {
    router.back();
  };

  // Loading state
  if (isLoading) {
    return (
      <SafeLayout className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#E6A57E" />
        <Text className="mt-4 text-text-secondary">Carregando dados pessoais...</Text>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View className="px-4 pt-4 pb-2 flex-row items-center justify-between bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity onPress={handleBack} className="p-2 rounded-full bg-neutral-100">
          <Ionicons name="arrow-back" size={20} color="#6B7280" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-text-primary">Dados Pessoais</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Seção Informações de Contato */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-4">Informações de Contato</Text>
            
            {/* Telefone */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Telefone *</Text>
              <TextInput
                value={phone}
                onChangeText={handlePhoneChange}
                placeholder="(11) 99999-9999"
                keyboardType="phone-pad"
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>

            {/* CEP */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">CEP *</Text>
              <TextInput
                value={cep}
                onChangeText={handleCepChange}
                placeholder="00000-000"
                keyboardType="numeric"
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>

            {/* Endereço */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Endereço *</Text>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Rua, número, bairro, cidade - UF"
                multiline
                numberOfLines={2}
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2 h-16"
                textAlignVertical="top"
              />
            </View>

            {/* Botão Salvar Dados Pessoais */}
            <TouchableOpacity 
              onPress={handleSavePersonalData} 
              className="bg-brand-500 rounded-xl py-3 items-center mb-6"
              disabled={isUpdating}
            >
              {isUpdating ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-semibold">Salvar Dados Pessoais</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Seção Segurança da Conta */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-4">Segurança da Conta</Text>
            
            {/* Senha Atual */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Senha Atual *</Text>
              <View className="relative">
                <TextInput
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Digite sua senha atual"
                  secureTextEntry={!showCurrentPassword}
                  className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2 pr-10"
                />
                <TouchableOpacity
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-3"
                >
                  <Ionicons 
                    name={showCurrentPassword ? "eye-off" : "eye"} 
                    size={20} 
                    color="#6B7280" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Nova Senha */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Nova Senha *</Text>
              <View className="relative">
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Digite sua nova senha"
                  secureTextEntry={!showNewPassword}
                  className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2 pr-10"
                />
                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-3"
                >
                  <Ionicons 
                    name={showNewPassword ? "eye-off" : "eye"} 
                    size={20} 
                    color="#6B7280" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirmar Nova Senha */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Confirmar Nova Senha *</Text>
              <View className="relative">
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirme sua nova senha"
                  secureTextEntry={!showConfirmPassword}
                  className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2 pr-10"
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3"
                >
                  <Ionicons 
                    name={showConfirmPassword ? "eye-off" : "eye"} 
                    size={20} 
                    color="#6B7280" 
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Botão Alterar Senha */}
            <TouchableOpacity 
              onPress={handleChangePassword} 
              className="bg-cta rounded-xl py-3 items-center mb-8"
              disabled={isChangingPassword}
            >
              {isChangingPassword ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-semibold">Alterar Senha</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeLayout>
  );
}
