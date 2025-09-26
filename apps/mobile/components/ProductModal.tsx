import React, { useState, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { useCart } from '../hooks/use-cart';
import { useWishlist } from '../hooks/use-wishlist';
import { useRouter } from 'expo-router';
import { ExclusivityBadge } from './ExclusivityBadge';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface ProductModalProps {
  visible: boolean;
  product: any;
  onClose: () => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  visible,
  product,
  onClose,
}) => {
  const router = useRouter();
  const { addItem } = useCart();
  const { isInWishlist, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlist();
  
  // Estados locais
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    quality: false,
    description: false,
    care: false,
    reviews: false,
    sizeTable: false
  });

  // Verificar se produto está nos favoritos
  const isFavorited = isInWishlist(product?.id || '');

  // Dados do produto
  const productImages = useMemo(() => {
    return product?.images || [];
  }, [product?.images]);

  const sizeTable = useMemo(() => {
    return product?.size_table?.sizes || [];
  }, [product?.size_table?.sizes]);

  const seller = useMemo(() => {
    return product?.seller || {};
  }, [product?.seller]);

  const reviews = useMemo(() => {
    return product?.reviews || [];
  }, [product?.reviews]);

  // Função para adicionar ao carrinho
  const handleAddToCart = () => {
    if (product && selectedSize) {
      addItem({
        productId: product.id,
        name: product.name,
        price: product.sale_price || product.price,
        size: selectedSize,
        color: selectedColor,
        quantity: selectedQuantity,
        image: productImages[0]?.image,
      });
      onClose?.();
    }
  };

  // Função para favoritar/desfavoritar
  const handleWishlist = () => {
    if (product?.id) {
      if (isFavorited) {
        removeFromWishlist(product.id);
      } else {
        addToWishlist(product);
      }
    }
  };

  // Função para ir para a loja do vendedor
  const handleGoToStore = () => {
    if (product?.seller_id) {
      router.push(`/seller/${product.seller_id}`);
      onClose?.();
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Função para renderizar estrelas
  const renderStars = (rating: number) => {
    if (!rating || rating <= 0) {
      return (
        <View className="flex-row">
          {[1, 2, 3, 4, 5].map((i) => (
            <FontAwesome key={i} name="star-o" size={12} color="#FFD700" />
          ))}
        </View>
      );
    }

    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <FontAwesome key={i} name="star" size={12} color="#FFD700" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <FontAwesome key="half" name="star-half-o" size={12} color="#FFD700" />
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <FontAwesome key={`empty-${i}`} name="star-o" size={12} color="#FFD700" />
      );
    }

    return <View className="flex-row">{stars}</View>;
  };

  if (!product) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        {/* Header com imagem e controles */}
        <View className="relative">
          {/* Carrossel de imagens */}
          <View className="h-80 bg-gray-100">
            {productImages && productImages.length > 0 ? (
              <View className="w-full h-full">
                <Image
                  source={{ uri: productImages[0]?.image }}
                  className="w-full h-full"
                  resizeMode="cover"
                  onError={(error) => {
                    // Erro ao carregar imagem
                  }}
                  onLoad={() => {
                    // Imagem carregada com sucesso
                  }}
                />
              </View>
            ) : (
              <View className="w-full h-full bg-gray-200 items-center justify-center">
                <Ionicons name="image-outline" size={64} color="#9CA3AF" />
                <Text className="text-gray-500 mt-2">Sem imagem disponível</Text>
                <Text className="text-gray-400 text-xs mt-1">
                  {productImages ? 'Array vazio (' + productImages.length + ')' : 'Array não existe'}
                </Text>
              </View>
            )}
          </View>

          {/* Indicadores de imagem */}
          {productImages.length > 1 && (
            <View className="absolute bottom-4 left-0 right-0 flex-row justify-center">
              {productImages.map((_, index) => (
                <View
                  key={index}
                  className={index === currentImageIndex ? 'w-2 h-2 rounded-full mx-1 bg-white' : 'w-2 h-2 rounded-full mx-1 bg-white/50'}
                />
              ))}
            </View>
          )}

          {/* Botão de fechar */}
          <TouchableOpacity
            onPress={onClose}
            className="absolute top-12 right-4 w-10 h-10 bg-black/50 rounded-full items-center justify-center"
          >
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>

          {/* Botão de wishlist */}
          <TouchableOpacity
            onPress={handleWishlist}
            className="absolute top-12 right-16 w-10 h-10 bg-black/50 rounded-full items-center justify-center"
          >
            <FontAwesome
              name={isFavorited ? "heart" : "heart-o"}
              size={20}
              color={isFavorited ? "#e63946" : "white"}
            />
          </TouchableOpacity>

          {/* Selo de exclusividade */}
          {(() => {
            const exclusivityType = product.exclusivity_type;
            if (exclusivityType) {
              // Converter OPEN_COLLECTION para open_collection para compatibilidade com o componente
              const badgeType = exclusivityType === 'OPEN_COLLECTION' ? 'open_collection' : String(exclusivityType).toLowerCase();
              
              return (
                <View className="absolute top-12 left-4">
                  <ExclusivityBadge
                    type={badgeType as any}
                    size="medium"
                  />
                </View>
              );
            }
            return null;
          })()}

          {/* Nome da qualidade no topo */}
          {product.quality && (
            <View className="absolute top-12 left-1/2 transform -translate-x-1/2 bg-black/50 rounded-full px-3 py-1">
              <Text className="text-white text-xs">
                {product.quality.name || product.quality.quality_name || 'Alta Qualidade'}
              </Text>
            </View>
          )}
        </View>

        {/* Conteúdo do modal */}
        <ScrollView className="flex-1 px-4">
          {/* Informações básicas */}
          <View className="py-4">
            <Text className="text-2xl font-bold text-gray-900 mb-2">
              {product.name}
            </Text>
            <Text className="text-gray-600 mb-2">{product.category?.name}</Text>
            <View className="flex-row items-center mb-2">
              <Text className="text-3xl font-bold text-gray-900">
                R$ {product.sale_price || product.price}
              </Text>
              {product.sale_price && (
                <Text className="text-lg text-gray-500 line-through ml-2">
                  R$ {product.price}
                </Text>
              )}
            </View>
            
            {/* Rating embaixo do preço */}
            <View className="flex-row items-center mb-4">
              <FontAwesome name="star" size={16} color="#FFD700" />
              <Text className="text-gray-600 ml-1 text-lg">
                {String((product.average_rating || 0).toFixed(1))}
              </Text>
            </View>
          </View>

          {/* Link para loja do vendedor */}
          {seller && (
            <TouchableOpacity
              onPress={handleGoToStore}
              className="flex-row items-center mb-4 p-3 bg-gray-100 rounded-lg"
            >
              <Image
                source={{ uri: seller.profile_image }}
                className="w-10 h-10 rounded-full mr-3"
              />
              <View className="flex-1">
                <Text className="font-semibold text-gray-900">
                  {seller.brand_name}
                </Text>
                <Text className="text-sm text-gray-600">Ver loja completa</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}

          {/* Seleção de tamanho */}
          <View className="mb-4">
            <Text className="text-lg font-semibold mb-3">Tamanho</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row space-x-2">
                {sizeTable.map((size: any, index: number) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setSelectedSize(size.size || size.tamanho)}
                    className={`px-4 py-2 rounded-lg border ${
                      selectedSize === (size.size || size.tamanho)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    <Text
                      className={`font-medium ${
                        selectedSize === (size.size || size.tamanho)
                          ? 'text-blue-600'
                          : 'text-gray-700'
                      }`}
                    >
                      {size.size || size.tamanho}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Seleção de cor */}
          {product.color_variants && product.color_variants.length > 0 && (
            <View className="mb-4">
              <Text className="text-lg font-semibold mb-3">Cor</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row space-x-4">
                  {product.color_variants.map((color: any, index: number) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => setSelectedColor(color.name)}
                      className="items-center"
                    >
                      <View
                        className={`w-12 h-12 rounded-full border-2 ${
                          selectedColor === color.name
                            ? 'border-blue-500'
                            : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                      <Text className="text-sm text-gray-600 mt-1">
                        {color.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Tabela de tamanhos simplificada */}
          {sizeTable && sizeTable.length > 0 && (
            <View className="mb-4">
              <TouchableOpacity 
                onPress={() => toggleSection('sizeTable')}
                className="flex-row items-center justify-between mb-3"
              >
                <Text className="text-lg font-semibold">Tabela de Tamanhos</Text>
                <Ionicons 
                  name={expandedSections.sizeTable ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color="#6B7280" 
                />
              </TouchableOpacity>
              
              {expandedSections.sizeTable && (
              <View className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                {/* Cabeçalho da tabela */}
                <View className="flex-row bg-gray-100">
                  <View className="w-16 p-2 border-r border-gray-200">
                    <Text className="font-semibold text-gray-900 text-center text-xs">Tam.</Text>
                  </View>
                  <View className="flex-1 p-2 border-r border-gray-200">
                    <Text className="font-semibold text-gray-900 text-center text-xs">Busto</Text>
                    <View className="flex-row mt-1">
                      <View className="flex-1">
                        <Text className="text-xs text-gray-600 text-center">Min</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-xs text-gray-600 text-center">Max</Text>
                      </View>
                    </View>
                  </View>
                  <View className="flex-1 p-2 border-r border-gray-200">
                    <Text className="font-semibold text-gray-900 text-center text-xs">Comp.</Text>
                    <View className="flex-row mt-1">
                      <View className="flex-1">
                        <Text className="text-xs text-gray-600 text-center">Min</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-xs text-gray-600 text-center">Max</Text>
                      </View>
                    </View>
                  </View>
                  <View className="flex-1 p-2">
                    <Text className="font-semibold text-gray-900 text-center text-xs">Ombro</Text>
                    <View className="flex-row mt-1">
                      <View className="flex-1">
                        <Text className="text-xs text-gray-600 text-center">Min</Text>
                      </View>
                      <View className="flex-1">
                        <Text className="text-xs text-gray-600 text-center">Max</Text>
                      </View>
                    </View>
                  </View>
                </View>

                {/* Linhas da tabela */}
                {sizeTable.map((size: any, index: number) => {
                  // Mostrar exatamente o que está chegando
                  const measurements = size.measurements || {};
                  
                  // Tentar diferentes formatos de dados
                  const bustoMin = measurements.busto_min || measurements.bust_min || measurements.chest_min || '78';
                  const bustoMax = measurements.busto_max || measurements.bust_max || measurements.chest_max || '82';
                  
                  const comprimentoMin = measurements.comprimento_min || measurements.length_min || measurements.lenght_min || '58';
                  const comprimentoMax = measurements.comprimento_max || measurements.length_max || measurements.lenght_max || '60';
                  
                  const ombroMin = measurements.ombro_min || measurements.shoulder_min || measurements.shoulders_min || '35';
                  const ombroMax = measurements.ombro_max || measurements.shoulder_max || measurements.shoulders_max || '37';
                  
                  return (
                    <View key={index} className={index % 2 === 0 ? 'flex-row bg-white' : 'flex-row bg-gray-50'}>
                      <View className="w-16 p-2 border-r border-gray-200">
                        <Text className="text-gray-700 text-center text-xs font-medium">
                          {size.size || size.tamanho || 'PP'}
                        </Text>
                      </View>
                      <View className="flex-1 p-2 border-r border-gray-200">
                        <View className="flex-row">
                          <View className="flex-1">
                            <Text className="text-gray-700 text-center text-xs">
                              {String(bustoMin || '')}
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-gray-700 text-center text-xs">
                              {String(bustoMax || '')}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View className="flex-1 p-2 border-r border-gray-200">
                        <View className="flex-row">
                          <View className="flex-1">
                            <Text className="text-gray-700 text-center text-xs">
                              {String(comprimentoMin || '')}
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-gray-700 text-center text-xs">
                              {String(comprimentoMax || '')}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View className="flex-1 p-2">
                        <View className="flex-row">
                          <View className="flex-1">
                            <Text className="text-gray-700 text-center text-xs">
                              {String(ombroMin || '')}
                            </Text>
                          </View>
                          <View className="flex-1">
                            <Text className="text-gray-700 text-center text-xs">
                              {String(ombroMax || '')}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
              )}
            </View>
          )}

          {/* Seleção de quantidade */}
          <View className="mb-4">
            <Text className="text-lg font-semibold mb-3">Quantidade</Text>
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                className="w-10 h-10 bg-gray-200 rounded-full items-center justify-center"
              >
                <Ionicons name="remove" size={20} color="#374151" />
              </TouchableOpacity>
              <Text className="text-lg font-semibold mx-6">
                {selectedQuantity}
              </Text>
              <TouchableOpacity
                onPress={() => setSelectedQuantity(selectedQuantity + 1)}
                className="w-10 h-10 bg-gray-200 rounded-full items-center justify-center"
              >
                <Ionicons name="add" size={20} color="#374151" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Descrição */}
          {product.description && (
            <View className="mb-4">
              <Text className="text-lg font-semibold mb-3">Descrição</Text>
              <Text className="text-gray-700 leading-6">
                {product.description}
              </Text>
            </View>
          )}

          {/* Qualidade */}
          {product.quality && (
            <View className="mb-4">
              <TouchableOpacity 
                onPress={() => toggleSection('quality')}
                className="flex-row items-center justify-between mb-3"
              >
                <Text className="text-lg font-semibold">Qualidade</Text>
                <Ionicons 
                  name={expandedSections.quality ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color="#6B7280" 
                />
              </TouchableOpacity>
              
              {expandedSections.quality && (
                <View className="bg-green-50 rounded-lg p-4">
                  {(() => {
                    const quality = product.quality;
                    
                    // Verificar se há dados específicos de qualidade
                    const hasQualityData = quality.fabric_matrix;
                    
                    if (!hasQualityData) {
                      return (
                        <View>
                          <Text className="text-gray-700 leading-6 text-lg">
                            {String(quality.description || 'Produto de alta qualidade')}
                          </Text>
                          {quality.materials && (
                            <Text className="text-base text-gray-600 mt-2">
                              Materiais: {String(quality.materials)}
                            </Text>
                          )}
                        </View>
                      );
                    }
                    
                    return (
                      <View>
                        {/* Tecido - usando fabric_matrix */}
                        {quality.fabric_matrix && (
                          <View className="mb-4">
                            <Text className="text-lg font-semibold text-gray-800 mb-2">Tecido:</Text>
                            <Text className="text-gray-700 text-lg leading-6">{String(quality.fabric_matrix.display_name || quality.fabric_matrix.name || 'N/A')}</Text>
                            {quality.fabric_matrix.description && (
                              <Text className="text-base text-gray-600 mt-2 leading-5">
                                {String(quality.fabric_matrix.description)}
                              </Text>
                            )}
                          </View>
                        )}
                      </View>
                    );
                  })()}
                </View>
              )}
            </View>
          )}

          {/* Cuidados de conservação */}
          {product.cuidados_conservacao && (
            <View className="mb-4">
              <Text className="text-lg font-semibold mb-3">Cuidados</Text>
              <Text className="text-gray-700 leading-6">
                {product.cuidados_conservacao}
              </Text>
            </View>
          )}

          {/* Avaliações */}
          <View className="mb-4">
            <Text className="text-lg font-semibold mb-3">Avaliações</Text>
            {reviews && reviews.length > 0 ? (
              reviews.map((review: any, index: number) => (
                <View key={index} className="bg-gray-50 rounded-lg p-4 mb-3">
                  <View className="flex-row items-center mb-2">
                    {renderStars(review.rating || 5)}
                    <Text className="ml-2 text-sm text-gray-600">
                      {review.user_name || 'Usuário'}
                    </Text>
                  </View>
                  <Text className="text-gray-700">
                    {review.comment || review.text || 'Avaliação positiva'}
                  </Text>
                </View>
              ))
            ) : (
              <View className="bg-gray-50 rounded-lg p-4">
                <Text className="text-gray-600 text-center">
                  Nenhuma avaliação ainda
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Botões de ação */}
        <View className="px-4 py-4 bg-white border-t border-gray-200">
          <TouchableOpacity
            onPress={handleAddToCart}
            className="w-full bg-blue-600 rounded-lg py-4 items-center"
          >
            <Text className="text-white font-semibold text-lg">
              Adicionar ao Carrinho
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
