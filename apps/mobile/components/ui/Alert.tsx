import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CustomModal } from './Modal';

interface AlertProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  confirmText?: string;
  onConfirm?: () => void;
}

export function Alert({ 
  visible, 
  onClose, 
  title, 
  message, 
  type = 'info',
  confirmText = 'OK',
  onConfirm
}: AlertProps) {
  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          icon: 'checkmark-circle' as const,
          iconColor: '#10B981',
          bgColor: 'bg-success-50',
          borderColor: 'border-success-200',
          textColor: 'text-success-800'
        };
      case 'error':
        return {
          icon: 'close-circle' as const,
          iconColor: '#EF4444',
          bgColor: 'bg-error-50',
          borderColor: 'border-error-200',
          textColor: 'text-error-800'
        };
      case 'warning':
        return {
          icon: 'warning' as const,
          iconColor: '#F59E0B',
          bgColor: 'bg-warning-50',
          borderColor: 'border-warning-200',
          textColor: 'text-warning-800'
        };
      default:
        return {
          icon: 'information-circle' as const,
          iconColor: '#3B82F6',
          bgColor: 'bg-info-50',
          borderColor: 'border-info-200',
          textColor: 'text-info-800'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <CustomModal visible={visible} onClose={onClose} showCloseButton={false}>
      <View className={`${styles.bgColor} ${styles.borderColor} border rounded-xl p-4 mb-4`}>
        <View className="flex-row items-center mb-2">
          <Ionicons name={styles.icon} size={24} color={styles.iconColor} />
          <Text className={`text-lg font-semibold ${styles.textColor} ml-2`}>
            {title}
          </Text>
        </View>
        <Text className={`${styles.textColor} text-base`}>
          {message}
        </Text>
      </View>
      
      <TouchableOpacity
        onPress={onConfirm || onClose}
        className="bg-cta px-6 py-3 rounded-xl"
      >
        <Text className="text-cta-contrast font-semibold text-center">
          {confirmText}
        </Text>
      </TouchableOpacity>
    </CustomModal>
  );
}
