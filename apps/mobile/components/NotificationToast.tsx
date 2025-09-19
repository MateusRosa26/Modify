import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { Ionicons } from '@expo/vector-icons';

interface NotificationToastProps {
  visible: boolean;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
  onClose: () => void;
  duration?: number;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  visible,
  type,
  title,
  message,
  onClose,
  duration = 4000,
}) => {
  const translateY = React.useRef(new Animated.Value(-100)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Mostrar notificação
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto-hide após duration
      const timer = setTimeout(() => {
        hideNotification();
      }, duration);

      return () => clearTimeout(timer);
    } else {
      hideNotification();
    }
  }, [visible]);

  const hideNotification = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const getNotificationStyles = () => {
    switch (type) {
      case 'success':
        return {
          bgColor: 'bg-success-500',
          iconColor: 'text-white',
          iconName: 'checkmark-circle' as const,
          borderColor: 'border-success-600',
        };
      case 'error':
        return {
          bgColor: 'bg-error-500',
          iconColor: 'text-white',
          iconName: 'close-circle' as const,
          borderColor: 'border-error-600',
        };
      case 'info':
        return {
          bgColor: 'bg-info-500',
          iconColor: 'text-white',
          iconName: 'information-circle' as const,
          borderColor: 'border-info-600',
        };
      default:
        return {
          bgColor: 'bg-neutral-500',
          iconColor: 'text-white',
          iconName: 'information-circle' as const,
          borderColor: 'border-neutral-600',
        };
    }
  };

  if (!visible) return null;

  const styles = getNotificationStyles();

  return (
    <Animated.View
      style={{
        transform: [{ translateY }],
        opacity,
      }}
      className="absolute top-12 left-4 right-4 z-50"
    >
      <View
        className={`${styles.bgColor} ${styles.borderColor} border rounded-xl p-4 shadow-lg`}
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <View className="flex-row items-start">
          <View className="mr-3">
            <Ionicons
              name={styles.iconName}
              size={24}
              color="white"
            />
          </View>
          
          <View className="flex-1">
            <Text className="text-white font-semibold text-base mb-1">
              {title}
            </Text>
            <Text className="text-white text-sm opacity-90">
              {message}
            </Text>
          </View>
          
          <TouchableOpacity
            onPress={hideNotification}
            className="ml-2 p-1"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons
              name="close"
              size={20}
              color="white"
            />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};
