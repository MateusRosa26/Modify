import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, TextInput, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCreateOrderReview } from '../hooks/use-order-reviews';

interface OrderReviewItemProps {
  productId: string;
  productName: string;
  productImage?: string;
  orderId: string;
  existingReview?: {
    rating: number;
    content: string;
  };
}

export function OrderReviewItem({ 
  productId, 
  productName, 
  productImage, 
  orderId, 
  existingReview 
}: OrderReviewItemProps) {
  const [showModal, setShowModal] = useState(false);
  const [qualityRating, setQualityRating] = useState(5);
  const [fitRating, setFitRating] = useState(5);
  const [satisfactionRating, setSatisfactionRating] = useState(5);
  const [content, setContent] = useState('');
  const [reviewImage, setReviewImage] = useState<string | null>(null);
  
  const createReviewMutation = useCreateOrderReview();

  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert('Erro', 'Por favor, escreva sua avaliação');
      return;
    }

    // Calcular média das 3 avaliações
    const averageRating = Math.round((qualityRating + fitRating + satisfactionRating) / 3);

    // Log para debug - verificar se productId está correto
    console.log('🔍 [OrderReviewItem] Dados para criar avaliação:', {
      orderId,
      productId,
      productName,
      rating: averageRating,
      qualityRating,
      fitRating,
      satisfactionRating
    });

    try {
      await createReviewMutation.mutateAsync({
        orderId,
        productId,
        rating: averageRating,
        content: content.trim(),
        qualityRating,
        fitRating,
        satisfactionRating
      });

      setShowModal(false);
      setContent('');
      setQualityRating(5);
      setFitRating(5);
      setSatisfactionRating(5);
      Alert.alert('Sucesso', 'Avaliação enviada com sucesso!');
    } catch (error: any) {
      console.error('❌ Erro ao enviar avaliação:', error);
      
      // Mensagem mais específica baseada no tipo de erro
      let errorMessage = 'Não foi possível enviar a avaliação.';
      
      if (error?.message?.includes('autenticado') || error?.message?.includes('login')) {
        errorMessage = 'Você precisa estar logado para enviar uma avaliação.';
      } else if (error?.code === '23505') {
        // Unique violation - índice único unique_product_user_order_review
        errorMessage = 'Você já avaliou este produto neste pedido.';
      } else if (error?.code === '42501') {
        // Insufficient privilege (RLS)
        errorMessage = 'Você não tem permissão para criar esta avaliação. Verifique se está logado.';
      } else if (error?.code === '23503') {
        // Foreign key violation
        errorMessage = 'Erro ao validar dados. Verifique se o pedido e produto são válidos.';
      } else if (error?.code === '23502') {
        // Not null violation
        errorMessage = 'Dados incompletos. Tente novamente.';
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.details) {
        errorMessage = error.details;
      }
      
      Alert.alert('Erro', errorMessage);
    }
  };

  const renderStars = (currentRating: number, onPress: (rating: number) => void) => {
    return Array.from({ length: 5 }, (_, index) => (
      <TouchableOpacity
        key={index}
        onPress={() => onPress(index + 1)}
        className="mr-1"
      >
        <Ionicons
          name={index < currentRating ? 'star' : 'star-outline'}
          size={20}
          color="#F59E0B"
        />
      </TouchableOpacity>
    ));
  };

  return (
    <>
      <View className="bg-cardBg-primary rounded-xl p-4 mb-3 border border-neutral-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="font-semibold text-text-primary text-base" numberOfLines={1}>
              {productName}
            </Text>
            {existingReview ? (
              <View className="flex-row items-center mt-1">
                <View className="flex-row mr-2">
                  {renderStars(existingReview.rating, () => {})}
                </View>
                <Text className="text-sm text-text-muted">
                  {typeof existingReview.content === 'string' ? existingReview.content : 'Avaliação sem texto'}
                </Text>
              </View>
            ) : (
              <View className="mt-2">
                <Text className="text-sm text-brand-600 font-medium">
                  ⭐ Sua opinião é muito importante!
                </Text>
                <Text className="text-xs text-text-muted mt-1">
                  Ajude outros clientes compartilhando sua experiência
                </Text>
              </View>
            )}
          </View>
          
          {!existingReview && (
            <TouchableOpacity
              onPress={() => setShowModal(true)}
              className="bg-brand-500 px-6 py-4 rounded-xl shadow-lg"
              style={{
                shadowColor: '#FFA368',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }}
            >
              <View className="flex-row items-center justify-center">
                <Ionicons name="star" size={20} color="white" />
                <Text className="text-white font-bold text-base ml-2">Avaliar Produto</Text>
                <Ionicons name="arrow-forward" size={16} color="white" style={{ marginLeft: 8 }} />
              </View>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Modal de Avaliação */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View className="flex-1 bg-background-overlay justify-end">
          <View className="bg-background-surface rounded-t-3xl p-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-bold text-text-primary">Avaliar Produto</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#737373" />
              </TouchableOpacity>
            </View>
            
            <Text className="font-semibold text-text-primary mb-2">{productName}</Text>
            
            {/* Avaliação Detalhada */}
            <View className="mb-6">
              <Text className="font-medium text-text-primary mb-4">Avalie em 3 aspectos:</Text>
              
              {/* Qualidade do Produto */}
              <View className="mb-4">
                <Text className="font-medium text-text-primary mb-2">Qualidade do Produto</Text>
                <Text className="text-sm text-text-muted mb-2">É condizente com a qualidade descrita no item?</Text>
                <View className="flex-row items-center">
                  {renderStars(qualityRating, setQualityRating)}
                  <Text className="ml-2 text-text-muted">{qualityRating}/5</Text>
                </View>
              </View>

              {/* Caimento do Produto */}
              <View className="mb-4">
                <Text className="font-medium text-text-primary mb-2">Caimento do Produto</Text>
                <Text className="text-sm text-text-muted mb-2">É condizente com os tamanhos descritos no item?</Text>
                <View className="flex-row items-center">
                  {renderStars(fitRating, setFitRating)}
                  <Text className="ml-2 text-text-muted">{fitRating}/5</Text>
                </View>
              </View>

              {/* Satisfação com a Compra */}
              <View className="mb-4">
                <Text className="font-medium text-text-primary mb-2">Satisfação com a Compra</Text>
                <Text className="text-sm text-text-muted mb-2">A compra satisfez o que estava sendo proposto no item?</Text>
                <View className="flex-row items-center">
                  {renderStars(satisfactionRating, setSatisfactionRating)}
                  <Text className="ml-2 text-text-muted">{satisfactionRating}/5</Text>
                </View>
              </View>

              {/* Média Final */}
              <View className="bg-brand-50 p-3 rounded-lg">
                <Text className="font-semibold text-brand-600 text-center">
                  Avaliação Final: {Math.round((qualityRating + fitRating + satisfactionRating) / 3)}/5
                </Text>
              </View>
            </View>
            
            <View className="mb-6">
              <Text className="font-medium text-text-primary mb-2">Comentário</Text>
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Conte sua experiência com este produto..."
                className="border border-neutral-200 rounded-lg px-4 py-3 text-text-primary h-24"
                multiline
                textAlignVertical="top"
              />
            </View>

            {/* Campo de Foto */}
            <View className="mb-6">
              <Text className="font-medium text-text-primary mb-2">Foto do Produto (Opcional)</Text>
              <TouchableOpacity
                onPress={() => {
                  // TODO: Implementar seleção de foto
                  Alert.alert('Em breve', 'Funcionalidade de foto será implementada em breve!');
                }}
                className="border-2 border-dashed border-neutral-300 rounded-lg p-6 items-center"
              >
                {reviewImage ? (
                  <Image source={{ uri: reviewImage }} className="w-20 h-20 rounded-lg" />
                ) : (
                  <>
                    <Ionicons name="camera-outline" size={32} color="#A3A3A3" />
                    <Text className="text-text-muted mt-2 text-center">
                      Toque para adicionar uma foto
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
            
            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                className="flex-1 border border-neutral-200 rounded-lg py-4 items-center"
              >
                <Text className="text-text-muted font-medium">Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={handleSubmit}
                className="flex-1 bg-brand-400 rounded-lg py-4 items-center"
                disabled={createReviewMutation.isPending}
              >
                <Text className="text-white font-medium">
                  {createReviewMutation.isPending ? 'Enviando...' : 'Enviar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}
