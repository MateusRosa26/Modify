// QUALITY STEP - PASSO 11 DO WIZARD
// =====================================================

import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useQualitySystem } from '../../../hooks/products/use-quality-system';
import SvgIcon from '../../SvgIcon';
import TecidoNaturalVegetalIcon from '../../../assets/Icons/Qualidade/Tecido Natural vegetal.svg';
import NovilhoIcon from '../../../assets/Icons/Qualidade/Novilho.svg';
import AcabamentoIcon from '../../../assets/Icons/Qualidade/Acabamento.svg';
import PerformanceIcon from '../../../assets/Icons/Qualidade/Performance.svg';
import ThreadAndNeedleIcon from '../../../assets/Icons/Qualidade/thread and needle.svg';
import BalancaIcon from '../../../assets/Icons/Qualidade/Balanca.svg';

interface QualityStepProps {
  data: any;
  onUpdate: (data: any) => void;
  onNext: () => void;
  onPrevious: () => void;
  errors?: string[];
}

export function QualityStep({ 
  data, 
  onUpdate, 
  onNext, 
  onPrevious, 
  errors = [] 
}: QualityStepProps) {
  // Estados locais
  const [selectedFabric, setSelectedFabric] = useState<string>(data.fabricId || '');
  const [selectedFinishing, setSelectedFinishing] = useState<string[]>(data.finishingIds || []);
  const [selectedPerformance, setSelectedPerformance] = useState<string[]>(data.performanceIds || []);
  const [selectedConstruction, setSelectedConstruction] = useState<string[]>(data.constructionIds || []);
  const [grammage, setGrammage] = useState<string>(data.grammage ? data.grammage.toString() : '');
  
  // Estados para "Ver Todos"
  const [showAllFabrics, setShowAllFabrics] = useState(false);
  const [showAllFinishing, setShowAllFinishing] = useState(false);
  const [showAllPerformance, setShowAllPerformance] = useState(false);
  const [showAllConstruction, setShowAllConstruction] = useState(false);
  
  // Hook para sistema de qualidade
  const { 
    fabrics, 
    allFabrics,
    finishing, 
    allFinishing,
    performance, 
    allPerformance,
    construction, 
    allConstruction,
    grammageRules,
    loading,
    error,
    loadAllFabrics,
    loadAllFinishing,
    loadAllPerformance,
    loadAllConstruction
  } = useQualitySystem(data.categoryId, data.subcategoryId);

  // Verificar se gramatura é habilitada para esta categoria/subcategoria
  const isGrammageEnabled = grammageRules && grammageRules.length > 0;

  // Atualizar dados do wizard
  useEffect(() => {
    onUpdate({
      fabricId: selectedFabric,
      finishingIds: selectedFinishing,
      performanceIds: selectedPerformance,
      constructionIds: selectedConstruction,
      grammage: grammage ? parseFloat(grammage) : null,
    });
  }, [selectedFabric, selectedFinishing, selectedPerformance, selectedConstruction, grammage, onUpdate]);

  // Handlers
  const handleFabricChange = (fabricId: string) => {
    // Se o mesmo tecido já estiver selecionado, desmarcar
    if (selectedFabric === fabricId) {
      setSelectedFabric('');
    } else {
      setSelectedFabric(fabricId);
    }
  };

  const handleFinishingToggle = (finishingId: string) => {
    setSelectedFinishing(prev => 
      prev.includes(finishingId) 
        ? prev.filter(id => id !== finishingId)
        : [...prev, finishingId]
    );
  };

  const handlePerformanceToggle = (performanceId: string) => {
    setSelectedPerformance(prev => 
      prev.includes(performanceId) 
        ? prev.filter(id => id !== performanceId)
        : [...prev, performanceId]
    );
  };

  const handleConstructionToggle = (constructionId: string) => {
    setSelectedConstruction(prev => 
      prev.includes(constructionId) 
        ? prev.filter(id => id !== constructionId)
        : [...prev, constructionId]
    );
  };

  const handleGrammageChange = (value: string) => {
    // Permitir apenas números e ponto
    const formattedValue = value.replace(/[^0-9.]/g, '');
    setGrammage(formattedValue);
  };

  // Função para formatar unidade de peso
  const formatWeightUnit = (unit: string | undefined) => {
    if (!unit) return 'g/m²';
    const upperUnit = unit.toUpperCase();
    if (upperUnit === 'GSM') return 'g/m²';
    if (upperUnit === 'OZ') return 'Oz (onça)';
    return unit;
  };

  // Função para obter a unidade de peso no resumo (sem o texto opcional)
  const getWeightUnitForSummary = (unit: string | undefined) => {
    if (!unit) return 'g/m²';
    const upperUnit = unit.toUpperCase();
    if (upperUnit === 'GSM') return 'g/m²';
    if (upperUnit === 'OZ') return 'Oz';
    return unit;
  };

  // Função para formatar lista de itens selecionados
  const formatSelectedItems = (selectedIds: string[], itemsList: any[], allItemsList: any[]) => {
    if (selectedIds.length === 0) return 'Nenhum selecionado';
    
    // Buscar em ambas as listas para garantir que encontre todos os itens
    const allAvailableItems = [...itemsList, ...allItemsList];
    const uniqueItems = Array.from(new Map(allAvailableItems.map(item => [item.id, item])).values());
    
    const selectedItems = selectedIds
      .map(id => {
        const item = uniqueItems.find(i => i.id === id);
        return item?.display_name || item?.name;
      })
      .filter(Boolean);
    
    if (selectedItems.length === 0) return 'Nenhum selecionado';
    if (selectedItems.length === 1) return selectedItems[0];
    if (selectedItems.length === 2) return `${selectedItems[0]} e ${selectedItems[1]}`;
    
    // Mais de 2 itens: "Item1, Item2 e Item3"
    const lastItem = selectedItems[selectedItems.length - 1];
    const otherItems = selectedItems.slice(0, -1).join(', ');
    return `${otherItems} e ${lastItem}`;
  };

  // Validação - TODOS OS CAMPOS SÃO OPCIONAIS
  const canGoNext = () => {
    return true; // Todos os campos são opcionais
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-gray-600">Carregando sistema de qualidade...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-red-600">Erro ao carregar sistema de qualidade</Text>
        <Text className="text-gray-500 text-sm mt-2">{error}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
        {/* Header */}
        <View className="mb-8">
          <View className="flex-row items-center mb-4">
            <View style={{ marginRight: 12 }}>
              <SvgIcon
                source={TecidoNaturalVegetalIcon}
                width={40}
                height={40}
                color="#000000"
              />
            </View>
            <Text className="text-2xl font-bold text-gray-900">Sistema de qualidade</Text>
          </View>
          <Text className="text-gray-600 leading-5">
            Destaque a qualidade do seu produto com selos que educam e inspiram confiança nos compradores. Preenchimento opcional.
          </Text>
        </View>

        {/* Tecido */}
        <View className="mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center">
              <View style={{ marginRight: 10 }}>
                <SvgIcon
                  source={NovilhoIcon}
                  width={32}
                  height={32}
                  color="#000000"
                />
              </View>
              <Text className="text-lg font-semibold text-gray-900">Tecido</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                if (!showAllFabrics) {
                  loadAllFabrics();
                }
                setShowAllFabrics(!showAllFabrics);
              }}
              className="bg-blue-100 px-3 py-1 rounded-full"
            >
              <Text className="text-blue-700 text-sm font-medium">
                {showAllFabrics ? 'Ver Menos' : 'Ver Todos'}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="border border-gray-300 rounded-lg bg-white">
            <ScrollView 
              className="max-h-80"
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <View className="p-3 space-y-3">
                {(showAllFabrics ? allFabrics : fabrics).map((fabric) => (
                  <TouchableOpacity
                    key={fabric.id}
                    onPress={() => handleFabricChange(fabric.id)}
                    className={`p-4 border rounded-lg ${
                      selectedFabric === fabric.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    <View className="flex-row items-center">
                      <View className={`w-5 h-5 border-2 rounded-full mr-4 ${
                        selectedFabric === fabric.id 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {selectedFabric === fabric.id && (
                          <View className="w-full h-full items-center justify-center">
                            <View className="w-2 h-2 rounded-full bg-white" />
                          </View>
                        )}
                      </View>
                      <View className="flex-1">
                        <Text className={`font-medium ${
                          selectedFabric === fabric.id ? 'text-blue-900' : 'text-gray-900'
                        }`}>
                          {fabric.display_name || fabric.name}
                        </Text>
                        {fabric.description && (
                          <Text className="text-sm text-gray-600 mt-1">
                            {fabric.description}
                          </Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Acabamento */}
        <View className="mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center">
              <View style={{ marginRight: 10 }}>
                <SvgIcon
                  source={AcabamentoIcon}
                  width={32}
                  height={32}
                  color="#000000"
                />
              </View>
              <Text className="text-lg font-semibold text-gray-900">Acabamento</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                if (!showAllFinishing) {
                  loadAllFinishing();
                }
                setShowAllFinishing(!showAllFinishing);
              }}
              className="bg-blue-100 px-3 py-1 rounded-full"
            >
              <Text className="text-blue-700 text-sm font-medium">
                {showAllFinishing ? 'Ver Menos' : 'Ver Todos'}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="border border-gray-300 rounded-lg bg-white">
            <ScrollView 
              className="max-h-80"
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <View className="p-3 space-y-3">
                {(showAllFinishing ? allFinishing : finishing).map((finish) => (
                  <TouchableOpacity
                    key={finish.id}
                    onPress={() => handleFinishingToggle(finish.id)}
                    className={`p-4 border rounded-lg ${
                      selectedFinishing.includes(finish.id) 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    <View className="flex-row items-center">
                      <View className={`w-5 h-5 border-2 rounded mr-4 ${
                        selectedFinishing.includes(finish.id) 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {selectedFinishing.includes(finish.id) && (
                          <View className="w-full h-full items-center justify-center">
                            <Text className="text-white text-xs">✓</Text>
                          </View>
                        )}
                      </View>
                      <View className="flex-1">
                        <Text className={`font-medium ${
                          selectedFinishing.includes(finish.id) ? 'text-blue-900' : 'text-gray-900'
                        }`}>
                          {finish.display_name || finish.name}
                        </Text>
                        {finish.description && (
                          <Text className="text-sm text-gray-600 mt-1">
                            {finish.description}
                          </Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Performance */}
        <View className="mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center">
              <View style={{ marginRight: 10 }}>
                <SvgIcon
                  source={PerformanceIcon}
                  width={32}
                  height={32}
                  color="#000000"
                />
              </View>
              <Text className="text-lg font-semibold text-gray-900">Performance</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                if (!showAllPerformance) {
                  loadAllPerformance();
                }
                setShowAllPerformance(!showAllPerformance);
              }}
              className="bg-blue-100 px-3 py-1 rounded-full"
            >
              <Text className="text-blue-700 text-sm font-medium">
                {showAllPerformance ? 'Ver Menos' : 'Ver Todos'}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="border border-gray-300 rounded-lg bg-white">
            <ScrollView 
              className="max-h-80"
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <View className="p-3 space-y-3">
                {(showAllPerformance ? allPerformance : performance).map((perf) => (
                  <TouchableOpacity
                    key={perf.id}
                    onPress={() => handlePerformanceToggle(perf.id)}
                    className={`p-4 border rounded-lg ${
                      selectedPerformance.includes(perf.id) 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    <View className="flex-row items-center">
                      <View className={`w-5 h-5 border-2 rounded mr-4 ${
                        selectedPerformance.includes(perf.id) 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {selectedPerformance.includes(perf.id) && (
                          <View className="w-full h-full items-center justify-center">
                            <Text className="text-white text-xs">✓</Text>
                          </View>
                        )}
                      </View>
                      <View className="flex-1">
                        <Text className={`font-medium ${
                          selectedPerformance.includes(perf.id) ? 'text-blue-900' : 'text-gray-900'
                        }`}>
                          {perf.display_name || perf.name}
                        </Text>
                        {perf.description && (
                          <Text className="text-sm text-gray-600 mt-1">
                            {perf.description}
                          </Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Confeção */}
        <View className="mb-8">
          <View className="flex-row justify-between items-center mb-4">
            <View className="flex-row items-center">
              <View style={{ marginRight: 10 }}>
                <SvgIcon
                  source={ThreadAndNeedleIcon}
                  width={32}
                  height={32}
                  color="#000000"
                />
              </View>
              <Text className="text-lg font-semibold text-gray-900">Confeção</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                if (!showAllConstruction) {
                  loadAllConstruction();
                }
                setShowAllConstruction(!showAllConstruction);
              }}
              className="bg-blue-100 px-3 py-1 rounded-full"
            >
              <Text className="text-blue-700 text-sm font-medium">
                {showAllConstruction ? 'Ver Menos' : 'Ver Todos'}
              </Text>
            </TouchableOpacity>
          </View>
          <View className="border border-gray-300 rounded-lg bg-white">
            <ScrollView 
              className="max-h-80"
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              <View className="p-3 space-y-3">
                {(showAllConstruction ? allConstruction : construction).map((construct) => (
                  <TouchableOpacity
                    key={construct.id}
                    onPress={() => handleConstructionToggle(construct.id)}
                    className={`p-4 border rounded-lg ${
                      selectedConstruction.includes(construct.id) 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    <View className="flex-row items-center">
                      <View className={`w-5 h-5 border-2 rounded mr-4 ${
                        selectedConstruction.includes(construct.id) 
                          ? 'border-blue-500 bg-blue-500' 
                          : 'border-gray-300'
                      }`}>
                        {selectedConstruction.includes(construct.id) && (
                          <View className="w-full h-full items-center justify-center">
                            <Text className="text-white text-xs">✓</Text>
                          </View>
                        )}
                      </View>
                      <View className="flex-1">
                        <Text className={`font-medium ${
                          selectedConstruction.includes(construct.id) ? 'text-blue-900' : 'text-gray-900'
                        }`}>
                          {construct.display_name || construct.name}
                        </Text>
                        {construct.description && (
                          <Text className="text-sm text-gray-600 mt-1">
                            {construct.description}
                          </Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {/* Gramatura - Condicional */}
        {isGrammageEnabled && (
          <View className="mb-8">
            <View className="flex-row items-center mb-4">
              <View style={{ marginRight: 10 }}>
                <SvgIcon
                  source={BalancaIcon}
                  width={32}
                  height={32}
                  color="#000000"
                />
              </View>
              <Text className="text-lg font-semibold text-gray-900">Peso</Text>
            </View>
            <View className="border border-gray-300 rounded-lg bg-white">
              <TextInput
                value={grammage}
                onChangeText={handleGrammageChange}
                placeholder={`Ex: ${grammageRules[0]?.min_weight || '160'}`}
                keyboardType="numeric"
                className="p-4 text-gray-900 bg-white"
              />
            </View>
            <Text className="text-xs text-gray-500 mt-3">
              Unidade: {formatWeightUnit(grammageRules[0]?.weight_unit)}
            </Text>
          </View>
        )}

        {/* Resumo da Pontuação */}
        <View className="bg-gray-50 p-5 rounded-lg border border-gray-200">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Resumo da Qualidade</Text>
          <View className="space-y-2 mb-4">
            <Text className="text-sm text-gray-600">
              Tecido: {selectedFabric ? (fabrics.find(f => f.id === selectedFabric)?.display_name || fabrics.find(f => f.id === selectedFabric)?.name) : 'Não selecionado'}
            </Text>
            <Text className="text-sm text-gray-600">
              Acabamentos: {formatSelectedItems(selectedFinishing, finishing, allFinishing)}
            </Text>
            <Text className="text-sm text-gray-600">
              Performance: {formatSelectedItems(selectedPerformance, performance, allPerformance)}
            </Text>
            <Text className="text-sm text-gray-600">
              Confeção: {formatSelectedItems(selectedConstruction, construction, allConstruction)}
            </Text>
            {isGrammageEnabled && (
              <Text className="text-sm text-gray-600">
                Peso: {grammage ? `${grammage} ${getWeightUnitForSummary(grammageRules[0]?.weight_unit)}` : 'Não selecionado'}
              </Text>
            )}
          </View>
          <Text className="text-xs text-gray-500 leading-4 font-medium">
            Todos os campos são opcionais. Em caso de dúvidas, consulte o seu fabricante. Os dados poderão ser editados posteriormente.
          </Text>
        </View>

        {/* Erros */}
        {errors.length > 0 && (
          <View className="mt-6">
            {errors.map((error, index) => (
              <Text key={index} className="text-red-600 text-sm mb-2">
                {error}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
