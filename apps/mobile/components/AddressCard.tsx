import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Address } from '../mock/types/user';

interface AddressCardProps {
  address: Address;
  onEdit?: (address: Address) => void;
  onDelete?: (addressId: string) => void;
  onSetDefault?: (addressId: string) => void;
}

export const AddressCard: React.FC<AddressCardProps> = ({
  address,
  onEdit,
  onDelete,
  onSetDefault,
}) => {
  const router = useRouter();

  const handleEdit = () => {
    if (onEdit) {
      onEdit(address);
    } else {
      router.push(`/user/addresses/edit/${address.id}`);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Endereço',
      'Tem certeza que deseja excluir este endereço?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            if (onDelete) {
              onDelete(address.id);
            }
          },
        },
      ]
    );
  };

  const handleSetDefault = () => {
    if (onSetDefault && !address.isDefault) {
      onSetDefault(address.id);
    }
  };

  const getLabelIcon = (label: string) => {
    switch (label.toLowerCase()) {
      case 'casa':
        return 'home-outline';
      case 'trabalho':
        return 'business-outline';
      case 'mãe':
      case 'pai':
      case 'família':
        return 'people-outline';
      default:
        return 'location-outline';
    }
  };

  const getLabelColor = (label: string) => {
    switch (label.toLowerCase()) {
      case 'casa':
        return 'bg-green-100 text-green-800';
      case 'trabalho':
        return 'bg-blue-100 text-blue-800';
      case 'mãe':
      case 'pai':
      case 'família':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <View className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <View className={`p-2 rounded-full ${getLabelColor(address.label)} mr-3`}>
            <Ionicons name={getLabelIcon(address.label) as any} size={16} />
          </View>
          <View>
            <Text className="text-primary font-semibold text-base">{address.label}</Text>
            {address.isDefault && (
              <Text className="text-green-600 text-xs font-medium">Endereço Padrão</Text>
            )}
          </View>
        </View>
        
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={handleEdit}
            className="p-2 mr-2"
          >
            <Ionicons name="create-outline" size={18} color="#7A8450" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            className="p-2"
          >
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Informações do endereço */}
      <View className="mb-4">
        <Text className="text-primary font-medium text-base mb-1">
          {address.recipientName}
        </Text>
        <Text className="text-gray-600 text-sm leading-5">
          {address.street}
        </Text>
        <Text className="text-gray-600 text-sm">
          {address.city}, {address.state} - {address.zipCode}
        </Text>
        <Text className="text-gray-600 text-sm">
          {address.country}
        </Text>
        {address.phone && (
          <Text className="text-gray-600 text-sm mt-1">
            📞 {address.phone}
          </Text>
        )}
        {address.instructions && (
          <Text className="text-gray-500 text-xs mt-2 italic">
            {address.instructions}
          </Text>
        )}
      </View>

      {/* Ações */}
      <View className="flex-row items-center justify-between border-t border-gray-100 pt-3">
        <TouchableOpacity
          onPress={handleEdit}
          className="flex-row items-center"
        >
          <Ionicons name="create-outline" size={16} color="#7A8450" />
          <Text className="text-primary text-sm font-medium ml-2">Editar</Text>
        </TouchableOpacity>

        {!address.isDefault && (
          <TouchableOpacity
            onPress={handleSetDefault}
            className="flex-row items-center bg-primary-light px-4 py-2 rounded-full"
          >
            <Ionicons name="checkmark-circle-outline" size={16} color="white" />
            <Text className="text-white text-sm font-medium ml-2">Tornar Padrão</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}; 