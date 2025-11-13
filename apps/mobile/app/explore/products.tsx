import React, { useMemo, useState, useRef, useCallback, lazy, Suspense, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, Dimensions, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeLayout } from '../../components/SafeLayout';
import { ProductCard } from '../../components/ProductCard';
import { ProductModal } from '../../components/ProductModal';
import { useProductCategories } from '../../hooks/use-product-categories';
import { useWishlist } from '../../hooks/use-wishlist';
import { Product } from '../../types/product';
import { supabase } from '../../lib/supabase';
import { ExploreSwitch } from '../../components/ExploreSwitch';

// Cache local para esta página (persiste entre montagens)
let productsCache: {
  data: any[] | null;
  lastFetched: number | null;
  filters: {
    gender: string | null;
    categoryId: string | null;
    subcategoryId: string | null;
  };
} = {
  data: null,
  lastFetched: null,
  filters: {
    gender: null,
    categoryId: null,
    subcategoryId: null,
  },
};

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

// Componente de fallback otimizado
const LoadingFallback = React.memo(({ message, size = "small" }: { message: string, size?: "small" | "large" }) => (
  <View className="flex-1 justify-center items-center py-4">
    <ActivityIndicator size={size} color="#FFA368" />
    <Text 
      style={{
        fontSize: size === "large" ? 16 : 12,
        color: '#737373',
        marginTop: 8,
      }}
    >
      {message}
    </Text>
  </View>
));

export default function ExploreProductsScreen() {
  const router = useRouter();
  const { isInWishlist, addItem, removeItem } = useWishlist();
  
  // Estados dos filtros com otimização - usar cache se disponível
  const [selectedGender, setSelectedGender] = useState<string | null>(productsCache.filters.gender || null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(productsCache.filters.categoryId || null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(productsCache.filters.subcategoryId || null);
  
  // Estados de loading granular
  const [filtersLoading, setFiltersLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(false);
  
  // Dimensões da tela para responsividade
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const baseFontSize = screenWidth * 0.04; // 4% da largura da tela
  const numColumns = 2;
  const itemWidth = (screenWidth - 48) / numColumns; // 48px de padding total

  // Buscar categorias e subcategorias
  const { 
    categories, 
    subcategories, 
    isLoading: categoriesLoading, 
    getCategoriesByGender, 
    getSubcategoriesByCategoryAndGender,
    getAvailableGenders 
  } = useProductCategories();

  // Filtros para produtos - memoizados para evitar re-renders
  const productFilters = useMemo(() => ({
    gender: selectedGender,
    categoryId: selectedCategory,
    subcategoryId: selectedSubcategory,
  }), [selectedGender, selectedCategory, selectedSubcategory]);

  // Estados locais para produtos
  const [products, setProducts] = useState<any[]>([]);
  const [productsError, setProductsError] = useState<Error | null>(null);
  const [isProductsLoading, setIsProductsLoading] = useState(false);
  
  // Verificar se o cache é válido e os filtros correspondem
  const isCacheValid = productsCache.lastFetched && (Date.now() - productsCache.lastFetched < CACHE_DURATION);
  const filtersMatch = 
    productFilters.gender === productsCache.filters.gender &&
    productFilters.categoryId === productsCache.filters.categoryId &&
    productFilters.subcategoryId === productsCache.filters.subcategoryId;
  
  // Inicializar com cache se disponível e válido
  useEffect(() => {
    if (isCacheValid && filtersMatch && productsCache.data) {
      setProducts(productsCache.data);
      setIsProductsLoading(false);
    }
  }, []); // Apenas no mount
  
  // Atualizar cache quando filtros mudarem
  useEffect(() => {
    productsCache.filters = {
      gender: selectedGender,
      categoryId: selectedCategory,
      subcategoryId: selectedSubcategory,
    };
  }, [selectedGender, selectedCategory, selectedSubcategory]);

  // Função para buscar produtos sem re-render da página
  const fetchProducts = useCallback(async (filters: any) => {
    try {
      setIsProductsLoading(true);
      setProductsError(null);

      // Buscar produtos com todos os dados necessários para o ProductModal
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select(`
          id,
          name,
          description,
          price,
          sale_price,
          status,
          is_featured,
          stock_quantity,
          gender,
          cuidados_conservacao,
          created_at,
          updated_at,
          published_at,
          sales_count,
          favorites_count,
          views_count,
          category_id,
          seller_id,
          category:product_categories!category_id(
            id,
            name,
            slug
          ),
          size_table:category_size_tables!size_chart_id(
            id,
            name,
            sizes
          ),
          images:product_images(
            id,
            image,
            alt_text,
            is_primary
          ),
          seller:seller_profiles(
            id,
            brand_name,
            profile_image,
            bio,
            average_rating,
            total_orders
          ),
          quality:product_quality(
            id,
            finishing_points,
            performance_points,
            construction_points,
            grammage_points,
            total_points,
            is_verified,
            quality_levels:quality_level_id(
              id,
              name,
              description,
              display_name
            ),
            fabric_matrix:fabric_id(
              id,
              name,
              description,
              fabric_type,
              display_name
            ),
            finishing:product_quality_finishing(
              id,
              finishing_id,
              quality_finishing(id, name, display_name, description)
            ),
            performance:product_quality_performance(
              id,
              performance_id,
              quality_performance(id, name, display_name, description)
            ),
            construction:product_quality_construction(
              id,
              construction_id,
              quality_construction(id, name, display_name, description)
            )
          ),
          inventory:product_inventory(
            id,
            size_name,
            color_name,
            quantity,
            available_quantity,
            is_active,
            size_table_id,
            subcategory_size_table_id,
            standard_color_id,
            seller_custom_color_id,
            standard_colors(name, hex_code),
            seller_custom_colors(name, hex_code)
          )
        `)
        .eq('status', 'ACTIVE')
        .not('published_at', 'is', null)
        .limit(50);

      if (productsError) {
        throw productsError;
      }

      // Aplicar filtros localmente
      let filteredProducts = productsData || [];
      
      if (filters.gender) {
        filteredProducts = filteredProducts.filter(p => p.gender === filters.gender);
      }
      
      if (filters.categoryId) {
        filteredProducts = filteredProducts.filter(p => p.category_id === filters.categoryId);
      }
      
      if (filters.subcategoryId) {
        filteredProducts = filteredProducts.filter(p => p.subcategory_id === filters.subcategoryId);
      }

      // Mapear para formato do ProductCard mantendo todos os dados necessários para o ProductModal
      const mappedProducts: any[] = filteredProducts.map(product => {
        // ✅ Construir color_variants a partir do inventory
        const colorVariantsMap = new Map<string, { name: string; hex: string }>();
        
        if (product.inventory && Array.isArray(product.inventory)) {
          product.inventory.forEach((item: any) => {
            if (item.is_active && item.available_quantity > 0) {
              // Obter nome da cor
              const colorName = item.standard_colors?.name || 
                               item.seller_custom_colors?.name || 
                               item.color_name;
              
              // Obter hex_code da cor
              const hexCode = item.standard_colors?.hex_code || 
                             item.seller_custom_colors?.hex_code || 
                             '#CCCCCC'; // Fallback para cinza
              
              if (colorName && !colorVariantsMap.has(colorName)) {
                colorVariantsMap.set(colorName, {
                  name: colorName,
                  hex: hexCode
                });
              }
            }
          });
        }
        
        const colorVariants = Array.from(colorVariantsMap.values());
        
        return {
          id: product.id,
          name: product.name,
          description: product.description, // ✅ Incluir description para o ProductModal
          price: product.price,
          sale_price: product.sale_price,
          status: product.status,
          is_featured: product.is_featured,
          published_at: product.published_at,
          sales_count: product.sales_count,
          favorites_count: product.favorites_count,
          views_count: product.views_count,
          category_id: product.category_id,
          seller_id: product.seller_id,
          cuidados_conservacao: product.cuidados_conservacao, // ✅ Incluir cuidados_conservacao para o ProductModal
          rating: 4.5, // Placeholder
          images: product.images || [], // Manter objetos completos
          // ✅ Incluir dados relacionados que o ProductModal precisa
          category: product.category || null,
          seller: product.seller || null,
          size_table: product.size_table || null, // ✅ Inclui sizes
          quality: product.quality || null, // ✅ Inclui quality com fabric_matrix, finishing, performance, construction
          inventory: product.inventory || [], // ✅ Inclui inventory com cores e tamanhos disponíveis
          color_variants: colorVariants.length > 0 ? colorVariants : product.color_variants || [], // ✅ Construir color_variants do inventory
        };
      });

      setProducts(mappedProducts);
      
      // Atualizar cache com os produtos buscados
      productsCache.data = mappedProducts;
      productsCache.lastFetched = Date.now();
    } catch (err) {
      console.error('❌ Erro ao buscar produtos:', err);
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setProductsError(error);
    } finally {
      setIsProductsLoading(false);
    }
  }, []);

  // useEffect para buscar produtos apenas quando filtros mudarem
  useEffect(() => {
    // Verificar se os filtros mudaram em relação ao cache
    const filtersChanged = 
      productFilters.gender !== productsCache.filters.gender ||
      productFilters.categoryId !== productsCache.filters.categoryId ||
      productFilters.subcategoryId !== productsCache.filters.subcategoryId;
    
    // Se os filtros são os mesmos e o cache é válido, usar cache
    if (!filtersChanged && isCacheValid && productsCache.data) {
      setProducts(productsCache.data);
      setIsProductsLoading(false);
      setProductsError(null);
      return;
    }
    
    // Se os filtros mudaram ou cache inválido, buscar novos dados
    const timeoutId = setTimeout(() => {
      setIsProductsLoading(true);
      fetchProducts(productFilters);
    }, 300); // Debounce de 300ms

    return () => clearTimeout(timeoutId);
  }, [productFilters, fetchProducts, isCacheValid]);

  // Filtrar categorias e subcategorias baseado nos filtros
  const availableGenders = getAvailableGenders();
  const filteredCategories = getCategoriesByGender(selectedGender);
  const filteredSubcategories = selectedCategory 
    ? getSubcategoriesByCategoryAndGender(selectedCategory, selectedGender)
    : [];

  // Debug para verificar gêneros disponíveis
  console.log('🔍 Gêneros disponíveis:', availableGenders);
  console.log('🔍 Categorias carregadas:', categories?.length);

  // Função para limpar filtros
  const clearFilters = useCallback(() => {
    setSelectedGender(null);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  }, []);

  // Função para lidar com mudança de gênero
  const handleGenderChange = useCallback((gender: string | null) => {
    setSelectedGender(gender);
    setSelectedCategory(null); // Limpar categoria quando mudar gênero
    setSelectedSubcategory(null); // Limpar subcategoria
  }, []);

  // Função para lidar com mudança de categoria
  const handleCategoryChange = useCallback((categoryId: string | null) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory(null); // Limpar subcategoria quando mudar categoria
  }, []);


  const [selectedProduct, setSelectedProduct] = React.useState<any | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);

  const renderProduct = useCallback(({ item: product }: { item: any }) => (
    <ProductCard
      product={product}
      width={itemWidth}
      onPress={() => {
        setSelectedProduct(product);
        setModalVisible(true);
      }}
    />
  ), [itemWidth]);

  // Loading state
  if (categoriesLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center bg-background-DEFAULT">
          <ActivityIndicator size="large" color="#FFA368" />
          <Text 
            className="text-text-secondary mt-4"
            style={{ fontSize: baseFontSize * 0.8 }}
          >
            Carregando produtos...
          </Text>
        </View>
      </SafeLayout>
    );
  }

  // Error state
  if (productsError) {
    return (
      <SafeLayout>
        <View className="flex-1 justify-center items-center p-4 bg-background-DEFAULT">
          <Text 
            className="text-error-500 text-center mb-2"
            style={{ fontSize: baseFontSize * 0.9 }}
          >
            Erro ao carregar produtos
          </Text>
                  <Text 
                    className="text-text-muted text-center text-sm"
                    style={{ fontSize: baseFontSize * 0.7 }}
                  >
                    {productsError.message}
                  </Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{
          headerShown: false,
        }}
      />
      <SafeLayout>
        <View className="flex-1 bg-background-DEFAULT">
          {/* Header único e limpo */}
          <View 
            className="bg-background-surface border-b border-neutral-200"
            style={{
              paddingTop: screenHeight * 0.04, // 4% da altura da tela
              paddingBottom: screenHeight * 0.02,
              paddingHorizontal: screenWidth * 0.04, // 4% da largura da tela
            }}
          >
            <View 
              className="flex-row items-center justify-between"
              style={{ marginBottom: screenHeight * 0.015 }}
            >
              <TouchableOpacity
                onPress={() => router.back()}
                style={{
                  padding: screenWidth * 0.02,
                  marginLeft: -screenWidth * 0.02,
                }}
              >
                <Ionicons 
                  name="arrow-back" 
                  size={screenWidth * 0.06} 
                  color="#404040" 
                />
              </TouchableOpacity>
              <View className="flex-1 items-center">
                <Text 
                  style={{
                    fontSize: baseFontSize * 1.8, // 1.8x maior que o base
                    fontWeight: 'bold',
                    color: '#171717', // text-primary
                  }}
                >
                  Explorar
                </Text>
              </View>
              <View style={{ width: screenWidth * 0.1 }} />
            </View>
            
            {/* Switch para alternar entre Lojas e Produtos */}
            <View style={{ paddingHorizontal: screenWidth * 0.04 }}>
              <ExploreSwitch currentView="products" />
            </View>
          </View>

          {/* Filtros de produtos - Lazy Loading */}
          {!categoriesLoading && (
            <Suspense fallback={<LoadingFallback message="Carregando filtros..." />}>
              <View className="bg-background-surface border-b border-neutral-200">
              {/* Filtros principais - Gênero e Categoria */}
              <View 
                className="py-4"
                style={{ paddingHorizontal: screenWidth * 0.04 }}
              >
                {/* Filtro de Gênero */}
                <View className="mb-4">
                  <Text 
                    className="text-text-primary font-semibold mb-2"
                    style={{ fontSize: baseFontSize * 0.8 }}
                  >
                    Gênero
                  </Text>
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: screenWidth * 0.04 }}
                  >
                    <TouchableOpacity
                      onPress={() => handleGenderChange(null)}
                      style={{
                        paddingHorizontal: screenWidth * 0.04,
                        paddingVertical: screenHeight * 0.008,
                        borderRadius: screenWidth * 0.1,
                        marginRight: screenWidth * 0.02,
                        backgroundColor: !selectedGender ? '#3B82F6' : '#F5F5F5',
                      }}
                    >
                      <Text style={{
                        fontSize: baseFontSize * 0.7,
                        fontWeight: '500',
                        color: !selectedGender ? '#FFFFFF' : '#404040',
                      }}>
                        Todos
                      </Text>
                    </TouchableOpacity>
                    {availableGenders.map((gender) => (
                      <TouchableOpacity
                        key={gender}
                        onPress={() => handleGenderChange(gender)}
                        style={{
                          paddingHorizontal: screenWidth * 0.04,
                          paddingVertical: screenHeight * 0.008,
                          borderRadius: screenWidth * 0.1,
                          marginRight: screenWidth * 0.02,
                          backgroundColor: selectedGender === gender ? '#3B82F6' : '#F5F5F5',
                        }}
                      >
                        <Text style={{
                          fontSize: baseFontSize * 0.7,
                          fontWeight: '500',
                          color: selectedGender === gender ? '#FFFFFF' : '#404040',
                        }}>
                          {gender === 'MASCULINO' ? 'Masculino' : gender === 'FEMININO' ? 'Feminino' : gender === 'UNISEX' ? 'Unissex' : gender}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Filtro de Categoria */}
                <View className="mb-4">
                  <Text 
                    className="text-text-primary font-semibold mb-2"
                    style={{ fontSize: baseFontSize * 0.8 }}
                  >
                    Categoria
                  </Text>
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingRight: screenWidth * 0.04 }}
                  >
                    <TouchableOpacity
                      onPress={() => handleCategoryChange(null)}
                      style={{
                        paddingHorizontal: screenWidth * 0.04,
                        paddingVertical: screenHeight * 0.008,
                        borderRadius: screenWidth * 0.1,
                        marginRight: screenWidth * 0.02,
                        backgroundColor: !selectedCategory ? '#3B82F6' : '#F5F5F5',
                      }}
                    >
                      <Text style={{
                        fontSize: baseFontSize * 0.7,
                        fontWeight: '500',
                        color: !selectedCategory ? '#FFFFFF' : '#404040',
                      }}>
                        Todas
                      </Text>
                    </TouchableOpacity>
                    {filteredCategories.map((category) => (
                      <TouchableOpacity
                        key={category.id}
                        onPress={() => handleCategoryChange(category.id)}
                        style={{
                          paddingHorizontal: screenWidth * 0.04,
                          paddingVertical: screenHeight * 0.008,
                          borderRadius: screenWidth * 0.1,
                          marginRight: screenWidth * 0.02,
                          backgroundColor: selectedCategory === category.id ? '#3B82F6' : '#F5F5F5',
                        }}
                      >
                        <Text style={{
                          fontSize: baseFontSize * 0.7,
                          fontWeight: '500',
                          color: selectedCategory === category.id ? '#FFFFFF' : '#404040',
                        }}>
                          {category.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Filtro de Subcategoria - só aparece quando categoria está selecionada */}
                {selectedCategory && filteredSubcategories.length > 0 && (
                  <View className="mb-4">
                    <Text 
                      className="text-text-primary font-semibold mb-2"
                      style={{ fontSize: baseFontSize * 0.8 }}
                    >
                      Subcategoria
                    </Text>
                    <ScrollView 
                      horizontal 
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{ paddingRight: screenWidth * 0.04 }}
                    >
                      <TouchableOpacity
                        onPress={() => setSelectedSubcategory(null)}
                        style={{
                          paddingHorizontal: screenWidth * 0.04,
                          paddingVertical: screenHeight * 0.008,
                          borderRadius: screenWidth * 0.1,
                          marginRight: screenWidth * 0.02,
                          backgroundColor: !selectedSubcategory ? '#3B82F6' : '#F5F5F5',
                        }}
                      >
                        <Text style={{
                          fontSize: baseFontSize * 0.7,
                          fontWeight: '500',
                          color: !selectedSubcategory ? '#FFFFFF' : '#404040',
                        }}>
                          Todas
                        </Text>
                      </TouchableOpacity>
                      {filteredSubcategories.map((subcategory) => (
                        <TouchableOpacity
                          key={subcategory.id}
                          onPress={() => setSelectedSubcategory(subcategory.id)}
                          style={{
                            paddingHorizontal: screenWidth * 0.04,
                            paddingVertical: screenHeight * 0.008,
                            borderRadius: screenWidth * 0.1,
                            marginRight: screenWidth * 0.02,
                            backgroundColor: selectedSubcategory === subcategory.id ? '#3B82F6' : '#F5F5F5',
                          }}
                        >
                          <Text style={{
                            fontSize: baseFontSize * 0.7,
                            fontWeight: '500',
                            color: selectedSubcategory === subcategory.id ? '#FFFFFF' : '#404040',
                          }}>
                            {subcategory.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {/* Botão de limpar filtros */}
                {(selectedGender || selectedCategory || selectedSubcategory) && (
                  <View className="flex-row justify-center">
                    <TouchableOpacity
                      onPress={clearFilters}
                      style={{
                        paddingHorizontal: screenWidth * 0.04,
                        paddingVertical: screenHeight * 0.01,
                        backgroundColor: '#F5F5F5',
                        borderRadius: screenWidth * 0.1,
                      }}
                      activeOpacity={0.7}
                    >
                      <Text 
                        style={{
                          fontSize: baseFontSize * 0.8,
                          fontWeight: '500',
                          color: '#404040',
                        }}
                      >
                        Limpar filtros
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
            </Suspense>
          )}
          
          {/* Indicador de loading sutil durante filtros */}
          {isProductsLoading && (
            <View 
              className="absolute top-0 left-0 right-0 z-10"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                paddingVertical: screenHeight * 0.01,
                alignItems: 'center',
              }}
            >
              <ActivityIndicator size="small" color="#FFA368" />
              <Text 
                style={{
                  fontSize: baseFontSize * 0.7,
                  color: '#737373',
                  marginTop: screenHeight * 0.005,
                }}
              >
                Aplicando filtros...
              </Text>
            </View>
          )}

          {/* Lista de produtos - Lazy Loading */}
          <Suspense fallback={<LoadingFallback message="Carregando produtos..." size="large" />}>
          <FlatList
            data={products}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id}
            numColumns={numColumns}
            contentContainerStyle={{ 
              padding: screenWidth * 0.04,
              paddingBottom: screenHeight * 0.1, // Espaço extra no final
            }}
            columnWrapperStyle={{ justifyContent: 'space-between' }}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={true} // Otimização de performance
            maxToRenderPerBatch={10} // Renderizar 10 itens por vez
            windowSize={10} // Manter 10 itens na memória
            initialNumToRender={6} // Renderizar 6 itens inicialmente
            getItemLayout={(data, index) => ({
              length: itemWidth + (screenWidth * 0.04), // altura do item + gap
              offset: (itemWidth + (screenWidth * 0.04)) * Math.floor(index / numColumns),
              index,
            })}
          />
          </Suspense>
        </View>
      </SafeLayout>

      {/* Modal do produto */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          visible={modalVisible}
          onClose={() => {
            setModalVisible(false);
            setSelectedProduct(null);
          }}
        />
      )}
    </>
  );
}
