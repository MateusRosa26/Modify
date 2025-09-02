import React, { useEffect, useRef } from 'react';
import { FlatList, View, Text, Image, Dimensions, TouchableOpacity } from 'react-native';
import { Review } from '../mock/types/seller';
import { FontAwesome } from '@expo/vector-icons';

interface Props {
  data: Review[];
  interval?: number; // ms
  onPress?: () => void;
}

export const CommentsCarousel: React.FC<Props> = ({ data, interval = 7000, onPress }) => {
  const width = Dimensions.get('window').width;
  const listRef = useRef<FlatList>(null);
  const indexRef = useRef(0);

  useEffect(() => {
    if (data.length === 0) return;
    const id = setInterval(() => {
      indexRef.current = (indexRef.current + 1) % data.length;
      listRef.current?.scrollToIndex({ index: indexRef.current, animated: true });
    }, interval);
    return () => clearInterval(id);
  }, [data, interval]);

  if (!data.length) return null;

  return (
    <FlatList
      ref={listRef}
      horizontal
      pagingEnabled
      data={data}
      keyExtractor={(r) => r.id}
      renderItem={({ item }) => (
        <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={{ width }} className="items-center justify-center px-4">
          <View
            style={{ width: width * 0.85, elevation: 4 }}
            className="bg-white rounded-xl shadow-lg p-4"
          >
            {/* Header */}
            <View className="flex-row justify-between items-center mb-2">
              <Text className="font-semibold text-gray-900 mr-4" numberOfLines={1}>
                {item.author}
              </Text>
              <View className="flex-row items-center">
                <FontAwesome name="star" size={14} color="#FACC15" />
                <Text className="ml-1 text-gray-800 text-sm">{item.rating.toFixed(1)}</Text>
              </View>
            </View>
            {/* Body */}
            <View className="flex-row items-start">
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  className="w-16 h-16 rounded-lg mr-4"
                />
              ) : (
                <View className="w-16 h-16 rounded-lg mr-4 bg-gray-200 items-center justify-center">
                  <FontAwesome name="user" size={24} color="#9CA3AF" />
                </View>
              )}
              <Text className="flex-1 text-gray-700" numberOfLines={4}>
                {item.comment}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
      showsHorizontalScrollIndicator={false}
    />
  );
}; 