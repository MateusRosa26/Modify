import React from 'react';
import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SellerDashboardReview } from '../hooks/use-seller-dashboard-reviews';

interface SellerDashboardReviewCardProps {
  review: SellerDashboardReview;
}

export const SellerDashboardReviewCard: React.FC<SellerDashboardReviewCardProps> = ({ review }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const renderStars = (rating: number, size: number = 16) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Ionicons
        key={index}
        name={index < rating ? 'star' : 'star-outline'}
        size={size}
        color="#F59E0B"
      />
    ));
  };

  return (
    <View className="bg-background-surface rounded-xl p-4 mb-4 shadow-sm border border-neutral-100">
      {/* Header com informações do usuário */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center flex-1">
          <View className="w-10 h-10 bg-brand-100 rounded-full items-center justify-center mr-3">
            <Text className="text-brand-600 font-semibold text-sm">
              {review.user_name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-text-primary font-semibold text-base">
              {review.user_name}
            </Text>
            {review.is_verified_purchase && (
              <View className="flex-row items-center mt-1">
                <Ionicons name="checkmark-circle" size={12} color="#10B981" />
                <Text className="ml-1 text-xs text-success-600">Compra verificada</Text>
              </View>
            )}
          </View>
        </View>
        <Text className="text-text-muted text-xs">
          {formatDate(review.created_at)}
        </Text>
      </View>

      {/* Informações do produto */}
      <View className="flex-row items-center mb-3 p-3 bg-neutral-50 rounded-lg">
        {review.product_image ? (
          <Image
            source={{ uri: review.product_image }}
            className="w-12 h-12 rounded-lg mr-3"
          />
        ) : (
          <View className="w-12 h-12 bg-neutral-200 rounded-lg mr-3 items-center justify-center">
            <Ionicons name="image-outline" size={20} color="#A3A3A3" />
          </View>
        )}
        <View className="flex-1">
          <Text className="text-text-primary font-medium text-sm" numberOfLines={2}>
            {review.product_name}
          </Text>
        </View>
      </View>

      {/* Avaliações detalhadas */}
      <View className="mb-3">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-text-primary font-medium">Avaliação Final</Text>
          <View className="flex-row items-center">
            {renderStars(review.rating, 16)}
            <Text className="ml-2 text-text-primary font-semibold">
              {review.rating}/5
            </Text>
          </View>
        </View>

        <View className="space-y-2">
          <View className="flex-row items-center justify-between">
            <Text className="text-text-muted text-sm">Qualidade do Produto</Text>
            <View className="flex-row items-center">
              {renderStars(review.quality_rating, 12)}
              <Text className="ml-1 text-text-muted text-xs">{review.quality_rating}/5</Text>
            </View>
          </View>

          <View className="flex-row items-center justify-between">
            <Text className="text-text-muted text-sm">Caimento do Produto</Text>
            <View className="flex-row items-center">
              {renderStars(review.fit_rating, 12)}
              <Text className="ml-1 text-text-muted text-xs">{review.fit_rating}/5</Text>
            </View>
          </View>

          <View className="flex-row items-center justify-between">
            <Text className="text-text-muted text-sm">Satisfação com a Compra</Text>
            <View className="flex-row items-center">
              {renderStars(review.satisfaction_rating, 12)}
              <Text className="ml-1 text-text-muted text-xs">{review.satisfaction_rating}/5</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Comentário */}
      {review.content && (
        <View className="mb-3">
          <Text className="text-text-primary text-sm leading-5">
            "{review.content}"
          </Text>
        </View>
      )}

      {/* Foto da avaliação */}
      {review.review_image && (
        <View className="mb-3">
          <Image
            source={{ uri: review.review_image }}
            className="w-full h-32 rounded-lg"
            resizeMode="cover"
          />
        </View>
      )}

      {/* Footer com ID do pedido */}
      <View className="flex-row items-center justify-between pt-2 border-t border-neutral-100">
        <Text className="text-text-muted text-xs">
          Pedido #{review.order_id.slice(-6)}
        </Text>
        <View className="flex-row items-center">
          <Ionicons name="heart" size={12} color="#EF4444" />
          <Text className="ml-1 text-text-muted text-xs">Avaliação aprovada</Text>
        </View>
      </View>
    </View>
  );
};
