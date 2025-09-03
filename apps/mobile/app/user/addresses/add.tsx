import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAddresses, CreateAddressData } from '../../../hooks/use-addresses-supabase';
import { SafeLayout } from '../../../components/SafeLayout';

export default function AddAddressPage() {
  const router = useRouter();
  const { createAddress, isCreating, createError } = useAddresses();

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

  const [validationError, setValidationError] = useState<string>('');

  const handleChange = (key: keyof CreateAddressData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Limpar erro de validação quando usuário digita
    if (validationError) setValidationError('');
  };

  const handleSave = async () => {
    if (!form.label || !form.street_address || !form.city || !form.state || !form.postal_code) {
      setValidationError('Preencha Label, Endereço, Cidade, Estado e CEP.');
      return;
    }

    try {
      await createAddress({
        label: form.label!,
        street_address: form.street_address!,
        address_line_2: form.address_line_2,
        city: form.city!,
        state: form.state!,
        postal_code: form.postal_code!,
        country: form.country || 'Brasil',
        address_type: form.address_type || 'SHIPPING',
        is_default: form.is_default || false,
      });
      
              // Redirecionar imediatamente para lista de endereços
        router.back();
    } catch (error) {
      console.error('Erro ao salvar endereço:', error);
      // Erro já é mostrado pelo createError do hook
    }
  };

  return (
    <SafeLayout>
      <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 20 }}>
        <View className="flex-row items-center justify-center relative mb-6">
          <TouchableOpacity onPress={() => router.back()} className="absolute left-0">
            <Ionicons name="arrow-back" size={24} color="currentColor" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-text-primary">Novo Endereço</Text>
        </View>

        {/* Erro de validação */}
        {validationError && (
          <View className="mb-4 bg-error-50 p-4 rounded-lg border border-error-200">
            <Text className="text-error-700 text-center text-sm">
              {validationError}
            </Text>
          </View>
        )}

        {[
          { key: 'label', placeholder: 'Etiqueta (Casa, Trabalho...)' },
          { key: 'street_address', placeholder: 'Rua, número' },
          { key: 'address_line_2', placeholder: 'Complemento (opcional)' },
          { key: 'city', placeholder: 'Cidade' },
          { key: 'state', placeholder: 'Estado' },
          { key: 'postal_code', placeholder: 'CEP' },
          { key: 'country', placeholder: 'País' },
        ].map((field) => (
          <TextInput
            key={field.key}
            className="w-full bg-background-surface mb-4 border border-neutral-200 px-3 py-3 rounded-lg"
            placeholder={field.placeholder}
            value={(form as any)[field.key] as string}
            onChangeText={(val) => handleChange(field.key as keyof CreateAddressData, val)}
          />
        ))}

        {/* Switch para endereço padrão */}
        <TouchableOpacity 
          onPress={() => handleChange('is_default', !form.is_default)}
          className="flex-row items-center justify-between bg-background-surface px-4 py-4 rounded-lg mb-4 border border-neutral-200"
        >
          <Text className="text-text-primary font-medium">Definir como endereço padrão</Text>
          <View className={`w-6 h-6 rounded border-2 ${form.is_default ? 'bg-brand-400 border-brand-400' : 'border-neutral-300'} items-center justify-center`}>
            {form.is_default && (
              <Ionicons name="checkmark" size={16} color="white" />
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSave}
          disabled={isCreating}
          className={`${isCreating ? 'bg-neutral-400' : 'bg-brand-400'} py-4 rounded-full items-center mt-2`}
        >
          <Text className="text-text-inverted font-bold text-base">
            {isCreating ? 'Salvando...' : 'Salvar Endereço'}
          </Text>
        </TouchableOpacity>
        
        {/* Mostrar erro se houver */}
        {createError && (
          <View className="mt-4 bg-error-50 p-4 rounded-lg border border-error-200">
            <Text className="text-error-700 text-center text-sm">
              {createError instanceof Error ? createError.message : 'Erro ao salvar endereço'}
            </Text>
          </View>
        )}
      </ScrollView>

      
    </SafeLayout>
  );
} 