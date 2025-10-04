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
import { useProductExclusivity } from '../hooks/use-product-exclusivity';
import { ExclusivityBadge } from './ExclusivityBadge';
import { NotificationToast } from './NotificationToast';
import { useNotification } from '../hooks/use-notification';

// Helper à prova de bala para garantir que tudo seja JSX válido
const SafeText = ({ children, ...props }: any) => {
  if (children === null || children === undefined) {
    return <Text {...props}></Text>;
  }
  if (typeof children === 'string' || typeof children === 'number') {
    return <Text {...props}>{String(children)}</Text>;
  }
  if (React.isValidElement(children)) {
    return children;
  }
  return <Text {...props}>{String(children)}</Text>;
};

// Helper para garantir que componentes sempre retornem JSX válido
const SafeComponent = ({ children, fallback = null }: { children: any, fallback?: any }) => {
  if (children === null || children === undefined) {
    return fallback;
  }
  if (React.isValidElement(children)) {
    return children;
  }
  if (typeof children === 'string' || typeof children === 'number') {
    return <Text>{String(children)}</Text>;
  }
  return fallback;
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
  const { exclusivity } = useProductExclusivity(product?.id || '');
  const { notification, showWarning, showSuccess, showError, hideNotification } = useNotification();
  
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
  const handleAddToCart = async () => {
    if (product) {
      // Verificar se o produto tem tamanhos e se foi selecionado
      const hasSizes = product.size_table && product.size_table.sizes && product.size_table.sizes.length > 0;
      const hasColors = product.color_variants && product.color_variants.length > 0;
      
      if (hasSizes && !selectedSize) {
        showWarning('Selecione um tamanho para continuar');
        return;
      }
      
      if (hasColors && !selectedColor) {
        showWarning('Selecione uma cor para continuar');
        return;
      }
      
      try {
        await addItem({
          productId: product.id,
          name: product.name,
          price: product.sale_price || product.price,
          size: selectedSize,
          color: selectedColor,
          quantity: selectedQuantity,
          image: productImages[0]?.image,
        });
        
        showSuccess('Produto adicionado ao carrinho!');
        
        // Fechar modal após um pequeno delay para mostrar a notificação
        setTimeout(() => {
          onClose?.();
        }, 1500);
        
      } catch (error) {
        showError('Erro ao adicionar produto ao carrinho');
      }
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
                  {productImages && Array.isArray(productImages) ? `Array vazio (${productImages.length})` : 'Array não existe'}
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

          {/* Selo de exclusividade - Protegido */}
          {exclusivity && 
           typeof exclusivity === 'object' && 
           exclusivity.exclusivity_type && 
           typeof exclusivity.exclusivity_type === 'string' && 
           exclusivity.exclusivity_type.trim() !== '' && (
            <View className="absolute top-12 left-4">
              <SafeComponent fallback={null}>
                <ExclusivityBadge
                  type={exclusivity.exclusivity_type as any}
                  size="medium"
                />
              </SafeComponent>
            </View>
          )}

          {/* Tag de desconto */}
          {(() => {
            const salePrice = product.sale_price;
            return salePrice && 
                   salePrice !== "0.00" && 
                   salePrice !== 0 && 
                   salePrice !== "0" && 
                   Number(salePrice) > 0 && 
                   Number(salePrice) < Number(product.price);
          })() && (
            <View className="absolute top-12 right-16 bg-red-500 px-3 py-2 rounded-full">
              <Text className="text-white text-sm font-bold">
                -{Math.round(((product.price - Number(product.sale_price)) / product.price) * 100)}%
              </Text>
            </View>
          )}

          {/* Nome da qualidade no topo - Protegido */}
          {product && 
           product.quality && 
           typeof product.quality === 'object' && 
           product.quality.quality_levels && 
           typeof product.quality.quality_levels === 'object' && (
            <View 
              className="absolute top-12 left-1/2 bg-black/50 rounded-full"
              style={{
                transform: [{ translateX: -50 }],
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
                {String(product.quality.quality_levels.display_name || product.quality.quality_levels.name || 'Qualidade')}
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
              <Text 
                className="font-bold text-gray-900"
                style={{ fontSize: isSmallScreen ? 24 : 28 }}
              >
                R$ {(() => {
                  const salePrice = product.sale_price;
                  const price = product.price || 0;
                  
                  // Se sale_price é "0.00" ou 0, trata como null
                  if (salePrice === "0.00" || salePrice === 0 || salePrice === "0") {
                    return price.toFixed(2).replace('.', ',');
                  }
                  
                  // Se sale_price é válido e maior que 0, usa ele
                  if (salePrice && Number(salePrice) > 0) {
                    return Number(salePrice).toFixed(2).replace('.', ',');
                  }
                  
                  // Senão usa o preço normal
                  return price.toFixed(2).replace('.', ',');
                })()}
              </Text>
              {(() => {
                const salePrice = product.sale_price;
                return salePrice && 
                       salePrice !== "0.00" && 
                       salePrice !== 0 && 
                       salePrice !== "0" && 
                       Number(salePrice) > 0 && 
                       Number(salePrice) < Number(product.price);
              })() && (
                <Text 
                  className="text-gray-500 line-through ml-2"
                  style={{ fontSize: isSmallScreen ? 14 : 16 }}
                >
                  R$ {product.price.toFixed(2).replace('.', ',')}
                </Text>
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
                  {/* Cabeçalho com tamanhos na horizontal */}
                  <View className="flex-row bg-gray-100">
                    <View 
                      className="border-r border-gray-200"
                      style={{ 
                        width: isSmallScreen ? 60 : 80,
                        padding: isSmallScreen ? 8 : 12,
                      }}
                    >
                      <SafeText 
                        className="font-semibold text-gray-900 text-center"
                        style={{ fontSize: isSmallScreen ? 10 : 12 }}
                      >
                        Medida
                      </SafeText>
                    </View>
                    {product.size_table.sizes.map((size: any, index: number) => (
                      <View 
                        key={index}
                        className="flex-1 border-l border-gray-200"
                        style={{ 
                          padding: isSmallScreen ? 8 : 12,
                          minWidth: isSmallScreen ? 50 : 60,
                        }}
                      >
                        <SafeText 
                          className="font-semibold text-gray-900 text-center"
                          style={{ fontSize: isSmallScreen ? 10 : 12 }}
                        >
                          {size.size || 'N/A'}
                        </SafeText>
                      </View>
                    ))}
                  </View>
                  
                  {/* Linhas de medidas na vertical - baseado nos dados reais do produto */}
                  {(() => {
                    // Pegar as medidas que existem nos dados do produto
                    const firstSize = product.size_table.sizes[0];
                    if (!firstSize || !firstSize.measurements) return [];
                    
                    // Parsear a string de measurements
                    const measurementsString = firstSize.measurements;
                    const measureNames = [];
                    
                    // Regex para extrair "Nome Medida-Meda cm"
                    const measureRegex = /(\w+)\s+(\d+)-(\d+)cm/g;
                    let match;
                    
                    while ((match = measureRegex.exec(measurementsString)) !== null) {
                      measureNames.push(match[1].toLowerCase());
                    }
                    
                    return measureNames;
                  })().map((measure: string) => (
                    <View key={measure} className="flex-row border-b border-gray-200">
                      <View 
                        className="border-r border-gray-200 bg-gray-50"
                        style={{ 
                          width: isSmallScreen ? 60 : 80,
                          padding: isSmallScreen ? 8 : 12,
                        }}
                      >
                        <SafeText 
                          className="font-medium text-gray-900 text-center"
                          style={{ fontSize: isSmallScreen ? 10 : 12 }}
                        >
                          {measure.charAt(0).toUpperCase() + measure.slice(1)}
                        </SafeText>
                      </View>
                      {product.size_table.sizes.map((size: any, index: number) => {
                        // Parsear a string de measurements para extrair o valor da medida específica
                        const measurementsString = size.measurements || '';
                        const measureRegex = new RegExp(`${measure}\\s+(\\d+)-(\\d+)cm`, 'i');
                        const match = measurementsString.match(measureRegex);
                        
                        const measureValue = match ? `${match[1]}-${match[2]}` : 'N/A';
                        
                        return (
                          <View 
                            key={index}
                            className="flex-1 border-l border-gray-200"
                            style={{ 
                              padding: isSmallScreen ? 8 : 12,
                              minWidth: isSmallScreen ? 50 : 60,
                            }}
                          >
                            <SafeText 
                              className="text-gray-700 text-center"
                              style={{ fontSize: isSmallScreen ? 9 : 10 }}
                            >
                              {measureValue}
                            </SafeText>
                          </View>
                        );
                      })}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Seleção de quantidade */}
          <View className="mb-4">
            <SafeText className="text-lg font-semibold mb-3">Quantidade</SafeText>
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                className="w-10 h-10 bg-gray-200 rounded-full items-center justify-center"
              >
                <Ionicons name="remove" size={20} color="#374151" />
              </TouchableOpacity>
              <SafeText className="text-lg font-semibold mx-6">
                {selectedQuantity}
              </SafeText>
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
              <SafeText className="text-lg font-semibold mb-3">Descrição</SafeText>
              <SafeText className="text-gray-700 leading-6">
                {product.description || ''}
              </SafeText>
            </View>
          )}

          {/* Qualidade */}
          {product.quality && typeof product.quality === 'object' && (
            <View className="mb-4">
              <TouchableOpacity 
                onPress={() => toggleSection('quality')}
                className="flex-row items-center justify-between mb-3"
              >
                <SafeText className="text-lg font-semibold">Qualidade</SafeText>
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
                          <SafeText className="text-gray-700 leading-6 text-lg">
                            {String(quality.description || 'Produto de alta qualidade')}
                          </SafeText>
                          {quality.materials && (
                            <SafeText className="text-base text-gray-600 mt-2">
                              Materiais: {String(quality.materials || '')}
                            </SafeText>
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
                            <SafeText className="text-gray-700 text-lg leading-6">{String(quality.fabric_matrix.display_name || quality.fabric_matrix.name || 'N/A')}</SafeText>
                            {quality.fabric_matrix.description && (
                              <SafeText className="text-base text-gray-600 mt-2 leading-5">
                                {String(quality.fabric_matrix.description || '')}
                              </SafeText>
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
              <SafeText className="text-lg font-semibold mb-3">Cuidados</SafeText>
              <SafeText className="text-gray-700 leading-6">
                {product.cuidados_conservacao || ''}
              </SafeText>
            </View>
          )}

          {/* Avaliações */}
          <View className="mb-4">
            <SafeText className="text-lg font-semibold mb-3">Avaliações</SafeText>
            {reviews && Array.isArray(reviews) && reviews.length > 0 ? (
              reviews.map((review: any, index: number) => (
                <View key={index} className="bg-gray-50 rounded-lg p-4 mb-3">
                  <View className="flex-row items-center mb-2">
                    {renderStars(review.rating || 5)}
                    <SafeText className="ml-2 text-sm text-gray-600">
                      {review.user_name || 'Usuário'}
                    </SafeText>
                  </View>
                  <SafeText className="text-gray-700">
                    {review.comment || review.text || 'Avaliação positiva'}
                  </SafeText>
                </View>
              ))
            ) : (
              <View className="bg-gray-50 rounded-lg p-4">
                <SafeText className="text-gray-600 text-center">
                  Nenhuma avaliação ainda
                </SafeText>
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
            <SafeText 
              className="text-white font-semibold"
              style={{ fontSize: isSmallScreen ? 16 : 18 }}
            >
              Adicionar ao Carrinho
            </SafeText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Notificação elegante */}
      <NotificationToast
        visible={notification.visible}
        type={notification.type}
        message={notification.message}
        onClose={hideNotification}
        duration={3000}
      />
    </Modal>
  );
};
