import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width: screenWidth } = Dimensions.get('window');
const isSmallScreen = screenWidth < 375;

interface NotificationToastProps {
  visible: boolean;
  type: 'success' | 'warning' | 'error';
  message: string;
  onClose: () => void;
  duration?: number;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  visible,
  type,
  message,
  onClose,
  duration = 3000
}) => {
  useEffect(() => {
    if (visible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible, duration, onClose]);

  if (!visible) return null;

  const getColors = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-100',
          border: 'border-green-200',
          text: 'text-green-800',
          icon: 'checkmark-circle',
          iconColor: '#10B981'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-100',
          border: 'border-yellow-200',
          text: 'text-yellow-800',
          icon: 'warning',
          iconColor: '#F59E0B'
        };
      case 'error':
        return {
          bg: 'bg-red-100',
          border: 'border-red-200',
          text: 'text-red-800',
          icon: 'close-circle',
          iconColor: '#EF4444'
        };
    }
  };

  const colors = getColors();

  return (
    <View 
      className={`absolute top-16 left-4 right-4 z-50 rounded-lg p-4 flex-row items-center ${colors.bg} border ${colors.border}`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
      }}
    >
      <Ionicons 
        name={colors.icon as any}
        size={24}
        color={colors.iconColor}
      />
      <Text 
        className={`ml-3 flex-1 font-medium ${colors.text}`}
        style={{ fontSize: isSmallScreen ? 14 : 16 }}
      >
        {message}
      </Text>
      <TouchableOpacity
        onPress={onClose}
        className="ml-2"
      >
        <Ionicons 
          name="close" 
          size={20} 
          color={colors.iconColor}
        />
      </TouchableOpacity>
    </View>
  );
};