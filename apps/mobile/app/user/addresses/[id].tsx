import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAddresses, CreateAddressData } from '../../../hooks/use-addresses-supabase';
import { SafeLayout } from '../../../components/SafeLayout';
import { 
  BRAZILIAN_STATES, 
  CITIES_BY_STATE, 
  searchStates,
  searchCities,
  applyCEPMask, 
  validateCEP, 
  validateAddress 
} from '../../../utils/address-validation';

export default function EditAddressPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { useAddress, updateAddress, isUpdating, updateError } = useAddresses();
  const { data: address, isLoading } = useAddress(id);

  const [form, setForm] = useState<Partial<CreateAddressData>>({
    label: '',
    street_address: '',
    address_line_2: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'Brasil',
    address_type: 'SHIPPING',
    is_default: false,
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [stateSearch, setStateSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [isLoadingCEP, setIsLoadingCEP] = useState(false);

  // Preencher formulário quando endereço carregar
  useEffect(() => {
    if (address) {
      setForm({
        label: address.label,
        street_address: address.street_address,
        address_line_2: address.address_line_2,
        city: address.city,
        state: address.state,
        postal_code: address.postal_code,
        country: address.country,
        address_type: address.address_type,
        is_default: address.is_default,
      });
    }
  }, [address]);

  // Função para buscar CEP via ViaCEP
  const fetchCEP = async (cep: string) => {
    const cleanedCEP = cep.replace(/\D/g, '');
    if (cleanedCEP.length === 8) {
      setIsLoadingCEP(true);
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanedCEP}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
          // Preencher automaticamente os campos
          setForm(prev => ({
            ...prev,
            street_address: data.logradouro || prev.street_address || '',
            city: data.localidade || prev.city || '',
            state: data.uf || prev.state || '',
            postal_code: cep,
          }));
          
          // Se a cidade foi preenchida, limpar a busca de cidade
          if (data.localidade) {
            setCitySearch('');
          }
        }
      } catch (error) {
        console.log('Erro ao buscar CEP:', error);
      } finally {
        setIsLoadingCEP(false);
      }
    }
  };

  const handleChange = (key: keyof CreateAddressData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    
    // Limpar erro do campo quando usuário digita
    if (validationErrors[key as string]) {
      setValidationErrors(prev => ({ ...prev, [key]: '' }));
    }

    // Se mudou estado, resetar cidade
    if (key === 'state') {
      setForm(prev => ({ ...prev, city: '' }));
      setCitySearch('');
    }

    // Aplicar máscara de CEP e buscar automaticamente quando completo
    if (key === 'postal_code') {
      const maskedValue = applyCEPMask(value as string);
      setForm(prev => ({ ...prev, [key]: maskedValue }));
      
      // Buscar CEP quando tiver 8 dígitos (formato completo: 00000-000)
      if (maskedValue.replace(/\D/g, '').length === 8) {
        fetchCEP(maskedValue);
      }
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Validações básicas
    if (!form.label?.trim()) errors.label = 'Nome é obrigatório';
    if (!form.street_address?.trim()) errors.street_address = 'Endereço é obrigatório';
    if (!form.city?.trim()) errors.city = 'Cidade é obrigatória';
    if (!form.state?.trim()) errors.state = 'Estado é obrigatório';
    if (!form.postal_code?.trim()) errors.postal_code = 'CEP é obrigatório';

    // Validações específicas
    if (form.street_address && form.street_address.trim().length < 5) {
      errors.street_address = 'Endereço deve ter pelo menos 5 caracteres';
    }

    if (form.postal_code && !validateCEP(form.postal_code)) {
      errors.postal_code = 'CEP inválido';
    }

    if (form.state && form.city) {
      const cities = CITIES_BY_STATE[form.state] || [];
      if (!cities.some(city => city.toLowerCase() === form.city?.toLowerCase())) {
        errors.city = 'Cidade não encontrada neste estado';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    if (!id) {
      setValidationErrors(prev => ({ ...prev, general: 'ID do endereço não encontrado.' }));
      return;
    }

    try {
      await updateAddress({
        addressId: id,
        updates: {
          label: form.label!,
          street_address: form.street_address!,
          address_line_2: form.address_line_2,
          city: form.city!,
          state: form.state!,
          postal_code: form.postal_code!,
          country: form.country || 'Brasil',
          address_type: form.address_type || 'SHIPPING',
          is_default: form.is_default || false,
        }
      });
      
      // Sucesso - voltar para lista
      router.back();
    } catch (error) {
      console.error('Erro ao atualizar endereço:', error);
      // Erro já é mostrado pelo updateError do hook
    }
  };

  const getFieldError = (field: string): string => {
    return validationErrors[field] || '';
  };

  const getFieldStyle = (field: string) => {
    const hasError = !!getFieldError(field);
    return `w-full mb-6 border px-4 py-4 rounded-xl text-base ${
      hasError 
        ? 'bg-error-50 border-error-300' 
        : 'bg-background-surface border-neutral-200'
    }`;
  };

  const filteredStates = searchStates(stateSearch);
  const filteredCities = searchCities(citySearch, form.state);

  if (isLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center bg-background">
          <ActivityIndicator size="large" color="#FFA368" />
          <Text className="text-text-secondary mt-4 text-lg">Carregando endereço...</Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout>
      <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 24 }}>
        <View className="flex-row items-center justify-center relative mb-8">
          <TouchableOpacity onPress={() => router.back()} className="absolute left-0">
            <Ionicons name="arrow-back" size={28} color="currentColor" />
          </TouchableOpacity>
          <Text className="text-3xl font-bold text-text-primary">Editar Endereço</Text>
        </View>

        {/* Erro geral */}
        {validationErrors.general && (
          <View className="mb-6 bg-error-50 p-5 rounded-xl border border-error-200">
            <Text className="text-error-700 text-center text-base">
              {validationErrors.general}
            </Text>
          </View>
        )}

        {/* Label */}
        <Text className="text-text-primary text-lg font-semibold mb-3">Nome</Text>
        <TextInput
          className={getFieldStyle('label')}
          placeholder="Ex: Casa, Trabalho, Faculdade..."
          placeholderTextColor="#9CA3AF"
          value={form.label}
          onChangeText={(val) => handleChange('label', val)}
        />
        {getFieldError('label') && (
          <Text className="text-error-600 text-base mb-3">{getFieldError('label')}</Text>
        )}

        {/* CEP */}
        <Text className="text-text-primary text-lg font-semibold mb-3">CEP</Text>
        <View className="relative">
          <TextInput
            className={getFieldStyle('postal_code')}
            placeholder="00000-000"
            placeholderTextColor="#9CA3AF"
            value={form.postal_code}
            onChangeText={(val) => handleChange('postal_code', val)}
            keyboardType="numeric"
            maxLength={9}
          />
          {isLoadingCEP && (
            <View className="absolute right-4 top-4">
              <Text className="text-text-muted text-sm">Buscando...</Text>
            </View>
          )}
        </View>
        {getFieldError('postal_code') && (
          <Text className="text-error-600 text-base mb-3">{getFieldError('postal_code')}</Text>
        )}

        {/* Endereço */}
        <Text className="text-text-primary text-lg font-semibold mb-3">Endereço</Text>
        <TextInput
          className={getFieldStyle('street_address')}
          placeholder="Rua, número, bairro..."
          placeholderTextColor="#9CA3AF"
          value={form.street_address}
          onChangeText={(val) => handleChange('street_address', val)}
        />
        {getFieldError('street_address') && (
          <Text className="text-error-600 text-base mb-3">{getFieldError('street_address')}</Text>
        )}

        {/* Complemento */}
        <Text className="text-text-primary text-lg font-semibold mb-3">Complemento (opcional)</Text>
        <TextInput
          className="w-full bg-background-surface mb-6 border border-neutral-200 px-4 py-4 rounded-xl text-base"
          placeholder="Apartamento, sala, andar..."
          placeholderTextColor="#9CA3AF"
          value={form.address_line_2}
          onChangeText={(val) => handleChange('address_line_2', val)}
        />

        {/* Estado */}
        <Text className="text-text-primary text-lg font-semibold mb-3">Estado</Text>
        <TouchableOpacity
          className={getFieldStyle('state')}
          onPress={() => setShowStatePicker(true)}
        >
          <View className="flex-row items-center justify-between">
            <Text className={form.state ? 'text-text-primary text-base' : 'text-text-muted text-base'}>
              {form.state || 'Selecione o Estado'}
            </Text>
            <Ionicons name="chevron-down" size={24} color="currentColor" />
          </View>
        </TouchableOpacity>
        {getFieldError('state') && (
          <Text className="text-error-600 text-base mb-3">{getFieldError('state')}</Text>
        )}

        {/* Cidade */}
        <Text className="text-text-primary text-lg font-semibold mb-3">Cidade</Text>
        <TouchableOpacity
          className={getFieldStyle('city')}
          onPress={() => form.state ? setShowCityPicker(true) : null}
          disabled={!form.state}
        >
          <View className="flex-row items-center justify-between">
            <Text className={form.city ? 'text-text-primary text-base' : 'text-text-muted text-base'}>
              {form.city || (form.state ? 'Selecione a Cidade' : 'Selecione o Estado primeiro')}
            </Text>
            <Ionicons name="chevron-down" size={24} color="currentColor" />
          </View>
        </TouchableOpacity>
        {getFieldError('city') && (
          <Text className="text-error-600 text-base mb-3">{getFieldError('city')}</Text>
        )}

        {/* País */}
        <Text className="text-text-primary text-lg font-semibold mb-3">País</Text>
        <TextInput
          className="w-full bg-background-surface mb-6 border border-neutral-200 px-4 py-4 rounded-xl text-base"
          placeholder="País"
          placeholderTextColor="#9CA3AF"
          value={form.country}
          onChangeText={(val) => handleChange('country', val)}
        />

        {/* Switch para endereço padrão */}
        <TouchableOpacity 
          onPress={() => handleChange('is_default', !form.is_default)}
          className="flex-row items-center justify-between bg-background-surface px-6 py-5 rounded-xl mb-8 border border-neutral-200"
        >
          <Text className="text-text-primary font-semibold text-lg">Definir como endereço padrão</Text>
          <View className={`w-8 h-8 rounded-full border-2 ${form.is_default ? 'bg-brand-400 border-brand-400' : 'border-neutral-300'} items-center justify-center`}>
            {form.is_default && (
              <Ionicons name="checkmark" size={20} color="white" />
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSave}
          disabled={isUpdating}
          className={`${isUpdating ? 'bg-neutral-400' : 'bg-brand-400'} py-5 rounded-full items-center mt-4`}
        >
          <Text className="text-text-inverted font-bold text-lg">
            {isUpdating ? 'Salvando...' : 'Salvar Alterações'}
          </Text>
        </TouchableOpacity>

        {/* Mostrar erro se houver */}
        {updateError && (
          <View className="mt-6 bg-error-50 p-5 rounded-xl border border-error-200">
            <Text className="text-error-700 text-center text-base">
              {updateError instanceof Error ? updateError.message : 'Erro ao atualizar endereço'}
            </Text>
          </View>
        )}

        {/* Modal de seleção de estado com busca */}
        {showStatePicker && (
          <View className="absolute inset-0 bg-background-overlay justify-center items-center px-8">
            <View className="bg-background-surface rounded-3xl p-8 w-full max-w-md">
              <Text className="text-text-primary text-2xl font-bold text-center mb-6">
                Selecione o Estado
              </Text>
              
              {/* Campo de busca */}
              <TextInput
                className="w-full bg-background-surface border border-neutral-200 px-4 py-3 rounded-xl text-base mb-4"
                placeholder="Digite para buscar (ex: RIO, SP, São Paulo)..."
                placeholderTextColor="#9CA3AF"
                value={stateSearch}
                onChangeText={setStateSearch}
              />
              
              <ScrollView 
                showsVerticalScrollIndicator={true}
                nestedScrollEnabled={true}
                style={{ maxHeight: 400 }}
              >
                {filteredStates.map((state) => (
                  <TouchableOpacity
                    key={state.code}
                    className="py-4 px-5 border-b border-neutral-200"
                    onPress={() => {
                      handleChange('state', state.code);
                      setShowStatePicker(false);
                      setStateSearch('');
                    }}
                  >
                    <Text className="text-text-primary text-lg">
                      {state.code} - {state.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              
              <TouchableOpacity
                className="mt-6 bg-neutral-100 py-4 rounded-xl items-center"
                onPress={() => {
                  setShowStatePicker(false);
                  setStateSearch('');
                }}
              >
                <Text className="text-text-secondary font-semibold text-lg">Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Modal de seleção de cidade com busca */}
        {showCityPicker && (
          <View className="absolute inset-0 bg-background-overlay justify-center items-center px-8">
            <View className="bg-background-surface rounded-3xl p-8 w-full max-w-md max-h-[80vh]">
              <Text className="text-text-primary text-2xl font-bold text-center mb-6">
                Selecione a Cidade
              </Text>
              
              {/* Campo de busca */}
              <TextInput
                className="w-full bg-background-surface border border-neutral-200 px-4 py-3 rounded-xl text-base mb-4"
                placeholder="Digite para buscar (ex: São Paulo, Campinas)..."
                placeholderTextColor="#9CA3AF"
                value={citySearch}
                onChangeText={setCitySearch}
              />
              
              <ScrollView className="max-h-96" showsVerticalScrollIndicator={false}>
                {filteredCities.map((city) => (
                  <TouchableOpacity
                    key={city}
                    className="py-4 px-5 border-b border-neutral-200"
                    onPress={() => {
                      handleChange('city', city);
                      setShowCityPicker(false);
                      setCitySearch('');
                    }}
                  >
                    <Text className="text-text-primary text-lg">{city}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              
              <TouchableOpacity
                className="mt-6 bg-neutral-100 py-4 rounded-xl items-center"
                onPress={() => {
                  setShowCityPicker(false);
                  setCitySearch('');
                }}
              >
                <Text className="text-text-secondary font-semibold text-lg">Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeLayout>
  );
}
