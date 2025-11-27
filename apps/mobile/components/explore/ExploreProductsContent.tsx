import React, { useMemo, useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Dimensions, ScrollView, ActivityIndicator, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ProductCard } from '../ProductCard';
import { ProductModal } from '../ProductModal';
import { useProductCategories } from '../../hooks/use-product-categories';
import { useWishlist } from '../../hooks/use-wishlist';
import { supabase } from '../../lib/supabase';

// Cache local para esta view (persiste entre montagens)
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

export const ExploreProductsContent = React.memo(() => {
  const router = useRouter();
  const { isInWishlist, addItem, removeItem } = useWishlist();
  
  const [selectedGender, setSelectedGender] = useState<string | null>(productsCache.filters.gender || null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(productsCache.filters.categoryId || null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(productsCache.filters.subcategoryId || null);
  
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const baseFontSize = screenWidth * 0.04;
  const numColumns = 2;
  const itemWidth = (screenWidth - 48) / numColumns;

  const { 
    categories, 
    subcategories, 
    isLoading: categoriesLoading, 
    getCategoriesByGender, 
    getSubcategoriesByCategoryAndGender,
    getAvailableGenders 
  } = useProductCategories();

  const productFilters = useMemo(() => ({
    gender: selectedGender,
    categoryId: selectedCategory,
    subcategoryId: selectedSubcategory,
  }), [selectedGender, selectedCategory, selectedSubcategory]);

  const [products, setProducts] = useState<any[]>([]);
  const [productsError, setProductsError] = useState<Error | null>(null);
  const [isProductsLoading, setIsProductsLoading] = useState(false);
  
  // Estado para armazenar quais filtros têm produtos disponíveis
  const [availableFilters, setAvailableFilters] = useState<{
    genders: Set<string>;
    categoryIds: Set<string>;
    categoryIdsByGender: Map<string, Set<string>>; // gênero -> Set de category_ids
    subcategoryIds: Set<string>;
    subcategoryIdsByCategoryAndGender: Map<string, Set<string>>; // "categoryId_gender" -> Set de subcategory_ids
  }>({
    genders: new Set(),
    categoryIds: new Set(),
    categoryIdsByGender: new Map(),
    subcategoryIds: new Set(),
    subcategoryIdsByCategoryAndGender: new Map(),
  });
  
  const isCacheValid = productsCache.lastFetched && (Date.now() - productsCache.lastFetched < CACHE_DURATION);
  const filtersMatch = 
    productFilters.gender === productsCache.filters.gender &&
    productFilters.categoryId === productsCache.filters.categoryId &&
    productFilters.subcategoryId === productsCache.filters.subcategoryId;
  
  useEffect(() => {
    if (isCacheValid && filtersMatch && productsCache.data) {
      setProducts(productsCache.data);
      setIsProductsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    productsCache.filters = {
      gender: selectedGender,
      categoryId: selectedCategory,
      subcategoryId: selectedSubcategory,
    };
  }, [selectedGender, selectedCategory, selectedSubcategory]);

  // Função para buscar quais filtros têm produtos disponíveis
  const fetchAvailableFilters = useCallback(async () => {
    try {
      // Buscar apenas os campos necessários para verificar filtros
      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('gender, category_id, subcategory_id')
        .eq('status', 'ACTIVE')
        .not('published_at', 'is', null);

      if (productsError) {
        console.error('❌ Erro ao buscar filtros disponíveis:', productsError);
        return;
      }

      // Extrair filtros únicos que têm produtos
      const genders = new Set<string>();
      const categoryIds = new Set<string>();
      const categoryIdsByGender = new Map<string, Set<string>>();
      const subcategoryIds = new Set<string>();
      const subcategoryIdsByCategoryAndGender = new Map<string, Set<string>>();

      productsData?.forEach((product) => {
        const productGender = product.gender;
        
        if (productGender) {
          genders.add(productGender);
        }
        
        if (product.category_id) {
          categoryIds.add(product.category_id);
          
          // Armazenar categoria por gênero específico
          if (productGender) {
            if (!categoryIdsByGender.has(productGender)) {
              categoryIdsByGender.set(productGender, new Set());
            }
            categoryIdsByGender.get(productGender)!.add(product.category_id);
          }
          
          // Produtos sem gênero (null) são considerados unissex e aparecem para todos
          if (!productGender) {
            if (!categoryIdsByGender.has('UNISEX')) {
              categoryIdsByGender.set('UNISEX', new Set());
            }
            categoryIdsByGender.get('UNISEX')!.add(product.category_id);
          }
        }
        
        if (product.subcategory_id && product.category_id) {
          subcategoryIds.add(product.subcategory_id);
          
          // Armazenar subcategoria por categoria e gênero
          if (productGender) {
            const key = `${product.category_id}_${productGender}`;
            if (!subcategoryIdsByCategoryAndGender.has(key)) {
              subcategoryIdsByCategoryAndGender.set(key, new Set());
            }
            subcategoryIdsByCategoryAndGender.get(key)!.add(product.subcategory_id);
          }
          
          // Produtos sem gênero (null) são considerados unissex
          if (!productGender) {
            const unisexKey = `${product.category_id}_UNISEX`;
            if (!subcategoryIdsByCategoryAndGender.has(unisexKey)) {
              subcategoryIdsByCategoryAndGender.set(unisexKey, new Set());
            }
            subcategoryIdsByCategoryAndGender.get(unisexKey)!.add(product.subcategory_id);
          }
        }
      });

      setAvailableFilters({
        genders,
        categoryIds,
        categoryIdsByGender,
        subcategoryIds,
        subcategoryIdsByCategoryAndGender,
      });
    } catch (err) {
      console.error('❌ Erro ao buscar filtros disponíveis:', err);
    }
  }, []);

  // Buscar filtros disponíveis quando o componente montar
  useEffect(() => {
    fetchAvailableFilters();
  }, [fetchAvailableFilters]);

  const fetchProducts = useCallback(async (filters: any) => {
    try {
      setIsProductsLoading(true);
      setProductsError(null);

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
          category:product_categories!category_id(id, name, slug),
          size_table:category_size_tables!size_chart_id(id, name, sizes),
          images:product_images(id, image, alt_text, is_primary),
          seller:seller_profiles(id, brand_name, profile_image, bio, average_rating, total_orders),
          quality:product_quality(
            id,
            finishing_points,
            performance_points,
            construction_points,
            grammage_points,
            total_points,
            is_verified,
            quality_levels:quality_level_id(id, name, description, display_name),
            fabric_matrix:fabric_id(id, name, description, fabric_type, display_name),
            finishing:product_quality_finishing(id, finishing_id, quality_finishing(id, name, display_name, description)),
            performance:product_quality_performance(id, performance_id, quality_performance(id, name, display_name, description)),
            construction:product_quality_construction(id, construction_id, quality_construction(id, name, display_name, description))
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

      const mappedProducts: any[] = filteredProducts.map(product => {
        const colorVariantsMap = new Map<string, { name: string; hex: string }>();
        
        if (product.inventory && Array.isArray(product.inventory)) {
          product.inventory.forEach((item: any) => {
            if (item.is_active && item.available_quantity > 0) {
              const colorName = item.standard_colors?.name || 
                               item.seller_custom_colors?.name || 
                               item.color_name;
              
              const hexCode = item.standard_colors?.hex_code || 
                             item.seller_custom_colors?.hex_code || 
                             '#CCCCCC';
              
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
          description: product.description,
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
          cuidados_conservacao: product.cuidados_conservacao,
          rating: 4.5,
          images: product.images || [],
          category: product.category || null,
          seller: product.seller || null,
          size_table: product.size_table || null,
          quality: product.quality || null,
          inventory: product.inventory || [],
          color_variants: colorVariants.length > 0 ? colorVariants : product.color_variants || [],
        };
      });

      setProducts(mappedProducts);
      productsCache.data = mappedProducts;
      productsCache.lastFetched = Date.now();
      
      // Atualizar filtros disponíveis após buscar produtos
      // Isso garante que novos produtos apareçam nos filtros
      fetchAvailableFilters();
    } catch (err) {
      console.error('❌ Erro ao buscar produtos:', err);
      const error = err instanceof Error ? err : new Error('Erro desconhecido');
      setProductsError(error);
    } finally {
      setIsProductsLoading(false);
    }
  }, [fetchAvailableFilters]);

  useEffect(() => {
    const filtersChanged = 
      productFilters.gender !== productsCache.filters.gender ||
      productFilters.categoryId !== productsCache.filters.categoryId ||
      productFilters.subcategoryId !== productsCache.filters.subcategoryId;
    
    if (!filtersChanged && isCacheValid && productsCache.data) {
      setProducts(productsCache.data);
      setIsProductsLoading(false);
      setProductsError(null);
      return;
    }
    
    const timeoutId = setTimeout(() => {
      setIsProductsLoading(true);
      fetchProducts(productFilters);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [productFilters, fetchProducts, isCacheValid]);

  // Ordem desejada das categorias
  const categoryOrder = [
    'Camisetas e Tops',
    'Blusas e Camisas',
    'Calcas',
    'Shorts e Bermudas',
    'Saias',
    'Vestidos',
    'Praia',
    'Casacos e Jaquetas',
    'Macacoes',
    'Calcados',
    'Bolsas e Acessorios',
    'Intima e Homewear',
    'Infantil',
    'Moda Pet'
  ];

  // Função para obter o índice de ordenação de uma categoria
  const getCategoryOrderIndex = (categoryName: string): number => {
    const index = categoryOrder.findIndex(
      orderName => categoryName.toLowerCase().trim() === orderName.toLowerCase().trim()
    );
    return index === -1 ? 999 : index; // Categorias não encontradas vão para o final
  };

  // Filtrar gêneros, categorias e subcategorias para mostrar apenas aqueles que têm produtos
  const availableGenders = useMemo(() => {
    const allGenders = getAvailableGenders();
    return allGenders.filter(gender => availableFilters.genders.has(gender));
  }, [categories, availableFilters.genders]);

  const filteredCategories = useMemo(() => {
    const allCategories = getCategoriesByGender(selectedGender);
    
    let filtered: typeof allCategories = [];
    
    // Quando UNISEX for selecionado, mostrar TODAS as categorias retornadas pelo hook
    // (que já retorna todas quando UNISEX é passado)
    if (selectedGender === 'UNISEX') {
      filtered = allCategories;
    } else if (!selectedGender) {
      // Se não há gênero selecionado, mostrar todas as categorias que têm produtos
      filtered = allCategories.filter(category => availableFilters.categoryIds.has(category.id));
    } else {
      // Se há gênero selecionado (FEMININO ou MASCULINO), verificar se a categoria tem produtos naquele gênero
      // ou se a categoria é unissex (gender null) e tem produtos unissex
      const genderCategoryIds = availableFilters.categoryIdsByGender.get(selectedGender) || new Set();
      const unisexCategoryIds = availableFilters.categoryIdsByGender.get('UNISEX') || new Set();
      
      filtered = allCategories.filter(category => {
        // Categoria tem produtos no gênero selecionado
        if (genderCategoryIds.has(category.id)) return true;
        
        // Categoria é unissex (gender null) e tem produtos unissex
        // ou categoria específica do gênero mas também tem produtos unissex
        if (unisexCategoryIds.has(category.id)) return true;
        
        return false;
      });
    }
    
    // Ordenar categorias de acordo com a ordem desejada
    return filtered.sort((a, b) => {
      const indexA = getCategoryOrderIndex(a.name);
      const indexB = getCategoryOrderIndex(b.name);
      return indexA - indexB;
    });
  }, [categories, selectedGender, availableFilters.categoryIds, availableFilters.categoryIdsByGender, getCategoriesByGender]);

  const filteredSubcategories = useMemo(() => {
    if (!selectedCategory) return [];
    const allSubcategories = getSubcategoriesByCategoryAndGender(selectedCategory, selectedGender);
    
    // Quando UNISEX for selecionado, mostrar TODAS as subcategorias retornadas pelo hook
    // (que já retorna todas quando UNISEX é passado)
    if (selectedGender === 'UNISEX') {
      return allSubcategories;
    }
    
    // Se não há gênero selecionado, mostrar todas as subcategorias que têm produtos
    if (!selectedGender) {
      return allSubcategories.filter(subcategory => availableFilters.subcategoryIds.has(subcategory.id));
    }
    
    const key = `${selectedCategory}_${selectedGender}`;
    const unisexKey = `${selectedCategory}_UNISEX`;
    
    const genderSubcategoryIds = availableFilters.subcategoryIdsByCategoryAndGender.get(key) || new Set();
    const unisexSubcategoryIds = availableFilters.subcategoryIdsByCategoryAndGender.get(unisexKey) || new Set();
    
    return allSubcategories.filter(subcategory => {
      // Subcategoria tem produtos no gênero selecionado
      if (genderSubcategoryIds.has(subcategory.id)) return true;
      
      // Subcategoria tem produtos unissex (aparece para todos os gêneros)
      if (unisexSubcategoryIds.has(subcategory.id)) return true;
      
      return false;
    });
  }, [subcategories, selectedCategory, selectedGender, availableFilters.subcategoryIds, availableFilters.subcategoryIdsByCategoryAndGender, getSubcategoriesByCategoryAndGender]);

  const clearFilters = useCallback(() => {
    setSelectedGender(null);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  }, []);

  const handleGenderChange = useCallback((gender: string | null) => {
    setSelectedGender(gender);
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  }, []);

  const handleCategoryChange = useCallback((categoryId: string | null) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory(null);
  }, []);

  const [selectedProduct, setSelectedProduct] = React.useState<any | null>(null);
  const [modalVisible, setModalVisible] = React.useState(false);
  
  // Estados para colapso de filtros
  const [isFiltersCollapsed, setIsFiltersCollapsed] = useState(false);
  const filtersHeight = useRef(new Animated.Value(1)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const wasManuallyExpanded = useRef(false); // Flag para rastrear expansão manual
  const scrollYWhenExpanded = useRef(0); // Posição do scroll quando expandido manualmente
  const scrollThreshold = 50; // Pixels de scroll antes de colapsar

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

  // Função para colapsar/expandir filtros
  const toggleFilters = useCallback((collapse: boolean, isManual = false, currentScrollY = 0) => {
    setIsFiltersCollapsed(collapse);
    
    // Se foi expansão manual pelo botão, marcar a flag e salvar posição do scroll
    if (!collapse && isManual) {
      wasManuallyExpanded.current = true;
      scrollYWhenExpanded.current = currentScrollY;
    } else if (collapse) {
      // Quando colapsar, resetar a flag
      wasManuallyExpanded.current = false;
    }
    
    Animated.parallel([
      Animated.timing(filtersHeight, {
        toValue: collapse ? 0 : 1,
        duration: 300,
        useNativeDriver: false,
      }),
      Animated.timing(buttonOpacity, {
        toValue: collapse ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [filtersHeight, buttonOpacity]);

  // Handler de scroll para detectar movimento
  const handleScroll = useCallback((event: any) => {
    const currentScrollY = event.nativeEvent.contentOffset.y;
    const scrollDelta = currentScrollY - lastScrollY.current;
    const { contentSize, layoutMeasurement } = event.nativeEvent;
    const isNearBottom = contentSize.height - layoutMeasurement.height - currentScrollY < 100;
    
    // Se os filtros estão expandidos
    if (!isFiltersCollapsed) {
      // Se foi expandido manualmente, verificar se já passou tempo suficiente desde a expansão
      if (wasManuallyExpanded.current) {
        const scrollSinceExpanded = currentScrollY - scrollYWhenExpanded.current;
        // Colapsar se scrollou para baixo (delta positivo) e já passou um pouco desde a expansão
        // Isso evita colapso imediato mas permite colapso após qualquer scroll para baixo
        if (scrollDelta > scrollThreshold && scrollSinceExpanded > 20 && currentScrollY > 100) {
          toggleFilters(true, false, currentScrollY);
        }
      } else {
        // Se foi expandido automaticamente, colapsar ao scrollar para baixo
        if (scrollDelta > scrollThreshold && currentScrollY > 100) {
          toggleFilters(true, false, currentScrollY);
        }
      }
    } 
    // Se os filtros estão colapsados, expandir apenas se scrollar significativamente para cima
    // E não estiver perto do final da página
    else if (scrollDelta < -scrollThreshold * 1.5 && !isNearBottom && currentScrollY > 0) {
      // Resetar flag de expansão manual ao expandir automaticamente
      wasManuallyExpanded.current = false;
      toggleFilters(false, false, currentScrollY);
    }
    
    lastScrollY.current = currentScrollY;
  }, [isFiltersCollapsed, toggleFilters]);

  // Calcular altura máxima dos filtros (deve estar antes dos early returns)
  const maxFiltersHeight = useMemo(() => {
    let height = 0;
    if (availableGenders && availableGenders.length > 0) height += screenHeight * 0.08; // Gênero
    if (filteredCategories && filteredCategories.length > 0) height += screenHeight * 0.08; // Categoria
    if (selectedCategory && filteredSubcategories && filteredSubcategories.length > 0) height += screenHeight * 0.08; // Subcategoria
    if (selectedGender || selectedCategory || selectedSubcategory) height += screenHeight * 0.06; // Botão limpar
    return height + screenHeight * 0.02; // Padding extra
  }, [availableGenders, filteredCategories, selectedCategory, filteredSubcategories, selectedGender, selectedSubcategory, screenHeight]);

  if (categoriesLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-background-DEFAULT">
        <ActivityIndicator size="large" color="#FFA368" />
        <Text className="text-text-secondary mt-4" style={{ fontSize: baseFontSize * 0.8 }}>
          Carregando produtos...
        </Text>
      </View>
    );
  }

  if (productsError) {
    return (
      <View className="flex-1 justify-center items-center p-4 bg-background-DEFAULT">
        <Text className="text-error-500 text-center mb-2" style={{ fontSize: baseFontSize * 0.9 }}>
          Erro ao carregar produtos
        </Text>
        <Text className="text-text-muted text-center text-sm" style={{ fontSize: baseFontSize * 0.7 }}>
          {productsError.message}
        </Text>
      </View>
    );
  }

  return (
    <>
      <View className="flex-1 bg-background-DEFAULT">
        {/* Filtros de produtos com animação de colapso */}
        {!categoriesLoading && (
          <Animated.View 
            className="bg-background-surface border-b border-neutral-200"
            style={{
              maxHeight: filtersHeight.interpolate({
                inputRange: [0, 1],
                outputRange: [0, maxFiltersHeight],
              }),
              overflow: 'hidden',
            }}
          >
            <View 
              className="py-4"
              style={{ paddingHorizontal: screenWidth * 0.04 }}
            >
              {/* Filtro de Gênero - Só aparece se houver gêneros com produtos */}
              {availableGenders.length > 0 && (
                <View className="mb-4">
                  <Text className="text-text-primary font-semibold mb-2" style={{ fontSize: baseFontSize * 0.8 }}>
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
              )}

              {/* Filtro de Categoria - Só aparece se houver categorias com produtos */}
              {filteredCategories.length > 0 && (
                <View className="mb-4">
                  <Text className="text-text-primary font-semibold mb-2" style={{ fontSize: baseFontSize * 0.8 }}>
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
              )}

              {/* Filtro de Subcategoria */}
              {selectedCategory && filteredSubcategories.length > 0 && (
                <View className="mb-4">
                  <Text className="text-text-primary font-semibold mb-2" style={{ fontSize: baseFontSize * 0.8 }}>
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
                    <Text style={{
                      fontSize: baseFontSize * 0.8,
                      fontWeight: '500',
                      color: '#404040',
                    }}>
                      Limpar filtros
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </Animated.View>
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
            <Text style={{
              fontSize: baseFontSize * 0.7,
              color: '#737373',
              marginTop: screenHeight * 0.005,
            }}>
              Aplicando filtros...
            </Text>
          </View>
        )}

        {/* Lista de produtos */}
        <FlatList
          data={products}
          renderItem={renderProduct}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          contentContainerStyle={{ 
            padding: screenWidth * 0.04,
            paddingBottom: screenHeight * 0.1,
          }}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          initialNumToRender={6}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          getItemLayout={(data, index) => ({
            length: itemWidth + (screenWidth * 0.04),
            offset: (itemWidth + (screenWidth * 0.04)) * Math.floor(index / numColumns),
            index,
          })}
        />

        {/* Botão flutuante para expandir filtros quando colapsados */}
        <Animated.View
          style={{
            position: 'absolute',
            top: screenHeight * 0.15,
            right: screenWidth * 0.04,
            opacity: buttonOpacity,
            zIndex: 1000,
            pointerEvents: isFiltersCollapsed ? 'auto' : 'none',
          }}
        >
          <TouchableOpacity
            onPress={() => {
              toggleFilters(false, true, lastScrollY.current); // Marcar como expansão manual com posição atual
            }}
            style={{
              backgroundColor: '#3B82F6',
              borderRadius: screenWidth * 0.12,
              padding: screenWidth * 0.03,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
            }}
            activeOpacity={0.8}
          >
            <Ionicons 
              name="filter" 
              size={screenWidth * 0.06} 
              color="#FFFFFF" 
            />
          </TouchableOpacity>
        </Animated.View>
      </View>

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
});

ExploreProductsContent.displayName = 'ExploreProductsContent';

