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

// Helper para garantir que tudo seja JSX válido
const SafeText = ({ children, ...props }: any) => {
  if (children === null || children === undefined) {
    return <Text {...props}></Text>;
  }
  if (typeof children === 'string' || typeof children === 'number') {
    return <Text {...props}>{String(children)}</Text>;
  }
  return <Text {...props}>{children}</Text>;
};

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Breakpoints responsivos
const isSmallScreen = screenWidth < 375;
const isMediumScreen = screenWidth >= 375 && screenWidth < 414;
const isLargeScreen = screenWidth >= 414;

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
          <View 
            className="bg-gray-100"
            style={{ 
              height: isSmallScreen ? 280 : isMediumScreen ? 320 : 360 
            }}
          >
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
                <SafeText className="text-gray-500 mt-2">Sem imagem disponível</SafeText>
                <SafeText className="text-gray-400 text-xs mt-1">
                  {productImages ? 'Array vazio (' + productImages.length + ')' : 'Array não existe'}
                </SafeText>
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
            className="absolute top-12 right-4 bg-black/50 rounded-full items-center justify-center"
            style={{
              width: isSmallScreen ? 36 : 40,
              height: isSmallScreen ? 36 : 40,
            }}
          >
            <Ionicons 
              name="close" 
              size={isSmallScreen ? 20 : 24} 
              color="white" 
            />
          </TouchableOpacity>

          {/* Botão de wishlist */}
          <TouchableOpacity
            onPress={handleWishlist}
            className="absolute top-12 bg-black/50 rounded-full items-center justify-center"
            style={{
              width: isSmallScreen ? 36 : 40,
              height: isSmallScreen ? 36 : 40,
              right: isSmallScreen ? 52 : 64,
            }}
          >
            <FontAwesome
              name={isFavorited ? "heart" : "heart-o"}
              size={isSmallScreen ? 16 : 20}
              color={isFavorited ? "#e63946" : "white"}
            />
          </TouchableOpacity>

          {/* Selo de exclusividade */}
          {(() => {
            const exclusivityType = product.exclusivity_type;
            if (exclusivityType && typeof exclusivityType === 'string' && exclusivityType.trim() !== '') {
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
          {product.quality && typeof product.quality === 'object' && (
            <View 
              className="absolute top-12 left-1/2 transform -translate-x-1/2 bg-black/50 rounded-full"
              style={{
                paddingHorizontal: isSmallScreen ? 8 : 12,
                paddingVertical: isSmallScreen ? 4 : 6,
              }}
            >
              <SafeText 
                className="text-white font-medium"
                style={{
                  fontSize: isSmallScreen ? 12 : 14,
                }}
              >
                {product.quality.name || product.quality.quality_name || 'Alta Qualidade'}
              </SafeText>
            </View>
          )}
        </View>

        {/* Conteúdo do modal */}
        <ScrollView className="flex-1 px-4">
          {/* Informações básicas */}
          <View 
            className="py-4"
            style={{ paddingVertical: isSmallScreen ? 12 : 16 }}
          >
            <SafeText 
              className="font-bold text-gray-900 mb-2"
              style={{ fontSize: isSmallScreen ? 20 : 24 }}
            >
              {product.name || 'Produto'}
            </SafeText>
            <SafeText 
              className="text-gray-600 mb-2"
              style={{ fontSize: isSmallScreen ? 14 : 16 }}
            >
              {product.category?.name || ''}
            </SafeText>
            <View className="flex-row items-center mb-2">
              <SafeText 
                className="font-bold text-gray-900"
                style={{ fontSize: isSmallScreen ? 24 : 28 }}
              >
                R$ {product.sale_price || product.price || '0,00'}
              </SafeText>
              {product.sale_price && (
                <SafeText 
                  className="text-gray-500 line-through ml-2"
                  style={{ fontSize: isSmallScreen ? 14 : 16 }}
                >
                  R$ {product.price || '0,00'}
                </SafeText>
              )}
            </View>
            
            {/* Rating embaixo do preço */}
            <View className="flex-row items-center mb-4">
              <FontAwesome 
                name="star" 
                size={isSmallScreen ? 14 : 16} 
                color="#FFD700" 
              />
              <SafeText 
                className="text-gray-600 ml-1"
                style={{ fontSize: isSmallScreen ? 14 : 16 }}
              >
                {(product.average_rating || 0).toFixed(1)}
              </SafeText>
            </View>
          </View>

          {/* Link para loja do vendedor */}
          {seller && typeof seller === 'object' && seller.brand_name && (
            <TouchableOpacity
              onPress={handleGoToStore}
              className="flex-row items-center mb-4 p-3 bg-gray-100 rounded-lg"
            >
              <Image
                source={{ uri: seller.profile_image }}
                className="w-10 h-10 rounded-full mr-3"
              />
              <View className="flex-1">
                <SafeText className="font-semibold text-gray-900">
                  {seller.brand_name || 'Loja'}
                </SafeText>
                <SafeText className="text-sm text-gray-600">Ver loja completa</SafeText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}

          {/* Seleção de tamanho */}
          <View 
            className="mb-4"
            style={{ marginBottom: isSmallScreen ? 12 : 16 }}
          >
            <SafeText 
              className="font-semibold mb-3"
              style={{ fontSize: isSmallScreen ? 16 : 18 }}
            >
              Tamanho
            </SafeText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View 
                className="flex-row"
                style={{ gap: isSmallScreen ? 6 : 8 }}
              >
                {product.size_table && product.size_table.sizes && Array.isArray(product.size_table.sizes) && product.size_table.sizes.map((size: any, index: number) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setSelectedSize(size.size || size.tamanho)}
                    className={`rounded-lg border ${
                      selectedSize === (size.size || size.tamanho)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300 bg-white'
                    }`}
                    style={{
                      paddingHorizontal: isSmallScreen ? 12 : 16,
                      paddingVertical: isSmallScreen ? 8 : 10,
                    }}
                  >
                    <SafeText
                      className={`font-medium ${
                        selectedSize === (size.size || size.tamanho)
                          ? 'text-blue-600'
                          : 'text-gray-700'
                      }`}
                      style={{ fontSize: isSmallScreen ? 14 : 16 }}
                    >
                      {size.size || size.tamanho || 'P'}
                    </SafeText>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Seleção de cor */}
          {product.color_variants && Array.isArray(product.color_variants) && product.color_variants.length > 0 && (
            <View 
              className="mb-4"
              style={{ marginBottom: isSmallScreen ? 12 : 16 }}
            >
              <SafeText 
                className="font-semibold mb-3"
                style={{ fontSize: isSmallScreen ? 16 : 18 }}
              >
                Cor
              </SafeText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View 
                  className="flex-row"
                  style={{ gap: isSmallScreen ? 12 : 16 }}
                >
                  {product.color_variants.map((color: any, index: number) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => setSelectedColor(color.name)}
                      className="items-center"
                    >
                      <View
                        className={`rounded-full border-2 ${
                          selectedColor === color.name
                            ? 'border-blue-500'
                            : 'border-gray-300'
                        }`}
                        style={{ 
                          backgroundColor: color.hex,
                          width: isSmallScreen ? 40 : 48,
                          height: isSmallScreen ? 40 : 48,
                        }}
                      />
                      <SafeText 
                        className="text-gray-600 mt-1"
                        style={{ fontSize: isSmallScreen ? 12 : 14 }}
                      >
                        {color.name || 'Cor'}
                      </SafeText>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Tabela de tamanhos simplificada */}
          {product.size_table && product.size_table.sizes && Array.isArray(product.size_table.sizes) && product.size_table.sizes.length > 0 && (
            <View 
              className="mb-4"
              style={{ marginBottom: isSmallScreen ? 12 : 16 }}
            >
              <TouchableOpacity 
                onPress={() => toggleSection('sizeTable')}
                className="flex-row items-center justify-between mb-3"
              >
                <SafeText 
                  className="font-semibold"
                  style={{ fontSize: isSmallScreen ? 16 : 18 }}
                >
                  Tabela de Tamanhos
                </SafeText>
                <Ionicons 
                  name={expandedSections.sizeTable ? "chevron-up" : "chevron-down"} 
                  size={isSmallScreen ? 18 : 20} 
                  color="#6B7280" 
                />
              </TouchableOpacity>
              
              {expandedSections.sizeTable && (
              <View className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                {/* Cabeçalho da tabela dinâmico */}
                {(() => {
                  // Extrair medidas do primeiro tamanho para criar o cabeçalho
                  const firstSize = product.size_table.sizes[0];
                  const measurementsString = firstSize.measurements || '';
                  
                  const parseMeasurements = (str: string) => {
                    const measures: {[key: string]: {min: string, max: string}} = {};
                    const measureRegex = /(\w+)\s+(\d+)-(\d+)cm/g;
                    let match;
                    while ((match = measureRegex.exec(str)) !== null) {
                      const measureName = match[1].toLowerCase();
                      measures[measureName] = {
                        min: match[2],
                        max: match[3]
                      };
                    }
                    return measures;
                  };
                  
                  const measurements = parseMeasurements(measurementsString);
                  const measureNames = Object.keys(measurements);
                  
                  return (
                    <View className="flex-row bg-gray-100">
                      <View 
                        className="border-r border-gray-200"
                        style={{ 
                          width: isSmallScreen ? 48 : 64,
                          padding: isSmallScreen ? 6 : 8,
                        }}
                      >
                        <SafeText 
                          className="font-semibold text-gray-900 text-center"
                          style={{ fontSize: isSmallScreen ? 10 : 12 }}
                        >
                          Tam.
                        </SafeText>
                      </View>
                      {measureNames.map((measureName, index) => (
                        <View 
                          key={index}
                          className={index < measureNames.length - 1 ? "flex-1 border-r border-gray-200" : "flex-1"}
                          style={{ padding: isSmallScreen ? 6 : 8 }}
                        >
                          <SafeText 
                            className="font-semibold text-gray-900 text-center"
                            style={{ fontSize: isSmallScreen ? 10 : 12 }}
                          >
                            {measureName.charAt(0).toUpperCase() + measureName.slice(1)}
                          </SafeText>
                          <View className="flex-row mt-1">
                            <View className="flex-1">
                              <SafeText 
                                className="text-gray-600 text-center"
                                style={{ fontSize: isSmallScreen ? 9 : 10 }}
                              >
                                Min
                              </SafeText>
                            </View>
                            <View className="flex-1">
                              <SafeText 
                                className="text-gray-600 text-center"
                                style={{ fontSize: isSmallScreen ? 9 : 10 }}
                              >
                                Max
                              </SafeText>
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  );
                })()}

                {/* Linhas da tabela */}
                {product.size_table.sizes.map((size: any, index: number) => {
                  // Processar a string de measurements dinamicamente
                  const measurementsString = size.measurements || '';
                  
                  // Extrair todas as medidas da string dinamicamente
                  const parseMeasurements = (str: string) => {
                    const measures: {[key: string]: {min: string, max: string}} = {};
                    
                    // Regex para capturar qualquer medida no formato "Nome 123-456cm"
                    const measureRegex = /(\w+)\s+(\d+)-(\d+)cm/g;
                    let match;
                    
                    while ((match = measureRegex.exec(str)) !== null) {
                      const measureName = match[1].toLowerCase();
                      measures[measureName] = {
                        min: match[2],
                        max: match[3]
                      };
                    }
                    
                    return measures;
                  };
                  
                  const measurements = parseMeasurements(measurementsString);
                  const measureNames = Object.keys(measurements);
                  
                  return (
                    <View 
                      key={index} 
                      className={index % 2 === 0 ? 'flex-row bg-white' : 'flex-row bg-gray-50'}
                    >
                      <View 
                        className="border-r border-gray-200"
                        style={{ 
                          width: isSmallScreen ? 48 : 64,
                          padding: isSmallScreen ? 6 : 8,
                        }}
                      >
                        <SafeText 
                          className="text-gray-700 text-center font-medium"
                          style={{ fontSize: isSmallScreen ? 10 : 12 }}
                        >
                          {size.size || 'PP'}
                        </SafeText>
                      </View>
                      {measureNames.map((measureName, measureIndex) => (
                        <View 
                          key={measureIndex}
                          className={measureIndex < measureNames.length - 1 ? "flex-1 border-r border-gray-200" : "flex-1"}
                          style={{ padding: isSmallScreen ? 6 : 8 }}
                        >
                          <View className="flex-row">
                            <View className="flex-1">
                              <SafeText 
                                className="text-gray-700 text-center"
                                style={{ fontSize: isSmallScreen ? 9 : 10 }}
                              >
                                {measurements[measureName]?.min || '-'}
                              </SafeText>
                            </View>
                            <View className="flex-1">
                              <SafeText 
                                className="text-gray-700 text-center"
                                style={{ fontSize: isSmallScreen ? 9 : 10 }}
                              >
                                {measurements[measureName]?.max || '-'}
                              </SafeText>
                            </View>
                          </View>
                        </View>
                      ))}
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
          {product.description && typeof product.description === 'string' && product.description.trim() !== '' && (
            <View className="mb-4">
              <Text className="text-lg font-semibold mb-3">Descrição</Text>
              <Text className="text-gray-700 leading-6">
                {String(product.description || '')}
              </Text>
            </View>
          )}

          {/* Qualidade */}
          {product.quality && typeof product.quality === 'object' && (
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
                            <SafeText className="text-lg font-semibold text-gray-800 mb-2">Tecido:</SafeText>
                            <SafeText className="text-gray-700 text-lg leading-6">{quality.fabric_matrix.display_name || quality.fabric_matrix.name || 'N/A'}</SafeText>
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
          {product.cuidados_conservacao && typeof product.cuidados_conservacao === 'string' && product.cuidados_conservacao.trim() !== '' && (
            <View className="mb-4">
              <Text className="text-lg font-semibold mb-3">Cuidados</Text>
              <Text className="text-gray-700 leading-6">
                {String(product.cuidados_conservacao || '')}
              </Text>
            </View>
          )}

          {/* Avaliações */}
          <View className="mb-4">
            <Text className="text-lg font-semibold mb-3">Avaliações</Text>
            {reviews && Array.isArray(reviews) && reviews.length > 0 ? (
              reviews.map((review: any, index: number) => (
                <View key={index} className="bg-gray-50 rounded-lg p-4 mb-3">
                  <View className="flex-row items-center mb-2">
                    {renderStars(review.rating || 5)}
                    <Text className="ml-2 text-sm text-gray-600">
                      {String(review.user_name || 'Usuário')}
                    </Text>
                  </View>
                  <Text className="text-gray-700">
                    {String(review.comment || review.text || 'Avaliação positiva')}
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
        <View 
          className="px-4 bg-white border-t border-gray-200"
          style={{ 
            paddingHorizontal: isSmallScreen ? 12 : 16,
            paddingVertical: isSmallScreen ? 12 : 16,
          }}
        >
          <TouchableOpacity
            onPress={handleAddToCart}
            className="w-full bg-blue-600 rounded-lg items-center"
            style={{
              paddingVertical: isSmallScreen ? 12 : 16,
            }}
          >
            <Text 
              className="text-white font-semibold"
              style={{ fontSize: isSmallScreen ? 16 : 18 }}
            >
              Adicionar ao Carrinho
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
