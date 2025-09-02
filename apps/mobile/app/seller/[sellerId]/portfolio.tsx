import React from 'react';
import { View, FlatList, Dimensions, ActivityIndicator, Image, TouchableOpacity, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePublicSellerPortfolio } from '../../../hooks/use-public-seller-portfolio';
import { PortfolioItem } from '../../../mock/types/seller';
import { PortfolioModal } from '../../../components/PortfolioModal';

export default function SellerPortfolioScreen() {
  const { sellerId } = useLocalSearchParams<{ sellerId: string }>();
  const router = useRouter();

  const { portfolio: rawPortfolio, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, error } = usePublicSellerPortfolio(sellerId!);

  // Adaptar portfolio para formato mock
  const items: PortfolioItem[] = rawPortfolio.map(item => ({
    id: item.id,
    sellerId: item.seller_id,
    image: item.image_url,
    description: item.description || "",
  }));
  const numColumns = 2;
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
      <Image source={{ uri: item.image }} style={{ width, height: width * 1.33 }} className="rounded-lg mb-3" resizeMode="cover" />
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-background px-4 pt-4">
      <TouchableOpacity onPress={() => router.back()} className="mb-4">
        <Text className="text-black font-medium">Voltar</Text>
      </TouchableOpacity>
      {error ? (
        <View className="flex-1 items-center justify-center p-4">
          <Text className="text-red-500 text-center mb-2">Erro ao carregar portfolio</Text>
          <Text className="text-gray-500 text-center text-sm">{error.message}</Text>
        </View>
      ) : isLoading ? (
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
      />
    </View>
  );
} 