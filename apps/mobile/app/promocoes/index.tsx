import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useRecommendedProducts, RecommendedProduct } from '../../hooks/products';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { useCart } from '../../contexts/CartContext';
import { SafeLayout } from '../../components/SafeLayout';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PromocoesPage() {
  const { products, loading, error, refetch } = useRecommendedProducts();
  const { addItem } = useCart();
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();

  // Estados para o modal de produto
  const [selectedProduct, setSelectedProduct] = React.useState<RecommendedProduct | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);
  
  // Estado para filtro de gênero
  const [selectedGender, setSelectedGender] = React.useState<'FEMININO' | 'MASCULINO' | 'TODOS'>('TODOS');

  // Manter cardWidth fixo e calcular espaçamento para igualar esquerda e direita
  // Ajustar padding para mover tudo 2px para a esquerda
  const paddingLeft = 8 + 2; // Aumentar esquerda
  const paddingRight = 8 - 2; // Reduzir direita
  const paddingHorizontal = 8; // Manter para cálculo do availableWidth
  const availableWidth = screenWidth - (paddingHorizontal * 2);
  
  // CardWidth fixo (não aumentar mais)
  const cardWidth = 170;
  
  // Calcular espaçamento para que esquerda e direita sejam EXATAMENTE iguais
  // Fórmula: availableWidth = espaço_esquerda + card1 + espaço_meio + card2 + espaço_direita
  // Queremos: espaço_esquerda = espaço_direita (exatamente iguais)
  const totalCardsWidth = cardWidth * 2;
  const totalSpacing = availableWidth - totalCardsWidth;
  
  // Garantir que esquerda = direita EXATAMENTE iguais
  // IMPORTANTE: O ProductCard tem className="mr-3" que adiciona 12px de margem direita
  // Precisamos compensar isso para que os espaços sejam iguais
  const productCardMarginRight = 12; // mr-3 = 12px
  
  // Fórmula: totalSpacing = espaço_esquerda + espaço_meio + espaço_direita
  // Queremos: espaço_esquerda = espaço_direita (exatamente iguais)
  // Mas o ProductCard adiciona marginRight, então precisamos compensar
  const sideSpacing = Math.floor((totalSpacing / 3) * 100) / 100; // Arredondar para baixo
  const middleSpacing = totalSpacing - (sideSpacing * 2); // O que sobrar vai para o meio
  
  // Ajustar para compensar a margem do ProductCard
  // leftSpacing = sideSpacing (normal)
  // rightSpacing = sideSpacing - productCardMarginRight (compensar a margem do card)
  const leftSpacing = sideSpacing;
  const rightSpacing = sideSpacing - productCardMarginRight; // Reduzir para compensar mr-3 do ProductCard

  const handleProductPress = (product: RecommendedProduct) => {
    setSelectedProduct(product);
    setModalVisible(true);
  };

  // Filtrar produtos por gênero
  const filteredProducts = React.useMemo(() => {
    if (selectedGender === 'TODOS') {
      return products;
    }
    
    return products.filter(product => {
      const productGender = product.gender || 'UNISEX';
      
      // Se o filtro for feminino ou masculino, mostrar produtos específicos + unisex
      return productGender === selectedGender || productGender === 'UNISEX';
    });
  }, [products, selectedGender]);

  const renderProduct = ({ item: product, index }: { item: RecommendedProduct; index: number }) => {
    const isEven = index % 2 === 0;
    // Primeiro card (esquerda): marginLeft = leftSpacing, marginRight = middleSpacing/2
    // Segundo card (direita): marginLeft = middleSpacing/2, marginRight = rightSpacing
    // Garantir que leftSpacing e rightSpacing sejam EXATAMENTE iguais
    return (
      <View 
        className="mb-4 items-center" 
        style={{ 
          width: cardWidth,
          marginLeft: isEven ? leftSpacing : (middleSpacing / 2),
          marginRight: isEven ? (middleSpacing / 2) : rightSpacing,
        }}
      >
        <ProductCard
          product={product}
          width={cardWidth}
          onPress={() => handleProductPress(product)}
        />
      </View>
    );
  };

  return (
    <>
      <Stack.Screen 
        options={{
          title: 'Promoções',
          headerShown: true,
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: '#F5F4EF',
          },
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 20,
          },
          headerTintColor: '#374151',
        }}
      />
      <SafeAreaView className="flex-1 bg-background" edges={['bottom', 'left', 'right']}>
        {/* Header customizado removido - usando header do Stack */}

        {/* Filtro de Gênero */}
        <View className="px-4 py-3">
          <View className="flex-row justify-center items-center">
            <TouchableOpacity
              onPress={() => setSelectedGender('TODOS')}
              className={`px-6 py-3 rounded-full mr-2 ${
                selectedGender === 'TODOS'
                  ? 'bg-cta'
                  : 'bg-white border border-neutral-200'
              }`}
              style={{
                shadowColor: selectedGender === 'TODOS' ? '#FF9552' : '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: selectedGender === 'TODOS' ? 0.2 : 0.05,
                shadowRadius: 4,
                elevation: selectedGender === 'TODOS' ? 3 : 1,
              }}
            >
              <Text className={`text-sm font-semibold ${
                selectedGender === 'TODOS' ? 'text-white' : 'text-text-primary'
              }`}>
                Todos
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSelectedGender('FEMININO')}
              className={`px-6 py-3 rounded-full mr-2 ${
                selectedGender === 'FEMININO'
                  ? 'bg-cta'
                  : 'bg-white border border-neutral-200'
              }`}
              style={{
                shadowColor: selectedGender === 'FEMININO' ? '#FF9552' : '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: selectedGender === 'FEMININO' ? 0.2 : 0.05,
                shadowRadius: 4,
                elevation: selectedGender === 'FEMININO' ? 3 : 1,
              }}
            >
              <Text className={`text-sm font-semibold ${
                selectedGender === 'FEMININO' ? 'text-white' : 'text-text-primary'
              }`}>
                Feminino
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setSelectedGender('MASCULINO')}
              className={`px-6 py-3 rounded-full ${
                selectedGender === 'MASCULINO'
                  ? 'bg-cta'
                  : 'bg-white border border-neutral-200'
              }`}
              style={{
                shadowColor: selectedGender === 'MASCULINO' ? '#FF9552' : '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: selectedGender === 'MASCULINO' ? 0.2 : 0.05,
                shadowRadius: 4,
                elevation: selectedGender === 'MASCULINO' ? 3 : 1,
              }}
            >
              <Text className={`text-sm font-semibold ${
                selectedGender === 'MASCULINO' ? 'text-white' : 'text-text-primary'
              }`}>
                Masculino
              </Text>
            </TouchableOpacity>
          </View>
        </View>

      {/* Lista de Produtos */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(product) => product.id}
        renderItem={renderProduct}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'flex-start' }}
        contentContainerStyle={{ paddingLeft: paddingLeft, paddingRight: paddingRight, paddingVertical: 8 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refetch}
            colors={['#FF9552']}
            tintColor="#FF9552"
          />
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-20">
            {loading ? (
              <>
                <View className="w-12 h-12 bg-gray-200 rounded-full mb-4" />
                <Text className="text-gray-600 text-center">Carregando promoções...</Text>
              </>
            ) : error ? (
              <>
                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                <Text className="text-gray-600 mt-4 text-center">
                  Erro ao carregar promoções
                </Text>
                <TouchableOpacity 
                  onPress={refetch}
                  className="mt-4 bg-primary px-4 py-2 rounded-lg"
                >
                  <Text className="text-white font-medium">Tentar novamente</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Ionicons name="pricetag-outline" size={48} color="#9CA3AF" />
                <Text className="text-gray-600 mt-4 text-center">
                  Nenhuma promoção encontrada
                </Text>
              </>
            )}
          </View>
        }
      />

      {/* Product Modal */}
      <ProductModal
        visible={modalVisible}
        product={selectedProduct}
        reviews={[]}
        recommendedProducts={filteredProducts.filter((p) => p.id !== selectedProduct?.id).slice(0, 5)}
        onClose={() => {
          setModalVisible(false);
          setSelectedProduct(null);
        }}
        onBuy={(product, options) => {
          // Validação flexível: só exige seleção se o produto tem opções disponíveis
          const hasSizes = product.sizes && product.sizes.length > 0;
          const hasColors = product.colors && product.colors.length > 0;
          
          if (hasSizes && !options?.size) {
            Alert.alert("Selecione um tamanho");
            return;
          }
          
          if (hasColors && !options?.color) {
            Alert.alert("Selecione uma cor");
            return;
          }
          addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            color: options.color,
            size: options.size,
            image: product.images?.[0]?.image || product.image || '',
          });
          Alert.alert("Produto adicionado ao carrinho!");
          setModalVisible(false);
          setSelectedProduct(null);
        }}
      />
      </SafeAreaView>
    </>
  );
}

