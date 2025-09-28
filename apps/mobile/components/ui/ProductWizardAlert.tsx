// =====================================================
// PRODUCT WIZARD ALERT - COMPONENTE REUTILIZÁVEL
// =====================================================

import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';

interface ProductWizardAlertProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  type?: 'warning' | 'error' | 'info' | 'success';
}

export function ProductWizardAlert({
  visible,
  title,
  message,
  confirmText = 'OK',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
  type = 'info'
}: ProductWizardAlertProps) {
  const getTypeStyles = () => {
    switch (type) {
      case 'warning':
        return {
          icon: '⚠️',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          iconColor: 'text-yellow-600',
          titleColor: 'text-yellow-800',
          messageColor: 'text-yellow-700',
          confirmBg: 'bg-yellow-500',
          confirmText: 'text-white'
        };
      case 'error':
        return {
          icon: '❌',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          iconColor: 'text-red-600',
          titleColor: 'text-red-800',
          messageColor: 'text-red-700',
          confirmBg: 'bg-red-500',
          confirmText: 'text-white'
        };
      case 'success':
        return {
          icon: '✅',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          iconColor: 'text-green-600',
          titleColor: 'text-green-800',
          messageColor: 'text-green-700',
          confirmBg: 'bg-green-500',
          confirmText: 'text-white'
        };
      default: // info
        return {
          icon: 'ℹ️',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          iconColor: 'text-blue-600',
          titleColor: 'text-blue-800',
          messageColor: 'text-blue-700',
          confirmBg: 'bg-blue-500',
          confirmText: 'text-white'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 bg-black/50 justify-center items-center p-4">
        <View className={`${styles.bgColor} ${styles.borderColor} border-2 rounded-xl p-6 w-full max-w-sm`}>
          {/* Ícone e Título */}
          <View className="flex-row items-center mb-4">
            <Text className={`text-2xl mr-3 ${styles.iconColor}`}>
              {styles.icon}
            </Text>
            <Text className={`text-lg font-bold flex-1 ${styles.titleColor}`}>
              {title}
            </Text>
          </View>

          {/* Mensagem */}
          <Text className={`text-sm mb-6 ${styles.messageColor}`}>
            {message}
          </Text>

          {/* Botões */}
          <View className="flex-row space-x-3">
            {onCancel && (
              <TouchableOpacity
                onPress={onCancel}
                className="flex-1 bg-gray-200 py-3 rounded-lg"
              >
                <Text className="text-gray-700 font-medium text-center">
                  {cancelText}
                </Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              onPress={onConfirm}
              className={`flex-1 ${styles.confirmBg} py-3 rounded-lg`}
            >
              <Text className={`${styles.confirmText} font-medium text-center`}>
                {confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
