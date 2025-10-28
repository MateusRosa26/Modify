import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface SellerBlockedModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

export const SellerBlockedModal: React.FC<SellerBlockedModalProps> = ({
  visible,
  onClose,
  title = "🏪 Acesso Restrito para Vendedores",
  message = "Como vendedor, você não pode usar o carrinho de compras. Use o dashboard para gerenciar seus produtos e vendas."
}) => {
  const router = useRouter();

  const handleGoToDashboard = () => {
    onClose();
    router.push('/seller-dashboard');
  };

  const handleGoToHome = () => {
    onClose();
    router.push('/home');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
          {/* Ícone */}
          <View className="items-center mb-4">
            <View className="w-16 h-16 bg-orange-50 rounded-full items-center justify-center mb-3">
              <Ionicons name="storefront-outline" size={32} color="#F97316" />
            </View>
          </View>

          {/* Título */}
          <Text className="text-xl font-bold text-text-primary text-center mb-2">
            {title}
          </Text>

          {/* Mensagem */}
          <Text className="text-text-muted text-center mb-6 leading-5">
            {message}
          </Text>

          {/* Botões */}
          <View className="space-y-3">
            <TouchableOpacity
              onPress={handleGoToDashboard}
              className="bg-orange-500 py-4 rounded-xl items-center"
            >
              <Text className="text-white font-semibold text-base">
                Ir para Dashboard
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleGoToHome}
              className="border border-orange-500 py-4 rounded-xl items-center"
            >
              <Text className="text-orange-500 font-semibold text-base">
                Ir para Home
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onClose}
              className="py-3 items-center"
            >
              <Text className="text-text-muted font-medium text-base">
                Cancelar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
