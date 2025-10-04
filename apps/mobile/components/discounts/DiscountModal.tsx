import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSellerProducts } from '@modify/hooks/products';
import { useDiscounts } from '../../hooks/discounts/useDiscounts';
import { SafeLayout } from '../SafeLayout';

interface DiscountModalProps {
  visible: boolean;
  onClose: () => void;
  editingProductId?: string | null;
}

interface DiscountData {
  type: 'percentage' | 'fixed_amount';
  value: number;
  validUntil?: string;
  products: string[];
}

interface ProductDiscount {
  productId: string;
  type: 'percentage' | 'fixed_amount';
  value: number;
}

export function DiscountModal({ visible, onClose, editingProductId }: DiscountModalProps) {
  const { products, isLoading, error } = useSellerProducts();
  
  // Filtrar apenas produtos sem desconto (sale_price deve ser NULL)
  const productsWithoutDiscount = products?.filter(product => 
    product.sale_price === null || product.sale_price === undefined
  ) || [];
  const { applyDiscount, isApplyingDiscount } = useDiscounts();
  
  // Debug: verificar se produtos estão sendo carregados
  console.log('🔍 DiscountModal - Products count:', products?.length || 0);
  console.log('🔍 DiscountModal - Loading:', isLoading);
  console.log('🔍 DiscountModal - Error:', error);
  if (products && products.length > 0) {
    console.log('🔍 DiscountModal - First product:', {
      id: products[0].id,
      name: products[0].name,
      seller_id: products[0].seller_id
    });
  }
  
  const [currentStep, setCurrentStep] = useState(1);
  const [discountData, setDiscountData] = useState<DiscountData>({
    type: 'percentage',
    value: 0,
    products: [],
  });
  const [applyToAll, setApplyToAll] = useState(true);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [productDiscounts, setProductDiscounts] = useState<ProductDiscount[]>([]);
  
  const totalSteps = 3;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      handleCreateDiscount();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCreateDiscount = async () => {
    try {
      if (applyToAll) {
        // Aplicar mesmo desconto a todos os produtos selecionados
        const discountDataToApply = {
          type: 'percentage' as const,
          value: discountData.value,
          validUntil: discountData.validUntil,
          products: selectedProducts,
        };
        await applyDiscount(discountDataToApply);
      } else {
        // Aplicar descontos individuais
        for (const productDiscount of productDiscounts) {
          const discountDataToApply = {
            type: productDiscount.type,
            value: productDiscount.value,
            validUntil: discountData.validUntil,
            products: [productDiscount.productId],
          };
          await applyDiscount(discountDataToApply);
        }
      }
      
      onClose();
      resetModal();
    } catch (error) {
      console.error('Erro ao aplicar desconto:', error);
      Alert.alert('Erro', 'Erro ao aplicar desconto. Tente novamente.');
    }
  };

  const resetModal = () => {
    setCurrentStep(1);
    setDiscountData({
      type: 'percentage',
      value: 0,
      products: [],
    });
    setApplyToAll(true);
    setSelectedProducts([]);
    setProductDiscounts([]);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        // No passo 1, sempre pode prosseguir após escolher uma opção
        return true;
      case 2:
        if (applyToAll) {
          // Se aplicar a todos, precisa ter produtos selecionados e valor
          return selectedProducts.length > 0 && discountData.value > 0;
        } else {
          // Se individual, precisa ter produtos selecionados e pelo menos um com desconto
          return selectedProducts.length > 0 && productDiscounts.length > 0;
        }
      case 3:
        return true;
      default:
        return false;
    }
  };

  const renderStep1 = () => (
    <View className="space-y-6">
      <Text className="text-xl font-bold text-text-primary mb-2">
        Escolha como aplicar o desconto
      </Text>
      
      <TouchableOpacity
        className={`p-4 rounded-xl border-2 ${
          applyToAll ? 'border-cta bg-cta/5' : 'border-neutral-200'
        }`}
        onPress={() => setApplyToAll(true)}
      >
        <View className="flex-row items-center">
          <View className={`w-6 h-6 rounded-full border-2 mr-3 ${
            applyToAll ? 'border-cta bg-cta' : 'border-neutral-300'
          }`}>
            {applyToAll && (
              <View className="w-2 h-2 bg-white rounded-full m-auto" />
            )}
          </View>
          <View className="flex-1">
            <Text className="text-lg font-semibold text-text-primary">
              Aplicar mesmo desconto a todos
            </Text>
            <Text className="text-text-secondary">
              Aplicar o mesmo desconto percentual a todos os produtos selecionados
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        className={`p-4 rounded-xl border-2 ${
          !applyToAll ? 'border-cta bg-cta/5' : 'border-neutral-200'
        }`}
        onPress={() => setApplyToAll(false)}
      >
        <View className="flex-row items-center">
          <View className={`w-6 h-6 rounded-full border-2 mr-3 ${
            !applyToAll ? 'border-cta bg-cta' : 'border-neutral-300'
          }`}>
            {!applyToAll && (
              <View className="w-2 h-2 bg-white rounded-full m-auto" />
            )}
          </View>
          <View className="flex-1">
            <Text className="text-lg font-semibold text-text-primary">
              Configurar cada produto individualmente
            </Text>
            <Text className="text-text-secondary">
              Definir desconto específico para cada produto
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View className="space-y-6">
      <Text className="text-xl font-bold text-text-primary mb-2">
        {applyToAll ? 'Selecione os produtos e configure o desconto' : 'Selecione os produtos para configurar descontos individuais'}
      </Text>
      
      {applyToAll ? (
        <View className="space-y-6">
          {/* Seleção de Produtos */}
          <View className="space-y-4">
            <Text className="text-lg font-semibold text-text-primary">
              Selecione os produtos:
            </Text>
            
            {isLoading ? (
              <View className="p-4 items-center">
                <Text className="text-text-secondary">Carregando produtos...</Text>
              </View>
            ) : error ? (
              <View className="p-4 items-center">
                <Text className="text-error-500">Erro ao carregar produtos</Text>
              </View>
            ) : !productsWithoutDiscount || productsWithoutDiscount.length === 0 ? (
              <View className="p-4 items-center">
                <Text className="text-text-secondary">Nenhum produto sem desconto encontrado</Text>
              </View>
            ) : (
              productsWithoutDiscount.map((product) => (
                <TouchableOpacity
                  key={product.id}
                  className={`p-4 rounded-xl border-2 ${
                    selectedProducts.includes(product.id)
                      ? 'border-cta bg-cta/5'
                      : 'border-neutral-200'
                  }`}
                  onPress={() => {
                    const newProducts = selectedProducts.includes(product.id)
                      ? selectedProducts.filter(id => id !== product.id)
                      : [...selectedProducts, product.id];
                    setSelectedProducts(newProducts);
                  }}
                >
                  <View className="flex-row items-center">
                    <View className={`w-6 h-6 rounded-full border-2 mr-3 ${
                      selectedProducts.includes(product.id)
                        ? 'border-cta bg-cta'
                        : 'border-neutral-300'
                    }`}>
                      {selectedProducts.includes(product.id) && (
                        <View className="w-2 h-2 bg-white rounded-full m-auto" />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-text-primary">
                        {product.name}
                      </Text>
                      <Text className="text-text-secondary">
                        R$ {product.price.toFixed(2).replace('.', ',')}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>

          {/* Configuração do Desconto (Apenas Porcentagem) */}
          {selectedProducts.length > 0 && (
            <View className="space-y-4">
              <Text className="text-lg font-semibold text-text-primary">
                Desconto para todos os produtos selecionados:
              </Text>
              
              <View className="space-y-3">
                <Text className="text-text-secondary">
                  Porcentagem de desconto (apenas % para aplicar a todos):
                </Text>
                <TextInput
                  className="p-4 border border-neutral-300 rounded-xl text-lg"
                  placeholder="Ex: 20"
                  value={discountData.value > 0 ? discountData.value.toString() : ''}
                  onChangeText={(text) => {
                    const numericValue = parseFloat(text);
                    setDiscountData({ 
                      ...discountData, 
                      value: isNaN(numericValue) ? 0 : numericValue
                    });
                  }}
                  keyboardType="numeric"
                />
                <Text className="text-text-secondary text-sm">
                  Digite a porcentagem de desconto (ex: 20 para 20%)
                </Text>
              </View>

              {/* Preview dos Descontos */}
              {discountData.value > 0 && (
                <View className="bg-neutral-50 p-4 rounded-xl">
                  <Text className="text-lg font-semibold text-text-primary mb-2">
                    Preview dos descontos:
                  </Text>
                  {selectedProducts.map((productId) => {
                    const product = productsWithoutDiscount?.find(p => p.id === productId);
                    if (!product) return null;
                    
                    const salePrice = product.price * (1 - discountData.value / 100);
                    
                    return (
                      <View key={productId} className="flex-row justify-between items-center py-2">
                        <Text className="text-text-secondary flex-1">{product.name}</Text>
                        <View className="flex-row items-center">
                          <Text className="text-success-600 font-bold">
                            R$ {salePrice.toFixed(2).replace('.', ',')}
                          </Text>
                          <Text className="text-error-500 line-through ml-2">
                            R$ {product.price.toFixed(2).replace('.', ',')}
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          )}
        </View>
      ) : (
        <View className="space-y-6">
          {/* Seleção de Produtos */}
          <View className="space-y-4">
            <Text className="text-lg font-semibold text-text-primary">
              Selecione os produtos para configurar descontos individuais:
            </Text>
            
            {isLoading ? (
              <View className="p-4 items-center">
                <Text className="text-text-secondary">Carregando produtos...</Text>
              </View>
            ) : error ? (
              <View className="p-4 items-center">
                <Text className="text-error-500">Erro ao carregar produtos</Text>
              </View>
            ) : !productsWithoutDiscount || productsWithoutDiscount.length === 0 ? (
              <View className="p-4 items-center">
                <Text className="text-text-secondary">Nenhum produto sem desconto encontrado</Text>
              </View>
            ) : (
              productsWithoutDiscount.map((product) => (
                <TouchableOpacity
                  key={product.id}
                  className={`p-4 rounded-xl border-2 ${
                    selectedProducts.includes(product.id)
                      ? 'border-cta bg-cta/5'
                      : 'border-neutral-200'
                  }`}
                  onPress={() => {
                    const newProducts = selectedProducts.includes(product.id)
                      ? selectedProducts.filter(id => id !== product.id)
                      : [...selectedProducts, product.id];
                    setSelectedProducts(newProducts);
                  }}
                >
                  <View className="flex-row items-center">
                    <View className={`w-6 h-6 rounded-full border-2 mr-3 ${
                      selectedProducts.includes(product.id)
                        ? 'border-cta bg-cta'
                        : 'border-neutral-300'
                    }`}>
                      {selectedProducts.includes(product.id) && (
                        <View className="w-2 h-2 bg-white rounded-full m-auto" />
                      )}
                    </View>
                    <View className="flex-1">
                      <Text className="text-lg font-semibold text-text-primary">
                        {product.name}
                      </Text>
                      <Text className="text-text-secondary">
                        R$ {product.price.toFixed(2).replace('.', ',')}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>

          {/* Configuração Individual para Produtos Selecionados */}
          {selectedProducts.length > 0 && (
            <View className="space-y-4">
              <Text className="text-lg font-semibold text-text-primary">
                Configure o desconto para cada produto selecionado:
              </Text>
              
              {selectedProducts.map((productId) => {
                const product = productsWithoutDiscount?.find(p => p.id === productId);
                if (!product) return null;
                
                const productDiscount = productDiscounts.find(pd => pd.productId === productId);
                
                return (
                  <View key={productId} className="p-4 border border-neutral-200 rounded-xl">
                    <Text className="text-lg font-semibold text-text-primary mb-3">
                      {product.name} - R$ {product.price.toFixed(2).replace('.', ',')}
                    </Text>
                    
                    <View className="space-y-3">
                      <Text className="text-text-secondary">Tipo de desconto:</Text>
                      <View className="flex-row space-x-3">
                        <TouchableOpacity
                          className={`flex-1 p-3 rounded-xl border-2 ${
                            productDiscount?.type === 'percentage'
                              ? 'border-cta bg-cta/5'
                              : 'border-neutral-200'
                          }`}
                          onPress={() => {
                            const newDiscounts = productDiscounts.filter(pd => pd.productId !== productId);
                            setProductDiscounts([...newDiscounts, {
                              productId,
                              type: 'percentage',
                              value: productDiscount?.value || 0
                            }]);
                          }}
                        >
                          <Text className="text-center font-medium text-text-primary">
                            Porcentagem (%)
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          className={`flex-1 p-3 rounded-xl border-2 ${
                            productDiscount?.type === 'fixed_amount'
                              ? 'border-cta bg-cta/5'
                              : 'border-neutral-200'
                          }`}
                          onPress={() => {
                            const newDiscounts = productDiscounts.filter(pd => pd.productId !== productId);
                            setProductDiscounts([...newDiscounts, {
                              productId,
                              type: 'fixed_amount',
                              value: productDiscount?.value || 0
                            }]);
                          }}
                        >
                          <Text className="text-center font-medium text-text-primary">
                            Valor fixo (R$)
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View className="space-y-3 mt-3">
                      <Text className="text-text-secondary">Valor do desconto:</Text>
                      <TextInput
                        className="p-4 border border-neutral-300 rounded-xl text-lg"
                        placeholder={productDiscount?.type === 'percentage' ? 'Ex: 20' : 'Ex: 15.50'}
                        value={productDiscount?.value > 0 ? productDiscount.value.toString() : ''}
                        onChangeText={(text) => {
                          const numericValue = parseFloat(text);
                          const newDiscounts = productDiscounts.filter(pd => pd.productId !== productId);
                          setProductDiscounts([...newDiscounts, {
                            productId,
                            type: productDiscount?.type || 'percentage',
                            value: isNaN(numericValue) ? 0 : numericValue
                          }]);
                        }}
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      )}
    </View>
  );

  const renderStep3 = () => {
    // Calcular resumo baseado no tipo de aplicação
    const getDiscountSummary = () => {
      if (applyToAll) {
        return {
          type: 'Porcentagem',
          value: `${discountData.value}%`,
          productsCount: selectedProducts.length,
          products: selectedProducts.map(productId => {
            const product = productsWithoutDiscount?.find(p => p.id === productId);
            if (!product) return null;
            
            const salePrice = product.price * (1 - discountData.value / 100);
            const discountAmount = product.price - salePrice;
            const discountPercentage = (discountAmount / product.price) * 100;
            
            return {
              name: product.name,
              originalPrice: product.price,
              salePrice,
              discountAmount,
              discountPercentage
            };
          }).filter(Boolean)
        };
      } else {
        return {
          type: 'Individual',
          value: 'Configuração individual',
          productsCount: selectedProducts.length,
          products: selectedProducts.map(productId => {
            const product = productsWithoutDiscount?.find(p => p.id === productId);
            const productDiscount = productDiscounts.find(pd => pd.productId === productId);
            if (!product || !productDiscount) return null;
            
            let salePrice, discountAmount, discountPercentage;
            
            if (productDiscount.type === 'percentage') {
              salePrice = product.price * (1 - productDiscount.value / 100);
              discountAmount = product.price - salePrice;
              discountPercentage = productDiscount.value;
            } else {
              salePrice = product.price - productDiscount.value;
              discountAmount = productDiscount.value;
              discountPercentage = (discountAmount / product.price) * 100;
            }
            
            return {
              name: product.name,
              originalPrice: product.price,
              salePrice,
              discountAmount,
              discountPercentage,
              discountType: productDiscount.type === 'percentage' ? '%' : 'R$',
              discountValue: productDiscount.value
            };
          }).filter(Boolean)
        };
      }
    };

    const summary = getDiscountSummary();

    return (
      <View className="space-y-6">
        <Text className="text-xl font-bold text-text-primary mb-2">
          Configurações finais
        </Text>
        
        <View className="space-y-4">
          <Text className="text-lg font-semibold text-text-primary">
            Data de validade (opcional)
          </Text>
          <TextInput
            className="p-4 border border-neutral-300 rounded-xl text-lg"
            placeholder="DD/MM/AAAA"
            value={discountData.validUntil || ''}
            onChangeText={(text) => setDiscountData({ 
              ...discountData, 
              validUntil: text 
            })}
          />
          <Text className="text-text-secondary text-sm">
            Deixe em branco para desconto sem data de expiração
          </Text>
        </View>

        <View className="bg-neutral-50 p-4 rounded-xl">
          <Text className="text-lg font-semibold text-text-primary mb-4">
            Resumo do desconto
          </Text>
          
          <View className="space-y-2 mb-4">
            <Text className="text-text-secondary">
              Tipo: {summary.type}
            </Text>
            <Text className="text-text-secondary">
              Valor: {summary.value}
            </Text>
            <Text className="text-text-secondary">
              Produtos: {summary.productsCount} selecionados
            </Text>
            {discountData.validUntil && (
              <Text className="text-text-secondary">
                Válido até: {discountData.validUntil}
              </Text>
            )}
          </View>

          {/* Lista detalhada dos produtos com descontos */}
          {summary.products.length > 0 && (
            <View className="border-t border-neutral-200 pt-4">
              <Text className="text-lg font-semibold text-text-primary mb-3">
                Produtos com desconto aplicado:
              </Text>
              
              {summary.products.map((product, index) => (
                <View key={index} className="bg-white p-3 rounded-lg mb-3 border border-neutral-200">
                  <Text className="font-semibold text-text-primary mb-2">
                    {product.name}
                  </Text>
                  
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-text-secondary">Preço original:</Text>
                    <Text className="text-text-secondary">
                      R$ {product.originalPrice.toFixed(2).replace('.', ',')}
                    </Text>
                  </View>
                  
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-text-secondary">Preço com desconto:</Text>
                    <Text className="text-success-600 font-bold">
                      R$ {product.salePrice.toFixed(2).replace('.', ',')}
                    </Text>
                  </View>
                  
                  <View className="flex-row justify-between items-center">
                    <Text className="text-text-secondary">Desconto aplicado:</Text>
                    <View className="flex-row items-center">
                      <Text className="text-success-600 font-bold">
                        -{product.discountPercentage.toFixed(1)}%
                      </Text>
                      <Text className="text-text-secondary ml-2">
                        (R$ {product.discountAmount.toFixed(2).replace('.', ',')})
                      </Text>
                    </View>
                  </View>
                  
                  {!applyToAll && product.discountType && (
                    <View className="flex-row justify-between items-center mt-2">
                      <Text className="text-text-secondary">Tipo de desconto:</Text>
                      <Text className="text-text-secondary">
                        {product.discountType === '%' ? 'Porcentagem' : 'Valor fixo'} ({product.discountValue}{product.discountType})
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    );
  };

  if (!visible) return null;

  return (
    <View className="absolute inset-0 bg-black/50 z-50">
      <SafeLayout className="flex-1 bg-background">
        {/* Header */}
        <View className="px-4 pt-2 pb-4 bg-cardBg-primary border-b border-neutral-100">
          <View className="flex-row items-center justify-between">
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
            <Text className="text-xl font-bold text-text-primary">
              Criar Desconto
            </Text>
            <View className="w-6" />
          </View>
          {/* Progress Bar */}
          <View className="w-full h-2 bg-neutral-200 rounded-full mt-4">
            <View
              className="h-full bg-cta rounded-full"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </View>
        </View>

        {/* Content */}
        <ScrollView className="flex-1 p-4">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </ScrollView>

        {/* Footer */}
        <View className="px-4 py-3 bg-cardBg-primary border-t border-neutral-100">
          <View className="flex-row justify-between">
            {currentStep > 1 && (
              <TouchableOpacity
                className="flex-1 bg-neutral-200 rounded-xl py-3 mr-2"
                onPress={handlePrevious}
              >
                <Text className="text-center font-medium text-text-secondary">
                  Anterior
                </Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              className={`flex-1 rounded-xl py-3 ${
                canProceed() && !isApplyingDiscount ? 'bg-cta' : 'bg-neutral-300'
              }`}
              onPress={handleNext}
              disabled={!canProceed() || isApplyingDiscount}
            >
              <Text className="text-center font-medium text-white">
                {isApplyingDiscount 
                  ? 'Criando...' 
                  : currentStep === totalSteps 
                    ? 'Criar Desconto' 
                    : 'Próximo'
                }
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeLayout>
    </View>
  );
}
