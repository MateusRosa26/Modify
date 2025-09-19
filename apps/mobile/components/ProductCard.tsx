import React from "react";
import { View, Image, Text, TouchableOpacity } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useWishlist } from "../hooks/use-wishlist";
import { useAnalyticsUnified } from "../hooks/use-analytics-unified";

// Interface unificada para produtos (Supabase + mock)
interface Product {
  id: string;
  name: string;
  price: number;
  sale_price?: number;
  seller_id?: string; // ID do vendedor para analytics
  images?: Array<{
    id: string;
    image: string;
    alt_text: string | null;
    is_primary: boolean;
  }> | string[]; // Aceita tanto formato Supabase quanto mock
  // Fallback para compatibilidade com mock
  image?: string;
}

interface Props {
  product: Product;
  onPress?: () => void;
  width: number;
}

export const ProductCard: React.FC<Props> = ({ product, onPress, width }) => {
  const { isInWishlist, addItem, removeItem } = useWishlist();
  const { trackProductView } = useAnalyticsUnified();
  const favorited = isInWishlist(product.id);

  const handleWishlist = () => {
    if (favorited) {
      removeItem(product.id);
    } else {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image || "",
      });
    }
  };

  // Extrair URL da imagem - prioriza images[] do Supabase, fallback para image direta
  let imageUri = "";
  
  if (product.images && Array.isArray(product.images) && product.images.length > 0) {
    // Verificar se é formato Supabase (objeto) ou mock (string)
    if (typeof product.images[0] === 'object' && 'image' in product.images[0]) {
      // Formato Supabase: usar primeira imagem
      imageUri = product.images[0].image;
    } else if (typeof product.images[0] === 'string') {
      // Formato mock: usar string diretamente
      imageUri = product.images[0];
    }
  } else if (product.image && typeof product.image === "string") {
    // Fallback para compatibilidade
    imageUri = product.image;
  }
  
  // Fallback se não houver imagem válida
  if (!imageUri || !imageUri.startsWith("http")) {
    imageUri = "https://images.unsplash.com/photo-1521335629791-ce4aec67dd47?auto=format&fit=crop&w=400&q=60";
  }

  const handlePress = () => {
    // Track product view
    if (product.seller_id) {
      trackProductView(product.id, product.seller_id);
    }
    onPress?.();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={{ width }}
      className="mr-3"
    >
      {/* Image card with shadow */}
      <View className="relative bg-white rounded-lg shadow-md overflow-hidden">
        <Image
          source={{ uri: imageUri }}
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
