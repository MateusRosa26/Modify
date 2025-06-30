import React, { useMemo } from 'react';
import { Dimensions, FlatList, ListRenderItemInfo } from 'react-native';

interface Props<ItemT> {
  data: ItemT[];
  renderItem: (info: ListRenderItemInfo<ItemT>) => React.ReactElement;
  keyExtractor: (item: ItemT) => string;
}

export const HorizontalGrid = <ItemT extends unknown>({ data, renderItem, keyExtractor }: Props<ItemT>) => {
  const screenWidth = Dimensions.get('window').width;
  const itemWidth = useMemo(() => screenWidth / 4, [screenWidth]); // min 4 items visible

  return (
    <FlatList
      horizontal
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      showsHorizontalScrollIndicator={false}
      snapToInterval={itemWidth}
      decelerationRate="fast"
      getItemLayout={(_, index) => ({ length: itemWidth, offset: itemWidth * index, index })}
      contentContainerStyle={{ paddingHorizontal: 16 }}
    />
  );
}; 