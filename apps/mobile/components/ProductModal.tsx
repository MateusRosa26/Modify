import React, { useState, useMemo, useCallback, useEffect } from 'react';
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
import { QualityBadge } from './QualityBadge';
import { NotificationToast } from './NotificationToast';
import { useNotification } from '../hooks/use-notification';
import { useProductInventory } from '../hooks/inventory/use-product-inventory';
import { useProductReviews } from '../hooks/use-product-reviews';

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
  const { notification, showWarning, showSuccess, showError, hideNotification } = useNotification();
  
  // ✅ CORREÇÃO: Só chamar hooks quando há produto válido para evitar warnings
  const productId = product?.id || '';
  const hasValidProduct = !!productId;
  const { exclusivity } = useProductExclusivity(hasValidProduct ? productId : '');
  const { inventory, isSizeAvailable, getAvailableQuantity } = useProductInventory(hasValidProduct ? productId : '');
  const { data: productReviews } = useProductReviews(hasValidProduct ? productId : '');
  
  // ✅ DEBUG: Log quality data
  useEffect(() => {
    if (product?.quality) {
      console.log('🔍 ProductModal - Quality data (FULL):', JSON.stringify({
        productId: product?.id,
        productName: product?.name,
        qualityObject: product.quality,
        hasFinishing: !!product.quality.finishing,
        hasPerformance: !!product.quality.performance,
        hasConstruction: !!product.quality.construction,
        finishingCount: product.quality.finishing?.length || 0,
        performanceCount: product.quality.performance?.length || 0,
        constructionCount: product.quality.construction?.length || 0,
        finishingFirstItem: product.quality.finishing?.[0],
        finishingKeys: product.quality.finishing?.[0] ? Object.keys(product.quality.finishing[0]) : []
      }, null, 2));
    }
  }, [product?.quality, product?.id, product?.name]);
  
  // ✅ DEBUG: Log inventory data - só quando há produto válido
  useEffect(() => {
    if (!hasValidProduct) {
      return; // Não logar quando não há produto válido
    }
    
    if (inventory && inventory.length > 0) {
      console.log('📦 ProductModal - Inventory loaded:', {
        productId: product?.id,
        productName: product?.name,
        inventoryCount: inventory.length,
        inventory: inventory.map(item => ({
          id: item.id,
          size: item.sizeName,
          color: item.colorName,
          available: item.availableQuantity
        }))
      });
    } else if (product?.id) {
      // Só mostrar warning se realmente há um produto mas sem inventário
      console.log('⚠️ ProductModal - No inventory data for product:', {
        productId: product?.id,
        productName: product?.name,
        inventoryLength: inventory?.length || 0
      });
    }
  }, [inventory, product?.id, product?.name, hasValidProduct]);
  
  // Estados locais
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageDimensions, setImageDimensions] = useState<{width: number, height: number} | null>(null);
  const [showFullImage, setShowFullImage] = useState(false); // Toggle para imagem completa vs crop
  const [showModeIndicator, setShowModeIndicator] = useState(false); // Indicador de modo ativo
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    quality: false,
    description: false,
    care: false,
    reviews: false,
    sizeTable: false
  });

  // Verificar se produto está nos favoritos
  const isFavorited = isInWishlist(product?.id || '');

  // ✅ CORREÇÃO: Resetar seleções quando o produto muda
  useEffect(() => {
    if (product?.id) {
      console.log('🔄 Product changed, resetting selections:', {
        productId: product.id,
        productName: product.name,
        previousSelectedSize: selectedSize,
        previousSelectedColor: selectedColor
      });
      setSelectedSize('');
      setSelectedColor('');
      setSelectedQuantity(1);
      setCurrentImageIndex(0);
      setExpandedSections({
        quality: false,
        description: false,
        care: false,
        reviews: false,
        sizeTable: false
      });
    }
  }, [product?.id]);

  // Dados do produto
  const productImages = useMemo(() => {
    return product?.images || [];
  }, [product?.images]);

  const sizeTable = useMemo(() => {
    // Verificar diferentes estruturas possíveis de size_table
    if (!product?.size_table) return [];
    
    // Se size_table.sizes é um array, usar diretamente
    if (Array.isArray(product.size_table.sizes)) {
      return product.size_table.sizes;
    }
    
    // Se size_table é um objeto com propriedades de tamanhos
    if (typeof product.size_table === 'object' && product.size_table !== null) {
      // Verificar se tem propriedades que indicam tamanhos
      const possibleSizeKeys = ['sizes', 'size_list', 'available_sizes', 'tamanhos'];
      for (const key of possibleSizeKeys) {
        if (Array.isArray(product.size_table[key])) {
          return product.size_table[key];
        }
      }
    }
    
    return [];
  }, [product?.size_table]);

  // ✅ NOVA FUNÇÃO: Verificar se uma combinação tamanho+cor existe no inventory
  const isCombinationAvailable = useCallback((sizeName: string, colorName: string): boolean => {
    if (!inventory || inventory.length === 0) {
      console.log('⚠️ isCombinationAvailable: No inventory data, returning true');
      return true;
    }

    // Verificar se existe a combinação exata no inventory
    const hasCombo = inventory.some(item => 
      item.sizeName === sizeName && 
      item.colorName === colorName &&
      item.isActive && 
      item.availableQuantity > 0
    );

    console.log('🔍 isCombinationAvailable:', {
      sizeName,
      colorName,
      hasCombo,
      inventory: inventory.map(item => ({
        size: item.sizeName,
        color: item.colorName,
        available: item.availableQuantity
      }))
    });

    return hasCombo;
  }, [inventory]);

  // ✅ NOVA FUNÇÃO: Obter cores disponíveis para um tamanho específico
  const getAvailableColorsForSize = useCallback((sizeName: string): string[] => {
    if (!inventory || inventory.length === 0) {
      return [];
    }

    const colors = inventory
      .filter(item => 
        item.sizeName === sizeName && 
        item.isActive && 
        item.availableQuantity > 0
      )
      .map(item => item.colorName)
      .filter((color): color is string => color !== null && color !== undefined);

    return [...new Set(colors)]; // Remove duplicatas
  }, [inventory]);

  // ✅ NOVA FUNÇÃO: Obter tamanhos disponíveis para uma cor específica
  const getAvailableSizesForColor = useCallback((colorName: string): string[] => {
    if (!inventory || inventory.length === 0) {
      return [];
    }

    const sizes = inventory
      .filter(item => 
        item.colorName === colorName && 
        item.isActive && 
        item.availableQuantity > 0
      )
      .map(item => item.sizeName)
      .filter((size): size is string => size !== null && size !== undefined);

    return [...new Set(sizes)]; // Remove duplicatas
  }, [inventory]);

  // Função para verificar se um tamanho está disponível (NÃO restringir por cor)
  const isSizeAvailableForProduct = useCallback((sizeName: string): boolean => {
    if (!inventory || inventory.length === 0) {
      console.log('⚠️ isSizeAvailableForProduct: No inventory data, returning true for', sizeName);
      return true;
    }

    // ✅ TAMANHO NÃO RESTRINGE - sempre mostrar tamanhos que existem no inventory
    const hasStock = inventory.some(item => 
      item.sizeName === sizeName && 
      item.isActive && 
      item.availableQuantity > 0
    );

    console.log('🔍 isSizeAvailableForProduct (no restriction):', {
      sizeName,
      hasStock,
      matchingItems: inventory.filter(item => item.sizeName === sizeName)
    });

    return hasStock;
  }, [inventory]);

  // ✅ NOVA FUNÇÃO: Verificar se uma cor está disponível (SIM restringir por tamanho)
  const isColorAvailableForProduct = useCallback((colorName: string): boolean => {
    if (!inventory || inventory.length === 0) {
      console.log('⚠️ isColorAvailableForProduct: No inventory data, returning true for', colorName);
      return true;
    }

    let result: boolean;

    // Se há tamanho selecionado, verificar combinação
    if (selectedSize) {
      result = isCombinationAvailable(selectedSize, colorName);
      console.log('🔍 isColorAvailableForProduct (with size):', {
        colorName,
        selectedSize,
        result
      });
      return result;
    }

    // Se não há tamanho selecionado, verificar se a cor existe no inventory
    const hasStock = inventory.some(item => 
      item.colorName === colorName && 
      item.isActive && 
      item.availableQuantity > 0
    );
    
    console.log('🔍 isColorAvailableForProduct (no size):', {
      colorName,
      hasStock,
      matchingItems: inventory.filter(item => item.colorName === colorName)
    });

    return hasStock;
  }, [inventory, selectedSize, isCombinationAvailable]);

  // Função para obter a quantidade disponível de um tamanho (considerando cor selecionada)
  const getSizeAvailableQuantity = useCallback((sizeName: string): number => {
    if (!inventory || inventory.length === 0) {
      return 0;
    }

    const sizeItems = inventory.filter(item => {
      const sizeMatches = item.sizeName === sizeName;
      const colorMatches = !selectedColor || item.colorName === selectedColor;
      return sizeMatches && colorMatches && item.isActive;
    });

    return sizeItems.reduce((total, item) => total + item.availableQuantity, 0);
  }, [inventory, selectedColor]);

  const seller = useMemo(() => {
    return product?.seller || {};
  }, [product?.seller]);

  // ✅ REMOVIDO: useEffect de reset automático (agora está nos onPress)

  // Usar avaliações do banco de dados
  const reviews = useMemo(() => {
    if (productReviews && productReviews.length > 0) {
      return productReviews.map(review => ({
        rating: review.rating,
        user_name: review.user?.first_name 
          ? `${review.user.first_name}${review.user.last_name ? ' ' + review.user.last_name : ''}`
          : 'Usuário',
        comment: review.content,
        text: review.content,
      }));
    }
    return [];
  }, [productReviews]);

  // Função para calcular o melhor modo de redimensionamento
  const getOptimalResizeMode = (imageWidth: number, imageHeight: number, containerWidth: number, containerHeight: number) => {
    const imageAspectRatio = imageWidth / imageHeight;
    const containerAspectRatio = containerWidth / containerHeight;
    
    // Se as proporções são muito diferentes (diferença > 30%), use 'contain' para evitar cortes excessivos
    const aspectRatioDifference = Math.abs(imageAspectRatio - containerAspectRatio) / Math.max(imageAspectRatio, containerAspectRatio);
    
    if (aspectRatioDifference > 0.3) {
      return 'contain';
    }
    
    // Para proporções similares, use 'cover' para preencher o espaço sem barras
    return 'cover';
  };

  // Função para lidar com o carregamento da imagem
  const handleImageLoad = (event: any) => {
    const { width, height } = event.nativeEvent.source;
    setImageDimensions({ width, height });
  };

  // Função para determinar o melhor estilo baseado no toggle
  const getImageStyle = () => {
    if (showFullImage) {
      // Modo imagem completa - sem cortes, pode ter barras
      return {
        width: '100%' as const,
        height: '100%' as const,
        resizeMode: 'contain' as const,
        backgroundColor: '#f9fafb',
      };
    } else {
      // Modo crop inteligente - preenche espaço, pode cortar
      if (!imageDimensions) return {
        width: '100%' as const,
        height: '100%' as const,
        resizeMode: 'cover' as const,
      };
      
      const { width, height } = imageDimensions;
      const imageAspectRatio = width / height;
      
      // Para imagens muito verticais (roupas), usar cover com foco no centro
      if (imageAspectRatio < 0.8) {
        return {
          width: '100%' as const,
          height: '100%' as const,
          resizeMode: 'cover' as const,
          alignSelf: 'center' as const,
        };
      }
      
      // Para imagens muito horizontais, usar cover com foco no centro
      if (imageAspectRatio > 1.3) {
        return {
          width: '100%' as const,
          height: '100%' as const,
          resizeMode: 'cover' as const,
          alignSelf: 'center' as const,
        };
      }
      
      // Para proporções normais, usar cover padrão
      return {
        width: '100%' as const,
        height: '100%' as const,
        resizeMode: 'cover' as const,
      };
    }
  };

  // Função para adicionar ao carrinho
  const handleAddToCart = async () => {
    if (product) {
      console.log('🛒 handleAddToCart called:', {
        productId: product.id,
        productName: product.name,
        selectedSize,
        selectedColor,
        selectedQuantity,
        sizeTable: sizeTable?.length || 0,
        colorVariants: product.color_variants?.length || 0
      });
      
      // Verificar se o produto tem tamanhos e se foi selecionado
      const hasSizes = sizeTable && sizeTable.length > 0;
      const hasColors = product.color_variants && product.color_variants.length > 0;
      
      console.log('🔍 Validation checks:', {
        hasSizes,
        hasColors,
        selectedSize,
        selectedColor,
        sizeTableLength: sizeTable?.length || 0,
        colorVariantsLength: product.color_variants?.length || 0
      });
      
      if (hasSizes && !selectedSize) {
        console.log('❌ Size validation failed: hasSizes=true, selectedSize=', selectedSize);
        showWarning('Selecione um tamanho para continuar');
        return;
      }
      
      if (hasSizes && selectedSize && !isSizeAvailableForProduct(selectedSize)) {
        console.log('❌ Size availability check failed:', selectedSize);
        showWarning('Este tamanho não está disponível no momento');
        return;
      }
      
      if (hasColors && !selectedColor) {
        console.log('❌ Color validation failed: hasColors=true, selectedColor=', selectedColor);
        showWarning('Selecione uma cor para continuar');
        return;
      }
      
      try {
        const itemToAdd = {
          productId: product.id,
          name: product.name,
          price: product.sale_price || product.price,
          size: selectedSize,
          color: selectedColor,
          quantity: selectedQuantity,
          image: productImages[0]?.image,
        };
        
        console.log('📦 Calling addItem with:', itemToAdd);
        console.log('📦 Item details:', {
          hasSize: !!selectedSize,
          hasColor: !!selectedColor,
          sizeValue: selectedSize,
          colorValue: selectedColor,
          sizeType: typeof selectedSize,
          colorType: typeof selectedColor
        });
        
        await addItem(itemToAdd);
        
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
    console.log('❤️ [PRODUCT MODAL] handleWishlist chamado');
    console.log('❤️ [PRODUCT MODAL] Product:', JSON.stringify(product, null, 2));
    console.log('❤️ [PRODUCT MODAL] isFavorited:', isFavorited);
    console.log('❤️ [PRODUCT MODAL] addToWishlist function:', typeof addToWishlist);
    
    if (product?.id) {
      if (isFavorited) {
        console.log('❤️ [PRODUCT MODAL] Removendo da wishlist:', product.id);
        removeFromWishlist(product.id);
      } else {
        console.log('❤️ [PRODUCT MODAL] Adicionando à wishlist. Product completo:', product);
        console.log('❤️ [PRODUCT MODAL] Chamando addToWishlist com product completo');
        addToWishlist(product);
      }
    } else {
      console.error('❌ [PRODUCT MODAL] Product ID não encontrado!');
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
              <View className="w-full h-full overflow-hidden bg-gray-50">
                <Image
                  source={{ uri: productImages[currentImageIndex]?.image }}
                  style={getImageStyle()}
                  onError={(error) => {
                    // Erro ao carregar imagem
                  }}
                  onLoad={handleImageLoad}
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

          {/* Navegação entre imagens */}
          {productImages.length > 1 && (
            <>
              {/* Botão anterior */}
              <TouchableOpacity
                onPress={() => setCurrentImageIndex(prev => prev > 0 ? prev - 1 : productImages.length - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 rounded-full items-center justify-center"
                style={{
                  width: isSmallScreen ? 36 : 40,
                  height: isSmallScreen ? 36 : 40,
                }}
              >
                <Ionicons 
                  name="chevron-back" 
                  size={isSmallScreen ? 20 : 24} 
                  color="white" 
                />
              </TouchableOpacity>

              {/* Botão próximo */}
              <TouchableOpacity
                onPress={() => setCurrentImageIndex(prev => prev < productImages.length - 1 ? prev + 1 : 0)}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 rounded-full items-center justify-center"
                style={{
                  width: isSmallScreen ? 36 : 40,
                  height: isSmallScreen ? 36 : 40,
                }}
              >
                <Ionicons 
                  name="chevron-forward" 
                  size={isSmallScreen ? 20 : 24} 
                  color="white" 
                />
              </TouchableOpacity>

              {/* Indicadores de imagem */}
              <View className="absolute bottom-4 left-0 right-0 flex-row justify-center">
                {productImages.map((_, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setCurrentImageIndex(index)}
                    className={index === currentImageIndex ? 'w-2 h-2 rounded-full mx-1 bg-white' : 'w-2 h-2 rounded-full mx-1 bg-white/50'}
                  />
                ))}
              </View>
            </>
          )}

          {/* Botão de fechar */}
          <TouchableOpacity
            onPress={onClose}
            className="absolute top-4 right-4 bg-black/50 rounded-full items-center justify-center"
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
            className="absolute top-4 bg-black/50 rounded-full items-center justify-center"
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

          {/* Botão toggle para alternar entre imagem completa e crop */}
          <TouchableOpacity
            onPress={() => {
              setShowFullImage(!showFullImage);
              setShowModeIndicator(true);
              setTimeout(() => setShowModeIndicator(false), 2000);
            }}
            className="absolute top-4 bg-black/50 rounded-full items-center justify-center"
            style={{
              width: isSmallScreen ? 36 : 40,
              height: isSmallScreen ? 36 : 40,
              right: isSmallScreen ? 88 : 104,
            }}
          >
            <Ionicons
              name={showFullImage ? "scan" : "crop"}
              size={isSmallScreen ? 16 : 20}
              color="white"
            />
          </TouchableOpacity>


          {/* Indicador de modo ativo */}
          {showModeIndicator && (
            <View className="absolute top-16 left-1/2 -translate-x-1/2 bg-black/70 rounded-lg px-3 py-2">
              <SafeText className="text-white text-sm font-medium">
                {showFullImage ? 'Imagem Completa' : 'Crop Inteligente'}
              </SafeText>
            </View>
          )}

          {/* HIERARQUIA DE TAGS NO MODAL */}
          
          {/* QUALIDADE removida da imagem - agora está ao lado do nome do produto */}

          {/* 3. EXCLUSIVIDADE - Embaixo da qualidade (apenas unique_piece e upcycling) */}
          {exclusivity && 
           (exclusivity.exclusivity_type === 'unique_piece' || exclusivity.exclusivity_type === 'upcycling') && (
            <View className="absolute top-10 left-2">
              <ExclusivityBadge 
                type={exclusivity.exclusivity_type as any}
                size="small"
              />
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
            {/* Tag de qualidade acima do nome */}
            {product && 
             product.quality && 
             typeof product.quality === 'object' && 
             product.quality.quality_levels && 
             typeof product.quality.quality_levels === 'object' && (
              <View className="mb-2 self-start">
                <QualityBadge 
                  qualityLevel={product.quality.quality_levels.name || product.quality.quality_levels.display_name || 'basico'}
                  size="large"
                />
              </View>
            )}
            {/* Nome do produto */}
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
                {sizeTable && sizeTable.length > 0 && sizeTable.map((size: any, index: number) => {
                  // Extrair o nome do tamanho de diferentes estruturas possíveis
                  const sizeName = size.size || size.tamanho || size.name || size.label || size;
                  const isAvailable = isSizeAvailableForProduct(sizeName);
                  const availableQuantity = getSizeAvailableQuantity(sizeName);
                  
                  return (
                    <TouchableOpacity
                      key={index}
                      onPress={() => {
                        if (isAvailable) {
                          // ✅ NOVA LÓGICA: Permitir desmarcar ou trocar tamanho
                          if (selectedSize === sizeName) {
                            // Desmarcar tamanho atual
                            console.log('🔄 Desmarcando tamanho:', sizeName);
                            setSelectedSize('');
                            // ✅ RESETAR COR quando desmarcar tamanho
                            if (selectedColor) {
                              console.log('⚠️ Desmarcando tamanho, resetando cor:', selectedColor);
                              setSelectedColor('');
                            }
                          } else {
                            // Selecionar novo tamanho
                            console.log('🔄 Selecionando tamanho:', sizeName, 'anterior:', selectedSize);
                            setSelectedSize(sizeName);
                            // ✅ NÃO resetar cor - manter seleção se for compatível
                          }
                        }
                      }}
                      disabled={!isAvailable}
                      className={`rounded-lg border ${
                        !isAvailable
                          ? 'border-gray-200 bg-gray-100'
                          : selectedSize === sizeName
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 bg-white'
                      }`}
                      style={{
                        paddingHorizontal: isSmallScreen ? 12 : 16,
                        paddingVertical: isSmallScreen ? 8 : 10,
                        opacity: isAvailable ? 1 : 0.5,
                      }}
                    >
                      <SafeText
                        className={`font-medium ${
                          !isAvailable
                            ? 'text-gray-400'
                            : selectedSize === sizeName
                            ? 'text-blue-600'
                            : 'text-gray-700'
                        }`}
                        style={{ fontSize: isSmallScreen ? 14 : 16 }}
                      >
                        {sizeName}
                      </SafeText>
                      {!isAvailable && (
                        <SafeText
                          className="text-xs text-gray-400 mt-1"
                          style={{ fontSize: isSmallScreen ? 10 : 12 }}
                        >
                          Esgotado
                        </SafeText>
                      )}
                      {isAvailable && availableQuantity > 0 && availableQuantity <= 5 && (
                        <SafeText
                          className="text-xs text-orange-500 mt-1"
                          style={{ fontSize: isSmallScreen ? 10 : 12 }}
                        >
                          {availableQuantity} restantes
                        </SafeText>
                      )}
                    </TouchableOpacity>
                  );
                })}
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
                  {product.color_variants.map((color: any, index: number) => {
                    const isAvailable = isColorAvailableForProduct(color.name);
                    
                    return (
                      <TouchableOpacity
                        key={index}
                        onPress={() => {
                          if (isAvailable) {
                            // ✅ NOVA LÓGICA: Permitir desmarcar cor (NÃO resetar tamanho)
                            if (selectedColor === color.name) {
                              // Desmarcar cor atual
                              console.log('🔄 Desmarcando cor:', color.name);
                              setSelectedColor('');
                              // ✅ NÃO resetar tamanho - manter seleção
                            } else {
                              // Selecionar nova cor
                              console.log('🔄 Selecionando cor:', color.name, 'anterior:', selectedColor);
                              setSelectedColor(color.name);
                              // ✅ NÃO resetar tamanho - cor não restringe tamanho
                            }
                          }
                        }}
                        disabled={!isAvailable}
                        className="items-center"
                        style={{ opacity: isAvailable ? 1 : 0.4 }}
                      >
                        <View
                          className={`rounded-full border-2 ${
                            !isAvailable
                              ? 'border-gray-300'
                              : selectedColor === color.name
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
                          className={`mt-1 ${!isAvailable ? 'text-gray-400' : 'text-gray-600'}`}
                          style={{ fontSize: isSmallScreen ? 12 : 14 }}
                        >
                          {color.name || 'Cor'}
                        </SafeText>
                        {!isAvailable && (
                          <SafeText 
                            className="text-xs text-gray-400"
                            style={{ fontSize: isSmallScreen ? 10 : 11 }}
                          >
                            Indisponível
                          </SafeText>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Tabela de tamanhos simplificada */}
          {sizeTable && sizeTable.length > 0 && (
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
              
              {expandedSections.sizeTable && (() => {
                // Extrair todas as medidas únicas dos tamanhos
                const getAllMeasurements = () => {
                  const measureSet = new Set<string>();
                  
                  sizeTable.forEach((size: any) => {
                    if (size.measurements) {
                      if (typeof size.measurements === 'string') {
                        // Parsear string de measurements
                        const measurementsString = size.measurements;
                        const measureRegex = /(\w+)\s+(\d+)-(\d+)cm/g;
                        let match;
                        
                        while ((match = measureRegex.exec(measurementsString)) !== null) {
                          measureSet.add(match[1].toLowerCase());
                        }
                      } else if (typeof size.measurements === 'object') {
                        // Se measurements é um objeto, usar as chaves
                        Object.keys(size.measurements).forEach(key => measureSet.add(key));
                      }
                    }
                  });
                  
                  // Se não encontrou medidas, usar padrão
                  if (measureSet.size === 0) {
                    return ['bust', 'waist', 'hips', 'length'];
                  }
                  
                  return Array.from(measureSet);
                };
                
                const measurements = getAllMeasurements();
                
                // Mapear nomes de medidas para português (versões curtas)
                const getMeasureName = (measure: string) => {
                  const measureMap: { [key: string]: string } = {
                    'bust': 'Torax',
                    'torax': 'Torax',
                    'chest': 'Torax',
                    'waist': 'Cintura',
                    'cintura': 'Cintura',
                    'hips': 'Quadril',
                    'quadril': 'Quadril',
                    'length': 'Comp.',
                    'comprimento': 'Comp.',
                    'shoulder': 'Ombro',
                    'ombro': 'Ombro',
                    'sleeve': 'Manga',
                    'manga': 'Manga',
                  };
                  
                  return measureMap[measure.toLowerCase()] || measure.charAt(0).toUpperCase() + measure.slice(1);
                };
                
                // Função para obter valor da medida de um tamanho
                const getMeasureValue = (size: any, measure: string): string => {
                  if (size.measurements) {
                    if (typeof size.measurements === 'string') {
                      // Parsear string de measurements
                      const measurementsString = size.measurements;
                      const measureRegex = new RegExp(`${measure}\\s+(\\d+)-(\\d+)cm`, 'i');
                      const match = measurementsString.match(measureRegex);
                      return match ? `${match[1]}-${match[2]}` : 'N/A';
                    } else if (typeof size.measurements === 'object' && size.measurements[measure]) {
                      // Se measurements é um objeto, usar o valor diretamente
                      const measureData = size.measurements[measure];
                      if (typeof measureData === 'object' && measureData.min && measureData.max) {
                        return `${measureData.min}-${measureData.max}`;
                      } else if (typeof measureData === 'string' || typeof measureData === 'number') {
                        return String(measureData);
                      }
                    }
                  }
                  return 'N/A';
                };
                
                return (
                  <View className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    {/* Cabeçalho com medidas na horizontal */}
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
                          Tamanho
                        </SafeText>
                      </View>
                      {measurements.map((measure: string, index: number) => (
                        <View 
                          key={index}
                          className="flex-1 border-l border-gray-200"
                          style={{ 
                            padding: isSmallScreen ? 8 : 12,
                            minWidth: isSmallScreen ? 55 : 70,
                          }}
                        >
                          <SafeText 
                            className="font-semibold text-gray-900 text-center"
                            style={{ fontSize: isSmallScreen ? 10 : 12 }}
                            numberOfLines={1}
                            adjustsFontSizeToFit={true}
                            minimumFontScale={0.8}
                          >
                            {getMeasureName(measure)}
                          </SafeText>
                        </View>
                      ))}
                    </View>
                    
                    {/* Linhas de tamanhos na vertical */}
                    {sizeTable.map((size: any, index: number) => {
                      const sizeName = size.size || size.tamanho || size.name || size.label || size;
                      return (
                        <View key={index} className="flex-row border-b border-gray-200">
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
                              {sizeName}
                            </SafeText>
                          </View>
                          {measurements.map((measure: string, measureIndex: number) => {
                            const measureValue = getMeasureValue(size, measure);
                            return (
                              <View 
                                key={measureIndex}
                                className="flex-1 border-l border-gray-200"
                                style={{ 
                                  padding: isSmallScreen ? 8 : 12,
                                  minWidth: isSmallScreen ? 55 : 70,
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
                      );
                    })}
                  </View>
                );
              })()}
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
                            Produto de alta qualidade
                          </SafeText>
                        </View>
                      );
                    }
                    
                    return (
                      <View>
                        {/* Tecido */}
                        {quality.fabric_matrix && (
                          <View className="mb-4">
                            <SafeText className="text-lg font-semibold text-gray-800 mb-2">Tecido:</SafeText>
                            <SafeText className="text-gray-700 text-base font-medium">
                              {quality.fabric_matrix.display_name || quality.fabric_matrix.name || 'N/A'}
                            </SafeText>
                            {quality.fabric_matrix.description && (
                              <SafeText className="text-sm text-gray-600 mt-1 leading-4">
                                {quality.fabric_matrix.description}
                              </SafeText>
                            )}
                          </View>
                        )}

                        {/* Acabamentos */}
                        {quality.finishing && quality.finishing.length > 0 && (
                          <View className="mb-4">
                            <SafeText className="text-lg font-semibold text-gray-800 mb-2">Acabamentos:</SafeText>
                            {quality.finishing.map((item: any, index: number) => {
                              // A estrutura retornada pelo Supabase é aninhada
                              const finishingData = item.quality_finishing || {};
                              return (
                                <View key={index} className="mb-2">
                                  <SafeText className="text-gray-700 text-base font-medium">
                                    • {finishingData.display_name || finishingData.name || 'N/A'}
                                  </SafeText>
                                  {finishingData.description && (
                                    <SafeText className="text-sm text-gray-600 ml-4 leading-4">
                                      {finishingData.description}
                                    </SafeText>
                                  )}
                                </View>
                              );
                            })}
                          </View>
                        )}

                        {/* Performance */}
                        {quality.performance && quality.performance.length > 0 && (
                          <View className="mb-4">
                            <SafeText className="text-lg font-semibold text-gray-800 mb-2">Performance:</SafeText>
                            {quality.performance.map((item: any, index: number) => {
                              // A estrutura retornada pelo Supabase é aninhada
                              const performanceData = item.quality_performance || {};
                              return (
                                <View key={index} className="mb-2">
                                  <SafeText className="text-gray-700 text-base font-medium">
                                    • {performanceData.display_name || performanceData.name || 'N/A'}
                                  </SafeText>
                                  {performanceData.description && (
                                    <SafeText className="text-sm text-gray-600 ml-4 leading-4">
                                      {performanceData.description}
                                    </SafeText>
                                  )}
                                </View>
                              );
                            })}
                          </View>
                        )}

                        {/* Confecção */}
                        {quality.construction && quality.construction.length > 0 && (
                          <View className="mb-4">
                            <SafeText className="text-lg font-semibold text-gray-800 mb-2">Confecção:</SafeText>
                            {quality.construction.map((item: any, index: number) => {
                              // A estrutura retornada pelo Supabase é aninhada
                              const constructionData = item.quality_construction || {};
                              return (
                                <View key={index} className="mb-2">
                                  <SafeText className="text-gray-700 text-base font-medium">
                                    • {constructionData.display_name || constructionData.name || 'N/A'}
                                  </SafeText>
                                  {constructionData.description && (
                                    <SafeText className="text-sm text-gray-600 ml-4 leading-4">
                                      {constructionData.description}
                                    </SafeText>
                                  )}
                                </View>
                              );
                            })}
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
