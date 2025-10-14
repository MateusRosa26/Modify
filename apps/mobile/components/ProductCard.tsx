import React from "react";
import { View, Image, Text, TouchableOpacity } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { useWishlist } from "../hooks/use-wishlist";
import { useAnalyticsUnified } from "../hooks/use-analytics-unified";
import { useProductExclusivity } from "../hooks/use-product-exclusivity";
import { ExclusivityBadge } from "./ExclusivityBadge";
import { QualityBadge } from "./QualityBadge";
import { Product } from "../types/product";

interface Props {
  product: Product;
  onPress?: () => void;
  width: number;
}

export const ProductCard: React.FC<Props> = ({ product, onPress, width }) => {
  const { isInWishlist, addItem, removeItem } = useWishlist();
  const { trackProductView } = useAnalyticsUnified();
  const { exclusivity } = useProductExclusivity(product?.id || "");
  const favorited = isInWishlist(product?.id || "");

  const handleWishlist = () => {
    if (favorited) {
      removeItem(product.id);
    } else {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0]?.image || "",
      });
    }
  };

  // Extrair URL da imagem
  let imageUri = "";
  
  if (product.images && Array.isArray(product.images) && product.images.length > 0) {
    // Formato Supabase: usar primeira imagem
    imageUri = product.images[0].image;
  }
  
  // Fallback se não houver imagem válida
  if (!imageUri || !imageUri.startsWith("http")) {
    imageUri = "https://images.unsplash.com/photo-1521335629791-ce4aec67dd47?auto=format&fit=crop&w=400&q=60";
  }

  const handlePress = () => {
    // Track product view - seller_id deve ser convertido para user_id
    if (product.seller_id) {
      // product.seller_id é seller_profiles.id, analytics usa seller_profile.id diretamente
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
        
        {/* NOVA HIERARQUIA DE TAGS */}
        
        {/* 1. QUALIDADE - Canto superior esquerdo (mais importante) */}
        {(() => {
          // Debug: verificar estrutura de qualidade
          console.log('🔍 ProductCard - Product quality data:', {
            hasQuality: !!product.quality,
            qualityData: product.quality,
            hasQualityLevels: !!(product.quality && product.quality.quality_levels),
            qualityLevels: product.quality?.quality_levels
          });
          
          return product.quality && product.quality.quality_levels && (
            <View className="absolute top-2 left-2">
              <QualityBadge 
                qualityLevel={product.quality.quality_levels.name || product.quality.quality_levels.display_name || 'basico'}
                size="small"
              />
            </View>
          );
        })()}

        {/* 2. DESCONTO - Canto superior direito */}
        {product.sale_price && product.sale_price > 0 && product.sale_price < product.price && (
          <View className="absolute top-2 right-2">
            <Text className="text-red-500 text-xs font-bold">
              -{Math.round(((product.price - product.sale_price) / product.price) * 100)}%
            </Text>
          </View>
        )}

        {/* 3. EXCLUSIVIDADE - Embaixo da qualidade */}
        {exclusivity && (
          <View className="absolute top-12 left-2">
            <ExclusivityBadge 
              type={exclusivity.exclusivity_type as any}
              size="small"
            />
          </View>
        )}
        
        {/* 4. WISHLIST - Canto inferior direito (reposicionada) */}
        <TouchableOpacity
          className="absolute bottom-2 right-2 p-1 bg-black/50 rounded-full"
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
      
      {/* Nome da loja */}
      {product.seller?.brand_name && (
        <Text numberOfLines={1} className="text-xs text-gray-500 mt-1">
          {product.seller.brand_name}
        </Text>
      )}
      
      {/* Preço com desconto */}
      {product.sale_price && product.sale_price > 0 ? (
        <View className="flex-row items-center">
          <Text className="text-base font-bold text-green-600">
            R$ {product.sale_price.toFixed(2).replace('.', ',')}
          </Text>
          <Text className="text-sm text-gray-500 line-through ml-2">
            R$ {product.price.toFixed(2).replace('.', ',')}
          </Text>
        </View>
      ) : (
        <Text className="text-base font-bold text-gray-900">
          R$ {product.price.toFixed(2).replace('.', ',')}
        </Text>
      )}
    </TouchableOpacity>
  );
};
