import React, { useEffect, useRef } from 'react';
import { View, Text, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming,
  runOnJS 
} from 'react-native-reanimated';

interface ToastProps {
  visible: boolean;
  message: string;
  type: 'success' | 'error' | 'info';
  onHide: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({
  visible,
  message,
  type,
  onHide,
  duration = 3000
}) => {
  const translateY = useSharedValue(-100);
  const opacity = useSharedValue(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Animated styles
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  useEffect(() => {
    if (visible) {
      // Show animation
      translateY.value = withTiming(0, { duration: 300 });
      opacity.value = withTiming(1, { duration: 300 });

      // Auto hide
      timerRef.current = setTimeout(() => {
        hideToast();
      }, duration);

      return () => {
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }
      };
    }
  }, [visible]);

  const hideToast = () => {
    translateY.value = withTiming(-100, { duration: 300 });
    opacity.value = withTiming(0, { duration: 300 }, () => {
      runOnJS(onHide)();
    });
  };

  if (!visible) return null;

  const getToastStyle = () => {
    switch (type) {
      case 'success':
        return {
          backgroundColor: '#10B981', // success-500 do tailwind.config.js
          icon: 'checkmark-circle' as const,
          iconColor: '#FFFFFF', // text-inverted do tailwind.config.js
        };
      case 'error':
        return {
          backgroundColor: '#EF4444', // error-500 do tailwind.config.js
          icon: 'close-circle' as const,
          iconColor: '#FFFFFF', // text-inverted do tailwind.config.js
        };
      case 'info':
        return {
          backgroundColor: '#3B82F6', // info-500 do tailwind.config.js
          icon: 'information-circle' as const,
          iconColor: '#FFFFFF', // text-inverted do tailwind.config.js
        };
      default:
        return {
          backgroundColor: '#737373', // neutral-500 do tailwind.config.js
          icon: 'information-circle' as const,
          iconColor: '#FFFFFF', // text-inverted do tailwind.config.js
        };
    }
  };

  const toastStyle = getToastStyle();

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: 50,
          left: 16,
          right: 16,
          zIndex: 9999,
        },
        animatedStyle
      ]}
    >
      <View
        style={{
          backgroundColor: toastStyle.backgroundColor,
          borderRadius: 12,
          padding: 16,
          flexDirection: 'row',
          alignItems: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons
          name={toastStyle.icon}
          size={20}
          color={toastStyle.iconColor}
        />
        <Text
          style={{
            color: '#FFFFFF', // text-inverted do tailwind.config.js
            fontSize: 16,
            fontWeight: '500',
            marginLeft: 12,
            flex: 1,
          }}
        >
          {message}
        </Text>
      </View>
    </Animated.View>
  );
};
