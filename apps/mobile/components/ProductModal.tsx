import React from "react";
import {
  Modal,
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { Dimensions } from "react-native";
import { ProductCard } from "./ProductCard";
import { useAnalyticsUnified } from "../hooks/use-analytics-unified";

// Interface para produtos do Supabase
interface SupabaseProduct {
  id: string;
  name: string;
  price: number;
  seller_id?: string; // ID do vendedor para analytics
  description?: string;
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }>;
  // Fallback para compatibilidade
  image?: string;
  sizes?: string[];
  colors?: string[];
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  product_type?: string;
  tags?: string[];
}

// Interface para reviews do Supabase
interface SupabaseReview {
  id: string;
  user_name: string;
  rating: number;
  content: string;
  created_at: string;
}

interface Props {
  visible: boolean;
  product: SupabaseProduct | null;
  reviews: SupabaseReview[];
  recommendedProducts?: SupabaseProduct[];
  onClose: () => void;
  onBuy?: (
    product: SupabaseProduct,
    options: { color?: string; size?: string }
  ) => void;
}

export const ProductModal: React.FC<Props> = ({
  visible,
  product,
  reviews,
  recommendedProducts = [],
  onClose,
  onBuy,
}) => {
  // CORREÇÃO: Mover hooks para DEPOIS do early return
  if (!visible || !product) return null;

  const { trackProductView } = useAnalyticsUnified();
  const [selectedSize, setSelectedSize] = React.useState<string | null>(
    product?.sizes?.[0] || null
  );
  const [selectedColor, setSelectedColor] = React.useState<string | null>(
    product?.colors?.[0] || null
  );
  const [showDescription, setShowDescription] = React.useState(false);
  const [showReviews, setShowReviews] = React.useState(false);
  const [imageIndex, setImageIndex] = React.useState(0);

  const ratingAvg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  // CORREÇÃO: Simplificar fechamento do modal
  const closeModal = () => {
    onClose();
  };

  // CORREÇÃO: Remover PanResponder que pode estar causando static flag
  // const panResponder = React.useRef(
  //   PanResponder.create({
  //     onStartShouldSetPanResponder: () => true,
  //     onMoveShouldSetPanResponder: (_: GestureResponderEvent, gestureState: PanResponderGestureState) =>
  //       gestureState.dy > 4,
  //     onPanResponderMove: (_evt, gestureState) => {
  //       if (gestureState.dy > 0) {
  //         panY.setValue(gestureState.dy);
  //       }
  //     },
  //     onPanResponderRelease: (_evt, gestureState) => {
  //       if (gestureState.dy > 100) {
  //         closeModal();
  //       } else {
  //         resetPosition();
  //       }
  //     },
  //     onPanResponderTerminate: resetPosition,
  //   })
  // ).current;

  // CORREÇÃO: useEffect simplificado
  React.useEffect(() => {
    if (visible && product) {
      // Modal aberto - sem animações complexas
    }
  }, [visible, product?.id]);

  // CORREÇÃO: useEffect separado para analytics (sem trackProductView nas dependências)
  React.useEffect(() => {
    if (visible && product && product.seller_id && product.id) {
      console.log('🔍 DEBUG - Product data:', {
        id: product.id,
        name: product.name,
        seller_id: product.seller_id,
        seller_id_type: typeof product.seller_id
      });
      try {
        trackProductView(product.id, product.seller_id);
      } catch (error) {
        console.warn('Erro no tracking de analytics:', error);
        // Não quebra o modal se analytics falhar
      }
    } else if (visible && product) {
      console.warn('⚠️ Product missing seller_id or id:', {
        id: product.id,
        seller_id: product.seller_id
      });
    }
  }, [visible, product?.id, product?.seller_id]);

  const screenWidth = Dimensions.get('window').width;
  const imageWidth = screenWidth - 32;

  // Extrair URLs das imagens
  const imageUrls = product.images?.map(img => img.image) || [];
  const hasImages = imageUrls.length > 0;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}
      >
        <View
          style={{ backgroundColor: 'white', borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingBottom: 16, paddingHorizontal: 16, maxHeight: '90%' }}>
          {/* Drag indicator - CORREÇÃO: Remover panHandlers */}
          <View
            style={{ height: 20 }}
            className="w-full items-center justify-center mb-2"
          >
            <View className="w-12 h-1.5 bg-gray-300 rounded-full" />
          </View>
          <ScrollView>
            {/* Header */}
            <View className="flex-row justify-between items-center mb-3">
              <Text
                className="text-xl font-semibold flex-1 mr-2"
                numberOfLines={2}
              >
                {product.name}
              </Text>
              <TouchableOpacity onPress={closeModal} className="p-2">
                <FontAwesome name="close" size={22} color="#374151" />
              </TouchableOpacity>
            </View>
            {/* Images Carousel */}
            {hasImages ? (
              <>
                <FlatList
                  data={imageUrls}
                  horizontal
                  pagingEnabled
                  snapToInterval={imageWidth}
                  snapToAlignment="start"
                  decelerationRate="fast"
                  showsHorizontalScrollIndicator={false}
                  nestedScrollEnabled
                  keyExtractor={(uri, idx) => `${uri}-${idx}`}
                  getItemLayout={(_, index) => ({ length: imageWidth, offset: imageWidth * index, index })}
                  onMomentumScrollEnd={({ nativeEvent }) => {
                    const w = Dimensions.get("window").width - 32;
                    const idx = Math.round(nativeEvent.contentOffset.x / w);
                    setImageIndex(idx);
                  }}
                  renderItem={({ item }) => (
                    <View
                      style={{ width: Dimensions.get("window").width - 32 }}
                      className="items-center"
                    >
                      <Image
                        source={{ uri: item }}
                        style={{ width: "100%", aspectRatio: 1 }}
                        className="rounded-lg"
                      />
                    </View>
                  )}
                  contentContainerStyle={{ paddingVertical: 4 }}
                  className="mb-2"
                />
                <View className="flex-row justify-center mb-2">
                  {imageUrls.map((_, idx) => (
                    <View
                      key={idx}
                      className={`${idx === imageIndex ? "bg-primary" : "bg-gray-300"} w-2 h-2 rounded-full mx-1`}
                    />
                  ))}
                </View>
              </>
            ) : (
              <Image
                source={{ uri: product.image || "https://images.unsplash.com/photo-1521335629791-ce4aec67dd47?auto=format&fit=crop&w=400&q=60" }}
                className="w-full aspect-square rounded-lg mb-3"
              />
            )}
            {/* Rating & Price */}
            <View className="flex-row items-center justify-between mb-2">
              {/* Stars */}
              <View>
                <View className="flex-row items-center">
                  <Text className="font-semibold mr-1">
                    {ratingAvg.toFixed(1)}
                  </Text>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <FontAwesome
                      key={idx}
                      name="star"
                      size={14}
                      color={
                        idx < Math.round(ratingAvg) ? "#FACC15" : "#D1D5DB"
                      }
                    />
                  ))}
                </View>
                <Text className="text-xs text-gray-500">
                  {reviews.length} avaliações
                </Text>
              </View>
              <Text className="text-2xl font-bold text-black">
                R$ {product.price.toFixed(2)}
              </Text>
            </View>
            {/* Colors - Usando novo sistema */}
            {product.colors?.length && (
              <View className="mb-4">
                <Text className="font-medium mb-2">Cores</Text>
                <View className="flex-row flex-wrap">
                  {product.colors.map((c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setSelectedColor(c)}
                      className="mr-3 mb-2"
                    >
                      <View
                        style={{ backgroundColor: c }}
                        className={`w-8 h-8 rounded-full border-2 ${
                          selectedColor === c 
                            ? "border-cta" 
                            : "border-neutral-300"
                        }`}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            {/* Description */}
            <TouchableOpacity
              onPress={() => setShowDescription(!showDescription)}
              className="flex-row justify-between items-center mb-2"
            >
              <Text className="font-medium">Descrição</Text>
              <FontAwesome
                name={showDescription ? "chevron-up" : "chevron-down"}
                size={16}
                color="#374151"
              />
            </TouchableOpacity>
            {showDescription && (
              <Text className="text-gray-700 mb-4">
                {product.description || "Descrição detalhada do produto ainda não disponível."}
              </Text>
            )}

            {/* Tamanhos */}
            {product.sizes?.length && (
              <View className="mb-4">
                <Text className="font-medium mb-2">Tamanhos</Text>
                <View className="flex-row flex-wrap">
                  {product.sizes.map((size) => (
                    <TouchableOpacity
                      key={size}
                      onPress={() => setSelectedSize(size)}
                      className={`px-3 py-2 rounded-lg mr-2 mb-2 ${selectedSize === size ? "bg-primary" : "bg-gray-200"}`}
                    >
                      <Text
                        className={`${selectedSize === size ? "text-white" : "text-gray-800"} font-medium`}
                      >
                        {size}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            {/* Reviews */}
            {reviews.length > 0 && (
              <View className="mb-4">
                <TouchableOpacity
                  onPress={() => setShowReviews(!showReviews)}
                  className="flex-row justify-between items-center mb-2"
                >
                  <Text className="font-medium">Avaliações</Text>
                  <FontAwesome
                    name={showReviews ? "chevron-up" : "chevron-down"}
                    size={16}
                    color="#374151"
                  />
                </TouchableOpacity>
                {showReviews && (
                  <>
                    {reviews.slice(0, 3).map((rev) => (
                      <View key={rev.id} className="mb-3">
                        <View className="flex-row items-center mb-1">
                          <FontAwesome name="star" size={14} color="#FACC15" />
                          <Text className="ml-1 text-sm font-medium">
                            {rev.rating.toFixed(1)}
                          </Text>
                          <Text className="ml-2 text-sm text-gray-800">
                            {rev.user_name}
                          </Text>
                        </View>
                        <Text className="text-gray-700">{rev.content}</Text>
                      </View>
                    ))}
                  </>
                )}
              </View>
            )}
            {/* Recommended */}
            {recommendedProducts && recommendedProducts.length > 0 ? (
              <View className="mb-4">
                <Text className="font-medium mb-2">Produtos recomendados</Text>
                <FlatList
                  horizontal
                  data={recommendedProducts}
                  keyExtractor={(p, index) => `modal-${p.id}-${index}`}
                  renderItem={({ item }) => (
                    <ProductCard
                      product={item}
                      width={120}
                      onPress={() => {
                        // Track product view for recommended products - with validation
                        if (item.seller_id && item.id) {
                          try {
                            trackProductView(item.id, item.seller_id);
                          } catch (error) {
                            console.warn('Erro no tracking de analytics (recomendado):', error);
                          }
                        }
                      }}
                    />
                  )}
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            ) : null}
          </ScrollView>
          {/* Buttons */}
          <View className="flex-row mt-3">
            <TouchableOpacity
              className="flex-1 bg-gray-200 py-3 rounded-lg mr-2 items-center"
              onPress={closeModal}
            >
              <Text className="font-medium text-gray-800">Voltar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={
                (product.sizes?.length > 0 && !selectedSize) ||
                (product.colors?.length > 0 && !selectedColor)
              }
              className={`flex-1 py-3 rounded-lg items-center ${
                ((product.sizes?.length > 0 && selectedSize) || !product.sizes?.length) &&
                ((product.colors?.length > 0 && selectedColor) || !product.colors?.length)
                  ? "bg-primary" 
                  : "bg-gray-300"
              }`}
              onPress={() =>
                product &&
                onBuy?.(product, {
                  color: selectedColor || undefined,
                  size: selectedSize || undefined,
                })
              }
            >
              <Text
                className={`font-medium ${
                  ((product.sizes?.length > 0 && selectedSize) || !product.sizes?.length) &&
                  ((product.colors?.length > 0 && selectedColor) || !product.colors?.length)
                    ? "text-white" 
                    : "text-gray-500"
                }`}
              >
                Comprar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
