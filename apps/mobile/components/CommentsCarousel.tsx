import React, { useEffect, useRef } from 'react';
import { FlatList, View, Text, Image, Dimensions } from 'react-native';
import { Review } from '../mock/types/seller';

interface Props {
  data: Review[];
  interval?: number; // ms
}

export const CommentsCarousel: React.FC<Props> = ({ data, interval = 7000 }) => {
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
        <View style={{ width, padding: 16 }} className="items-center justify-center">
          <Image source={{ uri: item.image }} className="w-24 h-24 rounded-lg mb-3" />
          <Text className="text-base font-medium text-gray-900 mb-1" numberOfLines={1}>
            {item.author}
          </Text>
          <Text className="text-center text-gray-700" numberOfLines={3}>
            {item.comment}
          </Text>
        </View>
      )}
      showsHorizontalScrollIndicator={false}
    />
  );
}; 