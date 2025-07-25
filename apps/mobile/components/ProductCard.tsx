import React from "react";
import { View, Image, Text, TouchableOpacity } from "react-native";
import { Product } from "../mock/types/seller";
import { FontAwesome } from "@expo/vector-icons";
import { useWishlist } from "../hooks/use-wishlist";

interface Props {
  product: Product;
  onPress?: () => void;
  width: number;
}

export const ProductCard: React.FC<Props> = ({ product, onPress, width }) => {
  const { isInWishlist, addItem, removeItem } = useWishlist();
  const favorited = isInWishlist(product.id);

  const handleWishlist = () => {
    if (favorited) {
      removeItem(product.id);
    } else {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
      });
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{ width }}
      className="mr-3"
    >
      {/* Image card with shadow */}
      <View className="relative bg-white rounded-lg shadow-md overflow-hidden">
        <Image
          source={{ uri: product.image }}
          style={{ width: "100%", aspectRatio: 2 / 3 }}
          resizeMode="cover"
        />
        <TouchableOpacity
          className="absolute top-2 right-2 p-1 bg-black/50 rounded-full"
          onPress={handleWishlist}
        >
          <FontAwesome
            name={favorited ? "heart" : "heart-o"}
            size={14}
            color={favorited ? "#e63946" : "white"}
          />
        </TouchableOpacity>
      </View>
      {/* Info below image */}
      <Text numberOfLines={1} className="text-xs text-gray-800 mt-2">
        {product.name}
      </Text>
      <Text className="text-sm font-semibold text-gray-900">
        R$ {product.price.toFixed(2)}
      </Text>
    </TouchableOpacity>
  );
};
