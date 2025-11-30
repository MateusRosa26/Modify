import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  Alert,
  Dimensions,
  Image,
  Modal,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  useSellerProducts,
  SellerProduct,
} from "../../../hooks/products";
import { SafeLayout } from "../../../components/SafeLayout";
import { DiscountModal } from "../../../components/discounts/DiscountModal";

type ProductStatus = "ACTIVE" | "DRAFT" | "ARCHIVED";

const ProductItem = ({ product, onTogglePause }: { product: SellerProduct; onTogglePause: (productId: string, currentStatus: string) => void }) => {
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-success-100 text-success-800";
      case "draft":
        return "bg-neutral-100 text-neutral-700";
      case "archived":
        return "bg-error-100 text-error-800";
      case "sold_out":
        return "bg-warning-100 text-warning-800";
      case "discontinued":
        return "bg-neutral-200 text-neutral-600";
      default:
        return "bg-neutral-100 text-neutral-700";
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "Ativo";
      case "draft":
        return "Rascunho";
      case "archived":
        return "Pausado";
      case "sold_out":
        return "Esgotado";
      case "discontinued":
        return "Descontinuado";
      default:
        return status;
    }
  };

  const handleViewDetails = () => {
    router.push(`/seller-dashboard/products/${product.id}/`);
  };

  const handleEdit = () => {
    if (product.status === 'DRAFT') {
      // Para rascunhos, ir para o wizard para retomar o cadastro
      router.push(`/seller-dashboard/products/wizard?productId=${product.id}`);
    } else {
      // Para produtos ativos, ir para a tela de edição
      router.push(`/seller-dashboard/products/${product.id}/edit`);
    }
  };

  const handleOptions = () => {
    setShowOptionsModal(true);
  };

  const handleCloseModal = () => {
    setShowOptionsModal(false);
  };

  const handleOptionPress = (action: 'view' | 'edit' | 'pause') => {
    setShowOptionsModal(false);
    if (action === 'view') {
      handleViewDetails();
    } else if (action === 'edit') {
      handleEdit();
    } else if (action === 'pause') {
      onTogglePause(product.id, product.status);
    }
  };

  const isPaused = product.status === 'ARCHIVED';
  // Produtos podem ser pausados se estiverem ACTIVE ou já estiverem ARCHIVED (para reativar)
  // DRAFT não pode ser pausado (ainda não foi publicado)
  const canBePaused = product.status === 'ACTIVE' || product.status === 'ARCHIVED';

  // Obter primeira imagem do produto (priorizar imagem primária)
  const productImage = product.images && product.images.length > 0
    ? product.images.find(img => img.is_primary)?.image || product.images[0]?.image
    : null;

  return (
    <TouchableOpacity 
      className="bg-cardBg-primary rounded-xl p-4 mb-3 shadow-sm border border-neutral-100"
      onPress={handleViewDetails}
    >
      <View className="flex-row">
        {/* Product Image */}
        {productImage ? (
          <Image 
            source={{ uri: productImage }} 
            className="w-20 h-20 rounded-lg mr-4"
            resizeMode="cover"
          />
        ) : (
          <View className="w-20 h-20 bg-neutral-200 rounded-lg mr-4 items-center justify-center">
            <Text className="text-icon-neutral">
              <Ionicons name="image-outline" size={24} color="currentColor" />
            </Text>
          </View>
        )}

        {/* Product Info */}
        <View className="flex-1">
          <View className="flex-row items-start justify-between mb-2">
            <Text
              className="font-semibold text-text-primary flex-1 mr-2"
              numberOfLines={2}
            >
              {product.name}
            </Text>
            <View className="items-end">
              {product.sale_price && product.sale_price > 0 ? (
                <>
                  <Text className="font-bold text-success-600 text-base">
                    R$ {product.sale_price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Text>
                  <Text className="text-error-500 line-through text-xs">
                    R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Text>
                  {product.discount_value && (
                    <View className="bg-success-100 px-1.5 py-0.5 rounded-full mt-0.5">
                      <Text className="text-success-700 text-xs font-semibold">
                        -{product.discount_value}%
                      </Text>
                    </View>
                  )}
                </>
              ) : (
                <Text className="font-bold text-text-primary text-base">
                  R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
              )}
            </View>
          </View>

                      <View className="flex-row items-center mb-2">
                        <View
                          className={`px-2 py-1 rounded-full ${getStatusColor(product.status)}`}
                        >
                          <Text className="text-xs font-medium">
                            {getStatusText(product.status)}
                          </Text>
                        </View>
                      </View>

                                            {/* Categoria e Gênero do Produto */}
                      <View className="mb-2">
                        <Text className="text-xs text-text-muted mb-1">Categoria e Gênero:</Text>
                        <View className="flex-row gap-2 flex-wrap">
                          {/* Categoria */}
                          {product.categories ? (
                            <View className="px-2 py-1 bg-info-100 rounded-full">
                              <Text className="text-xs text-info-700 font-medium">
                                {product.categories.name}
                              </Text>
                            </View>
                          ) : (
                            <View className="px-2 py-1 bg-neutral-100 rounded-full">
                              <Text className="text-xs text-neutral-500 font-medium">
                                Sem categoria
                              </Text>
                            </View>
                          )}
                          
                          {/* Gênero */}
                          {product.gender ? (
                            <View className="px-2 py-1 bg-secondary-100 rounded-full">
                              <Text className="text-xs text-secondary-700 font-medium">
                                {product.gender === 'FEMININO' ? 'Feminino' : 
                                 product.gender === 'MASCULINO' ? 'Masculino' : 'Unisex'}
                              </Text>
                            </View>
                          ) : (
                            <View className="px-2 py-1 bg-neutral-100 rounded-full">
                              <Text className="text-xs text-neutral-500 font-medium">
                                Sem gênero
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>

                      {/* Cores disponíveis - mostra todas as cores do inventário (mesmo esgotadas) */}
                      {(() => {
                        // Agrupar cores do inventário (mesmo que esgotadas)
                        const colorMap = new Map<string, { available: number; total: number }>();
                        
                        if (product.inventory) {
                          product.inventory
                            .filter(inv => inv.color_name && inv.is_active !== false)
                            .forEach(inv => {
                              if (inv.color_name) {
                                const existing = colorMap.get(inv.color_name) || { available: 0, total: 0 };
                                colorMap.set(inv.color_name, {
                                  available: existing.available + (inv.available_quantity || 0),
                                  total: existing.total + (inv.quantity || 0)
                                });
                              }
                            });
                        }
                        
                        const colors = Array.from(colorMap.entries()).map(([name, stock]) => ({
                          name,
                          available: stock.available,
                          total: stock.total,
                          isOutOfStock: stock.available === 0 && stock.total > 0
                        }));
                        
                        return colors.length > 0 ? (
                          <View className="mb-2">
                            <Text className="text-xs text-text-muted mb-1">Cores:</Text>
                            <View className="flex-row flex-wrap">
                              {colors.slice(0, 3).map((colorInfo, index) => {
                                // Tentar encontrar hex code do color_variants
                                const colorVariant = product.color_variants?.find((v: any) => v.name === colorInfo.name);
                                const hexCode = colorVariant?.hex || '#9CA3AF';
                                
                                return (
                                  <View
                                    key={index}
                                    className={`mr-1 px-2 py-1 rounded-full flex-row items-center ${
                                      colorInfo.isOutOfStock 
                                        ? 'bg-error-50 opacity-70' 
                                        : 'bg-blue-50'
                                    }`}
                                  >
                                    <View 
                                      className="w-2 h-2 rounded-full mr-1 border border-neutral-300"
                                      style={{ backgroundColor: hexCode }}
                                    />
                                    <Text className={`text-xs capitalize ${
                                      colorInfo.isOutOfStock 
                                        ? 'text-error-600' 
                                        : 'text-blue-700'
                                    }`}>
                                      {colorInfo.name}
                                    </Text>
                                    {colorInfo.isOutOfStock && (
                                      <Text className="text-error-500 text-xs ml-1">●</Text>
                                    )}
                                  </View>
                                );
                              })}
                              {colors.length > 3 && (
                                <View className="px-2 py-1 bg-neutral-100 rounded-full">
                                  <Text className="text-xs text-text-muted">
                                    +{colors.length - 3}
                                  </Text>
                                </View>
                              )}
                            </View>
                          </View>
                        ) : null;
                      })()}

          <View className="flex-row items-center justify-end">
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                handleOptions();
              }}
            >
              <Text className="text-icon-neutral">
                <Ionicons name="ellipsis-horizontal" size={20} color="currentColor" />
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Modal de Opções */}
      <Modal
        visible={showOptionsModal}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <TouchableOpacity
          activeOpacity={1}
          className="flex-1 bg-black/50 items-center justify-center px-4"
          onPress={handleCloseModal}
        >
          <TouchableOpacity
            activeOpacity={1}
            className="bg-cardBg-primary rounded-2xl w-full max-w-sm shadow-xl"
            onPress={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <View className="px-6 pt-6 pb-4 border-b border-neutral-200">
              <Text className="text-lg font-semibold text-text-primary">
                Opções do Produto
              </Text>
              <Text className="text-sm text-text-secondary mt-1">
                {product.name}
              </Text>
            </View>

            {/* Opções */}
            <View className="py-2">
              <TouchableOpacity
                className="flex-row items-center px-6 py-4 active:bg-neutral-50"
                onPress={() => handleOptionPress('view')}
              >
                <View className="w-10 h-10 bg-info-100 rounded-full items-center justify-center mr-3">
                  <Ionicons name="eye-outline" size={20} color="#3B82F6" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-medium text-text-primary">
                    Ver Detalhes
                  </Text>
                  <Text className="text-sm text-text-secondary">
                    Visualizar informações completas
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
              </TouchableOpacity>

              {product.status === 'DRAFT' ? (
                <TouchableOpacity
                  className="flex-row items-center px-6 py-4 active:bg-neutral-50"
                  onPress={() => handleOptionPress('edit')}
                >
                  <View className="w-10 h-10 bg-cta rounded-full items-center justify-center mr-3">
                    <Ionicons name="play-outline" size={20} color="#FFFFFF" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-medium text-text-primary">
                      Retomar Cadastro
                    </Text>
                    <Text className="text-sm text-text-secondary">
                      Continuar de onde parou
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  className="flex-row items-center px-6 py-4 active:bg-neutral-50"
                  onPress={() => handleOptionPress('edit')}
                >
                  <View className="w-10 h-10 bg-brand-100 rounded-full items-center justify-center mr-3">
                    <Ionicons name="create-outline" size={20} color="#FF9552" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-medium text-text-primary">
                      Editar
                    </Text>
                    <Text className="text-sm text-text-secondary">
                      Modificar informações do produto
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                </TouchableOpacity>
              )}

              {canBePaused && (
                <TouchableOpacity
                  className="flex-row items-center px-6 py-4 active:bg-neutral-50"
                  onPress={() => handleOptionPress('pause')}
                >
                  <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${isPaused ? 'bg-success-100' : 'bg-warning-100'}`}>
                    <Ionicons 
                      name={isPaused ? "play-outline" : "pause-outline"} 
                      size={20} 
                      color={isPaused ? "#10B981" : "#F59E0B"} 
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-medium text-text-primary">
                      {isPaused ? "Reativar Produto" : "Pausar Produto"}
                    </Text>
                    <Text className="text-sm text-text-secondary">
                      {isPaused 
                        ? "Tornar o produto visível novamente" 
                        : "Ocultar temporariamente da loja"
                      }
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>

            {/* Botão Cancelar */}
            <View className="px-6 pb-6 pt-2">
              <TouchableOpacity
                className="bg-neutral-100 rounded-xl py-3 items-center"
                onPress={handleCloseModal}
              >
                <Text className="text-base font-medium text-text-secondary">
                  Cancelar
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </TouchableOpacity>
  );
};

export default function SellerProducts() {
  const { products, isLoading, error, refetch, updateProduct, isUpdating } = useSellerProducts();
  const [filter, setFilter] = useState<"all" | ProductStatus>("all");
  
  // Responsividade
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
  const isTablet = screenWidth > 768;
  const baseFontSize = screenWidth * 0.04;
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilterExpanded, setStatusFilterExpanded] = useState(true);
  const [categoryFilterExpanded, setCategoryFilterExpanded] = useState(false);
  const [genderFilterExpanded, setGenderFilterExpanded] = useState(false);

  // Debug: Log dos dados
  console.log("SellerProducts - products:", products);
  console.log("SellerProducts - isLoading:", isLoading);
  console.log("SellerProducts - error:", error);
  
  // Debug específico para categorias
  if (products && products.length > 0) {
    console.log("Debug - Primeiro produto:", {
      id: products[0].id,
      name: products[0].name,
      category_id: products[0].category_id,
      categories: products[0].categories
    });
  }

  const filtered = useMemo(() => {
    if (!products) return [];
    
    let filteredProducts = products;
    
    // Filtro por status
    if (filter !== "all") {
      filteredProducts = filteredProducts.filter((p) => p.status === filter);
    }
    
    // Filtro por categoria
    if (categoryFilter !== "all") {
      filteredProducts = filteredProducts.filter((p) => p.categories?.id === categoryFilter);
    }
    
    // Filtro por gênero
    if (genderFilter !== "all") {
      filteredProducts = filteredProducts.filter((p) => p.gender === genderFilter);
    }
    
    return filteredProducts;
  }, [filter, categoryFilter, genderFilter, products]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleTogglePause = useCallback((productId: string, currentStatus: string) => {
    const isPaused = currentStatus === 'ARCHIVED';
    const newStatus = isPaused ? 'ACTIVE' : 'ARCHIVED';
    const actionText = isPaused ? 'reativar' : 'pausar';
    
    Alert.alert(
      isPaused ? "Reativar Produto" : "Pausar Produto",
      isPaused 
        ? "Tem certeza que deseja reativar este produto? Ele ficará visível na loja novamente."
        : "Tem certeza que deseja pausar este produto? Ele ficará oculto temporariamente da loja.",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        {
          text: isPaused ? "Reativar" : "Pausar",
          style: isPaused ? "default" : "destructive",
          onPress: () => {
            updateProduct(
              { id: productId, data: { status: newStatus } },
              {
                onSuccess: () => {
                  Alert.alert(
                    "Sucesso",
                    `Produto ${isPaused ? 'reativado' : 'pausado'} com sucesso!`
                  );
                  refetch();
                },
                onError: (error: any) => {
                  Alert.alert(
                    "Erro",
                    `Não foi possível ${actionText} o produto. Tente novamente.`
                  );
                  console.error(`Erro ao ${actionText} produto:`, error);
                }
              }
            );
          }
        }
      ]
    );
  }, [updateProduct, refetch]);

  return (
    <SafeLayout className="flex-1 bg-background">
      {/* Header */}
      <View 
        className="bg-cardBg-primary border-b border-neutral-100"
        style={{
          paddingHorizontal: screenWidth * 0.04,
          paddingTop: screenHeight * 0.01,
          paddingBottom: screenHeight * 0.02,
        }}
      >
        <View className="flex-row items-center justify-between">
          <View style={{ flex: 1, marginRight: 16 }}>
            <Text className="text-2xl font-bold text-text-primary">
              Meus Produtos
            </Text>
            <Text className="text-text-secondary mt-1">
              {products?.length || 0} produtos no catálogo
            </Text>
          </View>
          <TouchableOpacity
            className="bg-cta rounded-xl px-4 py-3 flex-row items-center"
            onPress={() => router.push("/seller-dashboard/products/wizard/")}
          >
            <Ionicons 
              name="add" 
              size={20} 
              color="white" 
            />
            <Text className="text-white font-medium ml-2">
              Criar Produto
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Tabs Navigation */}
      <View 
        className="bg-cardBg-primary border-b border-neutral-100"
        style={{
          paddingHorizontal: screenWidth * 0.04,
          paddingVertical: 12,
        }}
      >
        <View className="flex-row bg-neutral-100 rounded-xl p-1">
          <TouchableOpacity
            className="flex-1 py-3 rounded-lg bg-white shadow-sm"
            onPress={() => router.push("/seller-dashboard/products")}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons 
                name="cube-outline" 
                size={20} 
                color="#3B82F6"
              />
              <Text className="ml-2 font-medium text-cta">
                Produtos
              </Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity
            className="flex-1 py-3 rounded-lg"
            onPress={() => router.push("/seller-dashboard/products/discounts")}
          >
            <View className="flex-row items-center justify-center">
              <Ionicons 
                name="pricetag-outline" 
                size={20} 
                color="#6B7280"
              />
              <Text className="ml-2 font-medium text-text-secondary">
                Descontos
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter/Sort Bar - Status */}
      <View className="px-4 py-3 bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity 
          className="flex-row items-center justify-between mb-2"
          onPress={() => setStatusFilterExpanded(!statusFilterExpanded)}
        >
          <Text className="text-sm font-medium text-text-secondary">Filtrar por Status:</Text>
          <Ionicons 
            name={statusFilterExpanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color="#6B7280" 
          />
        </TouchableOpacity>
        {statusFilterExpanded && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${filter === "all" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setFilter("all")}
              >
                <Text className={`text-sm font-medium ${filter === "all" ? "text-white" : "text-text-secondary"}`}>
                  Todos
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${filter === "ACTIVE" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setFilter("ACTIVE")}
              >
                <Text className={`text-sm font-medium ${filter === "ACTIVE" ? "text-white" : "text-text-secondary"}`}>
                  Ativos
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${filter === "DRAFT" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setFilter("DRAFT")}
              >
                <Text className={`text-sm font-medium ${filter === "DRAFT" ? "text-white" : "text-text-secondary"}`}>
                  Rascunhos
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${filter === "ARCHIVED" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setFilter("ARCHIVED")}
              >
                <Text className={`text-sm font-medium ${filter === "ARCHIVED" ? "text-white" : "text-text-secondary"}`}>
                  Arquivados
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Filtro por Categoria */}
      <View className="px-4 py-3 bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity 
          className="flex-row items-center justify-between mb-2"
          onPress={() => setCategoryFilterExpanded(!categoryFilterExpanded)}
        >
          <Text className="text-sm font-medium text-text-secondary">Filtrar por Categoria:</Text>
          <Ionicons 
            name={categoryFilterExpanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color="#6B7280" 
          />
        </TouchableOpacity>
        {categoryFilterExpanded && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${categoryFilter === "all" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setCategoryFilter("all")}
              >
                <Text className={`text-sm font-medium ${categoryFilter === "all" ? "text-white" : "text-text-secondary"}`}>
                  Todas
                </Text>
              </TouchableOpacity>
              {products && Array.from(new Set(products.map(p => p.categories?.id).filter(Boolean))).map((categoryId) => {
                const category = products.find(p => p.categories?.id === categoryId)?.categories;
                if (!category) return null;
                return (
                  <TouchableOpacity 
                    key={categoryId}
                    className={`rounded-full px-4 py-2 ${categoryFilter === categoryId ? "bg-cta" : "bg-neutral-100"}`}
                    onPress={() => setCategoryFilter(categoryId)}
                  >
                    <Text className={`text-sm font-medium ${categoryFilter === categoryId ? "text-white" : "text-text-secondary"}`}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>

      {/* Filtro por Gênero */}
      <View className="px-4 py-3 bg-cardBg-primary border-b border-neutral-100">
        <TouchableOpacity 
          className="flex-row items-center justify-between mb-2"
          onPress={() => setGenderFilterExpanded(!genderFilterExpanded)}
        >
          <Text className="text-sm font-medium text-text-secondary">Filtrar por Gênero:</Text>
          <Ionicons 
            name={genderFilterExpanded ? "chevron-up" : "chevron-down"} 
            size={20} 
            color="#6B7280" 
          />
        </TouchableOpacity>
        {genderFilterExpanded && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-2">
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${genderFilter === "all" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setGenderFilter("all")}
              >
                <Text className={`text-sm font-medium ${genderFilter === "all" ? "text-white" : "text-text-secondary"}`}>
                  Todos
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${genderFilter === "FEMININO" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setGenderFilter("FEMININO")}
              >
                <Text className={`text-sm font-medium ${genderFilter === "FEMININO" ? "text-white" : "text-text-secondary"}`}>
                  Feminino
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${genderFilter === "MASCULINO" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setGenderFilter("MASCULINO")}
              >
                <Text className={`text-sm font-medium ${genderFilter === "MASCULINO" ? "text-white" : "text-text-secondary"}`}>
                  Masculino
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                className={`rounded-full px-4 py-2 ${genderFilter === "UNISEX" ? "bg-cta" : "bg-neutral-100"}`}
                onPress={() => setGenderFilter("UNISEX")}
              >
                <Text className={`text-sm font-medium ${genderFilter === "UNISEX" ? "text-white" : "text-text-secondary"}`}>
                  Unisex
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Loading State */}
      {isLoading && (
        <View className="flex-1 items-center justify-center py-12">
          <View className="w-24 h-24 bg-neutral-100 rounded-full items-center justify-center mb-4">
            <Text className="text-neutral-500">
              <Ionicons name="refresh" size={32} color="currentColor" />
            </Text>
          </View>
          <Text className="text-xl font-semibold text-text-primary mb-2">
            Carregando produtos...
          </Text>
          <Text className="text-text-secondary text-center mb-6 px-8">
            Aguarde enquanto buscamos seus produtos no banco de dados
          </Text>
        </View>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <View className="flex-1 items-center justify-center py-12">
          <View className="w-24 h-24 bg-error-100 rounded-full items-center justify-center mb-4">
            <Text className="text-error-500">
              <Ionicons name="alert-circle" size={32} color="currentColor" />
            </Text>
          </View>
          <Text className="text-xl font-semibold text-error-600 mb-2">
            Erro ao carregar produtos
          </Text>
          <Text className="text-error-500 text-center mb-6 px-8">
            {error.message || 'Erro desconhecido'}
          </Text>
          <TouchableOpacity
            className="bg-error-500 rounded-xl px-6 py-3"
            onPress={() => refetch()}
          >
            <Text className="text-white font-medium">
              Tentar Novamente
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Products List */}
      {!isLoading && !error && (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingVertical: 16,
            paddingBottom: 32,
          }}
          renderItem={({ item }) => <ProductItem product={item} onTogglePause={handleTogglePause} />}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-12">
                        <View className="w-24 h-24 bg-neutral-100 rounded-full items-center justify-center mb-4">
            <Text className="text-neutral-500">
              <Ionicons name="cube-outline" size={32} color="currentColor" />
            </Text>
          </View>
              <Text className="text-xl font-semibold text-text-primary mb-2">
                Nenhum produto ainda
              </Text>
              <Text className="text-text-secondary text-center mb-6 px-8">
                Adicione seu primeiro produto para começar a vender na plataforma
              </Text>
              <TouchableOpacity
                className="bg-cta rounded-xl px-6 py-3"
                onPress={() =>
                  router.push("/seller-dashboard/products/wizard/")
                }
              >
                <Text className="text-white font-medium">
                  Adicionar Primeiro Produto
                </Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeLayout>
  );
}
