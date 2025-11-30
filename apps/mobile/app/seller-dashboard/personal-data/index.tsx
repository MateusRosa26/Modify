import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
  Image,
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
  const [name, setName] = useState('');
  const [instagram, setInstagram] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [cep, setCep] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoadingCep, setIsLoadingCep] = useState(false);

  // Carregar dados pessoais quando disponível
  useEffect(() => {
    if (personalData) {
      setName(personalData.first_name || '');
      setInstagram(personalData.instagram || '');
      setPhone(personalData.phone || '');
      setCep(personalData.cep || '');
      
      // Separar endereço se existir (formato: "Rua, Número, Bairro, Cidade - UF")
      if (personalData.address) {
        const addressParts = personalData.address.split(',').map(p => p.trim());
        if (addressParts.length >= 4) {
          setStreet(addressParts[0] || '');
          setNumber(addressParts[1] || '');
          setNeighborhood(addressParts[2] || '');
          const cityState = addressParts[3] || '';
          const cityStateParts = cityState.split('-').map(p => p.trim());
          if (cityStateParts.length >= 2) {
            setCity(cityStateParts[0] || '');
            setState(cityStateParts[1] || '');
          }
        }
      }
    }
  }, [personalData]);

  // Função para aplicar máscara de telefone
  const applyPhoneMask = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    // Limitar a 11 dígitos (DDD + 8 ou 9 dígitos)
    const limitedCleaned = cleaned.slice(0, 11);
    
    if (limitedCleaned.length === 11) {
      // Celular: (XX) 9XXXX-XXXX
      const match = limitedCleaned.match(/^(\d{2})(\d{5})(\d{4})$/);
      if (match) {
        return `(${match[1]}) ${match[2]}-${match[3]}`;
      }
    } else if (limitedCleaned.length === 10) {
      // Fixo: (XX) XXXX-XXXX
      const match = limitedCleaned.match(/^(\d{2})(\d{4})(\d{4})$/);
      if (match) {
        return `(${match[1]}) ${match[2]}-${match[3]}`;
      }
    } else if (limitedCleaned.length > 0) {
      // Formatação parcial durante a digitação
      if (limitedCleaned.length <= 2) {
        return `(${limitedCleaned}`;
      } else if (limitedCleaned.length <= 7) {
        return limitedCleaned.replace(/(\d{2})(\d+)/, '($1) $2');
      } else if (limitedCleaned.length <= 10) {
        return limitedCleaned.replace(/(\d{2})(\d{4})(\d+)/, '($1) $2-$3');
      }
    }
    
    return limitedCleaned;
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
      setIsLoadingCep(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanedCep}/json/`);
        const data = await response.json();
        
        if (data.erro) {
          Alert.alert('CEP não encontrado', 'Por favor, verifique o CEP informado.');
        } else {
          setStreet(data.logradouro || '');
          setNeighborhood(data.bairro || '');
          setCity(data.localidade || '');
          setState(data.uf || '');
          
          // Se não encontrou logradouro, pode ser um CEP genérico
          if (!data.logradouro) {
            Alert.alert('Atenção', 'CEP encontrado, mas alguns dados podem estar incompletos. Por favor, verifique.');
          }
        }
      } catch (error) {
        console.log('Erro ao buscar CEP:', error);
        Alert.alert('Erro', 'Não foi possível buscar o endereço. Verifique sua conexão e tente novamente.');
      } finally {
        setIsLoadingCep(false);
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
    
    // Buscar endereço automaticamente quando CEP estiver completo (8 dígitos)
    const cleanedCep = masked.replace(/\D/g, '');
    if (cleanedCep.length === 8) {
      fetchCEP(cleanedCep);
    } else {
      // Limpar campos se CEP incompleto
      if (cleanedCep.length < 8) {
        setStreet('');
        setNeighborhood('');
        setCity('');
        setState('');
      }
    }
  };

  const handleSavePersonalData = () => {
    // Validações
    if (!name.trim()) {
      Alert.alert('Erro', 'Nome é obrigatório.');
      return;
    }

    if (!phone.trim()) {
      Alert.alert('Erro', 'Telefone é obrigatório.');
      return;
    }

    if (!street.trim()) {
      Alert.alert('Erro', 'Rua é obrigatória.');
      return;
    }

    if (!number.trim()) {
      Alert.alert('Erro', 'Número é obrigatório.');
      return;
    }

    if (!neighborhood.trim()) {
      Alert.alert('Erro', 'Bairro é obrigatório.');
      return;
    }

    if (!city.trim()) {
      Alert.alert('Erro', 'Cidade é obrigatória.');
      return;
    }

    if (!state.trim()) {
      Alert.alert('Erro', 'Estado é obrigatório.');
      return;
    }

    if (!cep.trim()) {
      Alert.alert('Erro', 'CEP é obrigatório.');
      return;
    }

    // Montar endereço completo
    const fullAddress = `${street.trim()}, ${number.trim()}, ${neighborhood.trim()}, ${city.trim()} - ${state.trim()}`;

    // Atualizar dados pessoais
    updatePersonalData({
      first_name: name.trim(),
      instagram: instagram.trim() || null,
      phone: phone.trim(),
      address: fullAddress,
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
        <Text className="text-lg font-semibold text-text-primary">Dados Pessoais</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="p-4">
          {/* Seção Informações Pessoais */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-4">Informações Pessoais</Text>
            
            {/* Nome */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Nome *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Seu nome completo"
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>

            {/* Instagram */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Instagram</Text>
              <TextInput
                value={instagram}
                onChangeText={setInstagram}
                placeholder="@seuinstagram"
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>

            {/* Telefone */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Telefone *</Text>
              <TextInput
                value={phone}
                onChangeText={handlePhoneChange}
                placeholder="(11) 99999-9999"
                keyboardType="phone-pad"
                maxLength={15}
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>
          </View>

          {/* Seção Endereço */}
          <View className="mb-6">
            <Text className="text-lg font-semibold text-text-primary mb-4">Endereço</Text>
            
            {/* CEP */}
            <View className="mb-4">
              <View className="flex-row items-center justify-between mb-1">
                <Text className="text-sm font-medium text-text-primary">CEP *</Text>
                {isLoadingCep && (
                  <Text className="text-xs text-text-secondary">Buscando...</Text>
                )}
              </View>
              <TextInput
                value={cep}
                onChangeText={handleCepChange}
                placeholder="00000-000"
                keyboardType="numeric"
                maxLength={9}
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
                editable={!isLoadingCep}
              />
            </View>

            {/* Rua */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Rua *</Text>
              <TextInput
                value={street}
                onChangeText={setStreet}
                placeholder="Nome da rua"
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>

            {/* Número */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Número *</Text>
              <TextInput
                value={number}
                onChangeText={setNumber}
                placeholder="Número"
                keyboardType="numeric"
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>

            {/* Bairro */}
            <View className="mb-4">
              <Text className="text-sm font-medium text-text-primary mb-1">Bairro *</Text>
              <TextInput
                value={neighborhood}
                onChangeText={setNeighborhood}
                placeholder="Nome do bairro"
                className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
              />
            </View>

            {/* Cidade e Estado */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1">
                <Text className="text-sm font-medium text-text-primary mb-1">Cidade *</Text>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="Cidade"
                  className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
                />
              </View>
              <View className="w-24">
                <Text className="text-sm font-medium text-text-primary mb-1">UF *</Text>
                <TextInput
                  value={state}
                  onChangeText={(text) => setState(text.toUpperCase().slice(0, 2))}
                  placeholder="UF"
                  maxLength={2}
                  className="bg-cardBg-primary border border-neutral-200 rounded-lg px-3 py-2"
                />
              </View>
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
