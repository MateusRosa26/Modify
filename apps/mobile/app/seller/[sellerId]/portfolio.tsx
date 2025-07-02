import React from 'react';
import { View, FlatList, Dimensions, ActivityIndicator, Image, TouchableOpacity, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSellerPortfolio } from '../../../mock/hooks/useSellerPortfolio';
import { PortfolioItem } from '../../../mock/types/seller';
import { PortfolioModal } from '../../../components/PortfolioModal';

export default function SellerPortfolioScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useSellerPortfolio(sellerId!);

  const items = data?.pages.flat() ?? [];
  const numColumns = 3;
  const width = Dimensions.get('window').width / numColumns - 24;

  const [selectedImage, setSelectedImage] = React.useState<string | undefined>();
  const [modalVisible, setModalVisible] = React.useState(false);

  const renderItem = ({ item }: { item: PortfolioItem }) => (
    <TouchableOpacity
      onPress={() => {
        setSelectedImage(item.image);
        setModalVisible(true);
      }}
    >
      <Image source={{ uri: item.image }} style={{ width, height: width }} className="rounded-lg mb-3" />
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-background px-4 pt-4">
      <TouchableOpacity onPress={() => router.back()} className="mb-4">
        <Text className="text-primary font-medium">Voltar</Text>
      </TouchableOpacity>
      {isLoading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(i) => i.id}
          numColumns={numColumns}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.2}
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator /> : null}
          showsVerticalScrollIndicator={false}
        />
      )}
      <PortfolioModal
        visible={modalVisible}
        imageUri={selectedImage}
        onClose={() => setModalVisible(false)}
        onSeeAll={() => {}}
      />
    </View>
  );
} 