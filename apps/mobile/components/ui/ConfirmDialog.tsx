import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomModal } from './Modal';

interface ConfirmDialogProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  type?: 'danger' | 'warning' | 'info';
}

export function ConfirmDialog({ 
  visible, 
  onClose, 
  title, 
  message, 
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  type = 'danger'
}: ConfirmDialogProps) {
  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return {
          icon: 'warning' as const,
          iconColor: '#EF4444',
          bgColor: 'bg-error-50',
          borderColor: 'border-error-200',
          textColor: 'text-error-800',
          confirmButtonColor: 'bg-error-500',
          confirmButtonHover: 'bg-error-600'
        };
      case 'warning':
        return {
          icon: 'alert-circle' as const,
          iconColor: '#F59E0B',
          bgColor: 'bg-warning-50',
          borderColor: 'border-warning-200',
          textColor: 'text-warning-800',
          confirmButtonColor: 'bg-warning-500',
          confirmButtonHover: 'bg-warning-600'
        };
      default:
        return {
          icon: 'information-circle' as const,
          iconColor: '#3B82F6',
          bgColor: 'bg-info-50',
          borderColor: 'border-info-200',
          textColor: 'text-info-800',
          confirmButtonColor: 'bg-info-500',
          confirmButtonHover: 'bg-info-600'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <CustomModal visible={visible} onClose={onClose} showCloseButton={false}>
      <View className={`${styles.bgColor} ${styles.borderColor} border rounded-xl p-4 mb-6`}>
        <View className="flex-row items-center mb-3">
          <Ionicons name={styles.icon} size={24} color={styles.iconColor} />
          <Text className={`text-lg font-semibold ${styles.textColor} ml-2`}>
            {title}
          </Text>
        </View>
        <Text className={`${styles.textColor} text-base`}>
          {message}
        </Text>
      </View>
      
      <View className="flex-row space-x-3">
        <TouchableOpacity
          onPress={onClose}
          className="flex-1 bg-neutral-200 px-6 py-3 rounded-xl"
        >
          <Text className="text-neutral-700 font-semibold text-center">
            {cancelText}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={onConfirm}
          className={`flex-1 ${styles.confirmButtonColor} px-6 py-3 rounded-xl`}
        >
          <Text className="text-white font-semibold text-center">
            {confirmText}
          </Text>
        </TouchableOpacity>
      </View>
    </CustomModal>
  );
}
