import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface AuthRequiredModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  actionText?: string;
}

export const AuthRequiredModal: React.FC<AuthRequiredModalProps> = ({
  visible,
  onClose,
  title = "Login Necessário",
  message = "Para continuar, você precisa fazer login ou criar uma conta.",
  actionText = "Fazer Login"
}) => {
  const router = useRouter();

  const handleLogin = () => {
    onClose();
    router.push('/login');
  };

  const handleSignup = () => {
    onClose();
    router.push('/signup-type');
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
            <View className="w-16 h-16 bg-brand-50 rounded-full items-center justify-center mb-3">
              <Ionicons name="lock-closed-outline" size={32} color="#7A8450" />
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
              onPress={handleLogin}
              className="bg-brand-500 py-4 rounded-xl items-center"
            >
              <Text className="text-white font-semibold text-base">
                {actionText}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSignup}
              className="border border-brand-500 py-4 rounded-xl items-center"
            >
              <Text className="text-brand-500 font-semibold text-base">
                Criar Conta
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
