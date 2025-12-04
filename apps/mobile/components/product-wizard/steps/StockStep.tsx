import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import SvgIcon from '../../SvgIcon';
import ResumoEstoqueIcon from '../../../assets/Icons/Cadastro de Produto/Resumo do estoque.svg';
import LixeiraIcon from '../../../assets/Icons/Icones Principais/Lixeira.svg';
// StepNavigation removido - usando navegação global

interface StockStepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onPrevious: () => void;
  onCancel: () => void;
  errors?: Record<string, string>;
  isLoading?: boolean;
}

export function StockStep({ 
  data, 
  onUpdate, 
  onNext, 
  onPrevious, 
  onCancel,
  errors, 
  isLoading = false 
}: StockStepProps) {
  // Verificações de segurança
  if (!data) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-red-600">Erro: Dados não disponíveis</Text>
      </View>
    );
  }

  // Verificação adicional para dados de cores e tamanhos
  if (!data.selectedColors || !data.selectedSizes) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-red-600">Erro: Cores ou tamanhos não selecionados</Text>
        <Text className="text-gray-500 text-sm mt-2">
          Volte aos passos anteriores para selecionar cores e tamanhos
        </Text>
      </View>
    );
  }


  // Estado local para estoque - INICIALIZAR COM DADOS EXISTENTES
  const [stockData, setStockData] = useState<Record<string, number>>(data?.stock || {});

  // Referências para limpeza inteligente
  const prevCategoryRef = useRef(data?.categoryId || null);
  const prevSubcategoryRef = useRef(data?.subcategoryId || null);
  const prevSizesRef = useRef(data?.selectedSizes || []);
  const prevColorsRef = useRef(data?.selectedColors || []);

  // Função para obter nome do tamanho
  const getSizeName = (sizeId: string) => {
    // Verificação de segurança
    if (!sizeId || typeof sizeId !== 'string') {
      console.log('⚠️ sizeId inválido:', sizeId);
      return 'Tam';
    }
    
    // Buscar nos tamanhos selecionados
    const size = data?.selectedSizes?.find((s: any) => s.id === sizeId || s === sizeId);
    if (size && size.name) {
      return size.name;
    }
    
    // Se não encontrar, tentar extrair do ID
    const nameFromId = sizeId.split('_')[0];
    if (nameFromId && nameFromId !== sizeId) {
      return nameFromId;
    }
    
    // Fallback
    return sizeId;
  };

  // Função para obter nome da cor
  const getColorName = (colorId: string) => {
    // Verificação de segurança
    if (!colorId || typeof colorId !== 'string') {
      console.log('⚠️ colorId inválido:', colorId);
      return 'Cor';
    }
    
    // Buscar nas cores selecionadas (agora são objetos com id, name, hex)
    const selectedColor = data?.selectedColors?.find((c: any) => c.id === colorId);
    if (selectedColor && selectedColor.name) {
      return selectedColor.name;
    }
    
    // Buscar nas cores customizadas
    const customColor = data?.customColors?.find((c: any) => c.id === colorId);
    if (customColor && customColor.name) {
      return customColor.name;
    }
    
    // Fallback
    return 'Cor';
  };

  // Função para obter hex da cor
  const getColorHex = (colorId: string) => {
    // Verificação de segurança
    if (!colorId || typeof colorId !== 'string') {
      console.log('⚠️ colorId inválido para hex:', colorId);
      return '#cccccc';
    }
    
    // Buscar nas cores selecionadas (agora são objetos com id, name, hex)
    const selectedColor = data?.selectedColors?.find((c: any) => c.id === colorId);
    if (selectedColor && selectedColor.hex) {
      return selectedColor.hex;
    }
    
    // Buscar nas cores customizadas
    const customColor = data?.customColors?.find((c: any) => c.id === colorId);
    if (customColor && customColor.hex) {
      return customColor.hex;
    }
    
    // Fallback - cor baseada no ID
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd'];
    const hash = colorId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return colors[Math.abs(hash) % colors.length];
  };

  // Gerar combinações com chaves únicas
  // Ordenação: primeiro todas as cores, depois todos os tamanhos de cada cor
  const generateCombinations = () => {
    const combinations: string[] = [];
    const seenCombinations = new Set<string>();
    
    if (!data.selectedSizes || !data.selectedColors) {
      return combinations;
    }

    // Primeiro iterar pelas cores, depois pelos tamanhos
    data.selectedColors.forEach((color: any, colorIndex: number) => {
      data.selectedSizes.forEach((size: any, sizeIndex: number) => {
        const sizeId = typeof size === 'string' ? size : size.id;
        const colorId = typeof color === 'string' ? color : color.id;
        
        // Verificação de segurança para evitar IDs undefined
        if (sizeId && colorId && typeof sizeId === 'string' && typeof colorId === 'string') {
          // Criar chave única com índice para evitar duplicatas
          const uniqueKey = `${sizeId}_${colorId}_${sizeIndex}_${colorIndex}`;
          
          // Verificar se já existe para evitar duplicatas
          if (!seenCombinations.has(uniqueKey)) {
            combinations.push(uniqueKey);
            seenCombinations.add(uniqueKey);
          }
        } else {
          console.log('⚠️ ID inválido na combinação:', { 
            sizeId, 
            colorId, 
            size, 
            color,
            sizeIdType: typeof sizeId,
            colorIdType: typeof colorId
          });
        }
      });
    });

    console.log('🔍 DEBUG generateCombinations:', {
      combinations,
      selectedSizes: data.selectedSizes,
      selectedColors: data.selectedColors
    });

    return combinations;
  };

  // Inicializar estoque - PERSISTIR DADOS EXISTENTES APENAS DAS COMBINAÇÕES VÁLIDAS
  useEffect(() => {
    const combinations = generateCombinations();
    const initialStock: Record<string, number> = {};
    
    combinations.forEach(combination => {
      // MANTER dados existentes se já existirem, mas apenas para combinações válidas
      if (stockData[combination] !== undefined) {
        initialStock[combination] = stockData[combination];
      } else {
        initialStock[combination] = 0;
      }
    });

    // SUBSTITUIR completamente o stockData, removendo combinações antigas
    if (Object.keys(initialStock).length > 0) {
      setStockData(initialStock);
    }
  }, [data.selectedSizes, data.selectedColors]);

  // PERSISTIR dados do estoque no wizard - REMOVIDO (duplicado com o useEffect abaixo)

  // Limpeza inteligente de dados
  useEffect(() => {
    const currentCategory = data?.categoryId;
    const currentSubcategory = data?.subcategoryId;
    const currentSizes = data?.selectedSizes || [];
    const currentColors = data?.selectedColors || [];

    const categoryChanged = prevCategoryRef.current !== currentCategory;
    const subcategoryChanged = prevSubcategoryRef.current !== currentSubcategory;
    const sizesChanged = JSON.stringify(prevSizesRef.current) !== JSON.stringify(currentSizes);
    const colorsChanged = JSON.stringify(prevColorsRef.current) !== JSON.stringify(currentColors);

    if (categoryChanged || subcategoryChanged || sizesChanged || colorsChanged) {
      console.log('🧹 Limpando dados dependentes:', {
        categoryChanged,
        subcategoryChanged,
        sizesChanged,
        colorsChanged
      });
      
      // Limpeza forçada do estoque
      setStockData({});
      
      // Se cores mudaram, forçar re-renderização
      if (colorsChanged) {
        console.log('🎨 Cores mudaram, forçando limpeza completa');
        // Forçar re-renderização limpando todas as referências
        setTimeout(() => {
          setStockData({});
        }, 100);
      }
    }

    // Atualizar referências
    prevCategoryRef.current = currentCategory;
    prevSubcategoryRef.current = currentSubcategory;
    prevSizesRef.current = currentSizes;
    prevColorsRef.current = currentColors;
  }, [data?.categoryId, data?.subcategoryId, data?.selectedSizes, data?.selectedColors]);

  // Auto-preenchimento para Peça Única
  useEffect(() => {
    if (data?.exclusivityType === 'unique_piece' && combinations.length > 0) {
      // Auto-preenche com 1 para cada combinação
      const autoStock: Record<string, number> = {};
      combinations.forEach(combination => {
        autoStock[combination] = 1;
      });
      setStockData(autoStock);
    }
  }, [data?.exclusivityType, combinations]);

  // Atualizar estoque (apenas para outros tipos)
  const updateStock = (combination: string, quantity: number) => {
    // Para Peça Única, não permite edição manual
    if (data?.exclusivityType === 'unique_piece') {
      return; // Não faz nada, mantém 1
    }
    
    // Outros tipos: comportamento normal
    setStockData(prev => ({
      ...prev,
      [combination]: Math.max(0, quantity)
    }));
  };

  // Remover combinação
  const removeCombination = (combination: string) => {
    setStockData(prev => {
      const newStock = { ...prev };
      delete newStock[combination];
      return newStock;
    });
  };

  const combinations = generateCombinations();

  // Salvar dados - calcular apenas das combinações válidas
  useEffect(() => {
    // Filtrar apenas as combinações válidas para o cálculo
    const validStockData: Record<string, number> = {};
    combinations.forEach(combination => {
      if (stockData[combination] !== undefined) {
        validStockData[combination] = stockData[combination];
      }
    });
    
    // Calcular total apenas das combinações válidas
    const totalQuantity = Object.values(validStockData).reduce((sum, qty) => sum + (qty || 0), 0);
    
    onUpdate({
      stock: validStockData,
      stock_quantity: totalQuantity,
    });
  }, [stockData, combinations, onUpdate]);

  // Agrupar combinações por cor
  const groupCombinationsByColor = () => {
    const grouped: Record<string, string[]> = {};
    
    combinations.forEach((combination) => {
      const parts = combination.split('_');
      const colorId = parts[1] || 'N/A';
      
      if (colorId && colorId !== 'N/A') {
        if (!grouped[colorId]) {
          grouped[colorId] = [];
        }
        grouped[colorId].push(combination);
      }
    });
    
    return grouped;
  };

  const groupedByColor = groupCombinationsByColor();

  return (
    <View className="flex-1 bg-background">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>

        {/* Resumo do estoque */}
        <View className="bg-green-50 p-5 rounded-lg mb-6 border border-green-200">
          <View className="flex-row items-center mb-3">
            <View style={{ marginRight: 12 }}>
              <SvgIcon
                source={ResumoEstoqueIcon}
                width={28}
                height={28}
              />
            </View>
            <Text className="text-green-800 font-medium text-base">
              Resumo do Estoque
            </Text>
          </View>
          <Text className="text-green-800 font-medium mb-1">
            Estoque Total: {combinations.reduce((sum, combination) => sum + ((stockData[combination] || 0)), 0)} peças
          </Text>
          <Text className="text-green-700 text-sm">
            {combinations.length} combinações configuradas
          </Text>
          
          {/* Indicação de restrições baseadas na exclusividade */}
          {data?.exclusivityType === 'unique_piece' && (
            <View className="mt-3 p-3 bg-yellow-100 rounded-lg">
              <Text className="text-yellow-800 text-sm font-medium">
                ✅ Peça Única: Estoque auto-preenchido com 1 peça por combinação
              </Text>
            </View>
          )}
          
        </View>

        {/* Lista de combinações agrupadas por cor */}
        <View className="space-y-6">
          {Object.entries(groupedByColor).map(([colorId, colorCombinations]) => {
            const colorName = getColorName(colorId);
            const colorHex = getColorHex(colorId);
            
            return (
              <View key={colorId} className="mb-6">
                {/* Cabeçalho da seção de cor */}
                <View className="flex-row items-center mb-4">
                  <Text className="text-xl font-bold text-gray-900">
                    Cor: {colorName}
                  </Text>
                  <View 
                    className="w-6 h-6 rounded-full border-2 border-gray-300 shadow-sm ml-3"
                    style={{ backgroundColor: colorHex }}
                  />
                </View>
                
                {/* Cards de combinações desta cor */}
                <View className="space-y-4">
                  {colorCombinations.map((combination) => {
                    const parts = combination.split('_');
                    const sizeId = parts[0] || 'N/A';
                    const colorId = parts[1] || 'N/A';
                    
                    // Verificação de segurança antes de chamar as funções
                    if (!sizeId || !colorId || sizeId === 'N/A' || colorId === 'N/A') {
                      console.log('⚠️ Combinação inválida:', { combination, sizeId, colorId });
                      return null;
                    }
                    
                    console.log('🔍 DEBUG renderizando combinação:', {
                      combination,
                      sizeId,
                      colorId,
                      parts
                    });
                    
                    const sizeName = getSizeName(sizeId);
                    const sizeColorName = getColorName(colorId);
                    const sizeColorHex = getColorHex(colorId);
                    
                    return (
                      <View key={combination} className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm" style={{ position: 'relative' }}>
                        <View className="mb-4">
                          <Text className="text-lg font-semibold text-gray-900">
                            Tamanho: {sizeName}
                          </Text>
                        </View>
                        
                        <View className="flex-row items-center justify-between">
                          <View className="flex-row items-center flex-1">
                            <Text className="text-gray-700 font-medium mr-3">Quantidade:</Text>
                            <View style={{ position: 'relative', flex: 1, marginRight: 12 }}>
                              <TextInput
                                className={`border rounded-lg px-4 py-3 text-left ${
                                  data?.exclusivityType === 'unique_piece' 
                                    ? 'bg-yellow-50 border-yellow-300' 
                                    : 'bg-gray-50 border-gray-300'
                                }`}
                                value={((stockData || {})[combination] || 0).toString()}
                                onChangeText={(text) => {
                                  const quantity = parseInt(text) || 0;
                                  updateStock(combination, quantity);
                                }}
                                keyboardType="numeric"
                                placeholder="0"
                                maxLength={data?.exclusivityType === 'unique_piece' ? 1 : 4}
                                editable={data?.exclusivityType !== 'unique_piece'}
                                style={{ paddingRight: 50 }}
                              />
                              <View style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center', pointerEvents: 'none' }}>
                                <Text className="text-gray-600 font-medium">
                                  {data?.exclusivityType === 'unique_piece' ? 'peça' : 'peças'}
                                </Text>
                              </View>
                            </View>
                          </View>
                          <TouchableOpacity
                            onPress={() => removeCombination(combination)}
                            className="p-2"
                            activeOpacity={0.7}
                          >
                            <SvgIcon
                              source={LixeiraIcon}
                              width={26}
                              height={26}
                              color="#dc2626"
                            />
                          </TouchableOpacity>
                        </View>
                        
                        {/* Indicação de restrição para Peça Única */}
                        {data?.exclusivityType === 'unique_piece' && (
                          <Text className="text-yellow-700 text-xs mt-2">
                            ✅ Auto-preenchido com 1 peça (Peça Única)
                          </Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Navegação removida - usando navegação global */}
    </View>
  );
}