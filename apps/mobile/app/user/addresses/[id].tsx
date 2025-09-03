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

export default function EditAddressPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addresses, updateAddress, isUpdating, updateError } = useAddresses();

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

  const [isLoading, setIsLoading] = useState(true);
  const [validationError, setValidationError] = useState<string>('');

  // Carregar dados do endereço para edição
  useEffect(() => {
    if (addresses && id) {
      const address = addresses.find(addr => addr.id === id);
      if (address) {
        setForm({
          label: address.label,
          street_address: address.street_address,
          address_line_2: address.address_line_2 || '',
          city: address.city,
          state: address.state,
          postal_code: address.postal_code,
          country: address.country,
          address_type: address.address_type,
          is_default: address.is_default,
        });
      }
      setIsLoading(false);
    }
  }, [addresses, id]);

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

    if (!id) {
      setValidationError('ID do endereço não encontrado.');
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

  if (isLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center bg-background">
          <ActivityIndicator size="large" color="#FFA368" />
          <Text className="text-text-secondary mt-4">Carregando endereço...</Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout>
      <ScrollView className="flex-1 bg-background" contentContainerStyle={{ padding: 20 }}>
        <View className="flex-row items-center justify-center relative mb-6">
          <TouchableOpacity onPress={() => router.back()} className="absolute left-0">
            <Ionicons name="arrow-back" size={24} color="currentColor" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-text-primary">Editar Endereço</Text>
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
          disabled={isUpdating}
          className={`${isUpdating ? 'bg-neutral-400' : 'bg-brand-400'} py-4 rounded-full items-center mt-2`}
        >
          <Text className="text-text-inverted font-bold text-base">
            {isUpdating ? 'Salvando...' : 'Salvar Alterações'}
          </Text>
        </TouchableOpacity>
        
        {/* Mostrar erro se houver */}
        {updateError && (
          <View className="mt-4 bg-error-50 p-4 rounded-lg border border-error-200">
            <Text className="text-error-700 text-center text-sm">
              {updateError instanceof Error ? updateError.message : 'Erro ao atualizar endereço'}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeLayout>
  );
}
