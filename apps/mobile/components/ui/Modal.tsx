import React from 'react';
import { View, Text, TouchableOpacity, Modal as RNModal, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CustomModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
}

export function CustomModal({ 
  visible, 
  onClose, 
  title, 
  children, 
  showCloseButton = true 
}: CustomModalProps) {
  return (
    <RNModal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 justify-center items-center bg-background-overlay">
          <TouchableWithoutFeedback onPress={() => {}}>
            <View className="bg-background-surface rounded-2xl p-6 w-11/12 max-w-md shadow-lg">
              {title && (
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="text-xl font-bold text-text-primary">
                    {title}
                  </Text>
                  {showCloseButton && (
                    <TouchableOpacity
                      onPress={onClose}
                      className="p-1"
                    >
                      <Ionicons name="close" size={24} color="#737373" />
                    </TouchableOpacity>
                  )}
                </View>
              )}
              {children}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
}
