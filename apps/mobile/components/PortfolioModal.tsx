import React from 'react';
import { Modal, View, Image, TouchableOpacity, Text } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  imageUri?: string;
  onClose: () => void;
  onSeeAll?: () => void;
}

export const PortfolioModal: React.FC<Props> = ({ visible, imageUri, onClose, onSeeAll }) => {
  if (!imageUri) return null;
  let startY = 0;
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View className="flex-1 bg-black/60 justify-center items-center px-4">
        <View
          className="bg-white rounded-xl p-2 w-full max-h-[90%]"
          onStartShouldSetResponder={() => true}
          onResponderGrant={(e) => { startY = e.nativeEvent.pageY; }}
          onResponderMove={(e) => { if (e.nativeEvent.pageY - startY > 120) onClose(); }}
        >
          {/* Close button */}
          <TouchableOpacity onPress={onClose} className="self-end p-2">
            <FontAwesome name="close" size={22} color="#374151" />
          </TouchableOpacity>
          {/* Image */}
          <Image source={{ uri: imageUri }} className="w-full aspect-video rounded-lg" resizeMode="contain" />
          {/* Actions */}
          <View className="flex-row mt-4 px-2">
            <TouchableOpacity
              onPress={onClose}
              className={`py-3 rounded-lg items-center bg-gray-200 ${onSeeAll ? 'flex-1 mr-2' : 'flex-[1]'}`}
            >
              <Text className="font-medium text-gray-800">Voltar</Text>
            </TouchableOpacity>
            {onSeeAll && (
              <TouchableOpacity onPress={onSeeAll} className="flex-1 bg-primary py-3 rounded-lg items-center">
                <Text className="font-medium text-white">Ver Portfólio</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}; 