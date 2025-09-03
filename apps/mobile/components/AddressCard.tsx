import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Address } from '../hooks/use-addresses-supabase';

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
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const handleEdit = () => {
    if (onEdit) {
      onEdit(address);
    } else {
      router.push(`/user/addresses/${address.id}`);
    }
  };

  const handleDelete = () => {
    setDeleteModalVisible(true);
  };

  const confirmDelete = () => {
    if (onDelete) {
      onDelete(address.id);
    }
    setDeleteModalVisible(false);
  };

  const handleSetDefault = () => {
    if (onSetDefault && !address.is_default) {
      onSetDefault(address.id);
    }
  };

  const getLabelIcon = (label: string) => {
    switch (label?.toLowerCase()) {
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
    switch (label?.toLowerCase()) {
      case 'casa':
        return 'bg-success-100 text-success-800';
      case 'trabalho':
        return 'bg-info-100 text-info-800';
      case 'mãe':
      case 'pai':
      case 'família':
        return 'bg-secondary text-text-inverted';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  return (
    <>
      <View className="bg-background-surface rounded-xl p-4 mb-4 shadow-sm border border-neutral-200">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <View className={`p-2 rounded-full ${getLabelColor(address.label || '')} mr-3`}>
              <Ionicons name={getLabelIcon(address.label || '') as any} size={16} />
            </View>
            <View>
              <Text className="text-text-primary font-semibold text-base">{address.label || 'Endereço'}</Text>
              {address.is_default && (
                <Text className="text-success-600 text-xs font-medium">Endereço Padrão</Text>
              )}
            </View>
          </View>
          
          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={handleEdit}
              className="p-2 mr-2"
            >
              <Ionicons name="create-outline" size={18} color="currentColor" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleDelete}
              className="p-2"
            >
              <Ionicons name="trash-outline" size={18} color="currentColor" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Informações do endereço */}
        <View className="mb-4">
          <Text className="text-text-primary font-medium text-base mb-1">
            {address.label || 'Endereço'}
          </Text>
          <Text className="text-text-secondary text-sm leading-5">
            {address.street_address}
          </Text>
          {address.address_line_2 && (
            <Text className="text-text-secondary text-sm">
              {address.address_line_2}
            </Text>
          )}
          <Text className="text-text-secondary text-sm">
            {address.city}, {address.state} - {address.postal_code}
          </Text>
          <Text className="text-text-secondary text-sm">
            {address.country}
          </Text>
        </View>

        {/* Ações */}
        <View className="flex-row items-center justify-between border-t border-neutral-200 pt-3">
          <TouchableOpacity
            onPress={handleEdit}
            className="flex-row items-center"
          >
            <Ionicons name="create-outline" size={16} color="currentColor" />
            <Text className="text-brand-400 text-sm font-medium ml-2">Editar</Text>
          </TouchableOpacity>

          {!address.is_default && (
            <TouchableOpacity
              onPress={handleSetDefault}
              className="flex-row items-center bg-brand-400 px-4 py-2 rounded-full"
            >
              <Ionicons name="checkmark-circle-outline" size={16} color="white" />
              <Text className="text-text-inverted text-sm font-medium ml-2">Tornar Padrão</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Modal de confirmação de exclusão */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <Pressable 
          className="flex-1 bg-background-overlay justify-center items-center px-6"
          onPress={() => setDeleteModalVisible(false)}
        >
          <Pressable 
            className="bg-background-surface rounded-2xl p-6 w-full max-w-sm"
            onPress={(e) => e.stopPropagation()}
          >
            {/* Ícone de exclusão */}
            <View className="items-center mb-4">
              <View className="w-16 h-16 bg-error-100 rounded-full items-center justify-center mb-3">
                <Ionicons name="trash-outline" size={32} color="#EF4444" />
              </View>
              <Text className="text-text-primary text-xl font-bold text-center">
                Excluir Endereço
              </Text>
            </View>

            {/* Mensagem */}
            <Text className="text-text-secondary text-center mb-6 leading-5">
              Tem certeza que deseja excluir o endereço "{address.label || 'Endereço'}"? Esta ação não pode ser desfeita.
            </Text>

            {/* Botões */}
            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={() => setDeleteModalVisible(false)}
                className="flex-1 bg-neutral-100 py-3 rounded-xl items-center"
              >
                <Text className="text-text-secondary font-medium">Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={confirmDelete}
                className="flex-1 bg-error-500 py-3 rounded-xl items-center"
              >
                <Text className="text-text-inverted font-medium">Excluir</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}; 