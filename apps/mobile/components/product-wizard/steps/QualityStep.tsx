// QUALITY STEP - PASSO 11 DO WIZARD
// =====================================================

import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useQualitySystem } from '../../../hooks/products/use-quality-system';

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
    setSelectedFabric(fabricId);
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
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 24 }}>
        {/* Header */}
        <View className="mb-6">
          <View className="flex-row items-center mb-3">
            <Image
              source={require('../../../assets/Icons/Cadastro de Produto/Informacao.webp')}
              style={{ width: 28, height: 28, marginRight: 10 }}
              resizeMode="contain"
            />
            <Text className="text-2xl font-bold text-gray-900">Sistema de Qualidade</Text>
          </View>
          <Text className="text-gray-600">
            Configure a qualidade do produto para classificação automática
          </Text>
        </View>

        {/* Tecido */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-semibold text-gray-900">Tecido</Text>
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
              className="max-h-40"
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              {(showAllFabrics ? allFabrics : fabrics).map((fabric) => (
                <TouchableOpacity
                  key={fabric.id}
                  onPress={() => handleFabricChange(fabric.id)}
                  className={`p-3 border-b border-gray-200 ${
                    selectedFabric === fabric.id ? 'bg-blue-50' : 'bg-white'
                  }`}
                >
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
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Acabamento */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-semibold text-gray-900">Acabamento</Text>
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
          <Text className="text-sm text-gray-600 mb-3">
            Selecione as opções desejadas (opcional)
          </Text>
          <View className="space-y-2">
            {(showAllFinishing ? allFinishing : finishing).map((finish) => (
              <TouchableOpacity
                key={finish.id}
                onPress={() => handleFinishingToggle(finish.id)}
                className={`p-3 border rounded-lg ${
                  selectedFinishing.includes(finish.id) 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-300 bg-white'
                }`}
              >
                <View className="flex-row items-center">
                  <View className={`w-5 h-5 border-2 rounded mr-3 ${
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
                    <Text className="text-xs text-gray-500 mt-1">
                      Pontuação: {finish.points} pts
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Performance */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-semibold text-gray-900">Performance</Text>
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
          <Text className="text-sm text-gray-600 mb-3">
            Selecione as opções desejadas (opcional)
          </Text>
          <View className="space-y-2">
            {(showAllPerformance ? allPerformance : performance).map((perf) => (
              <TouchableOpacity
                key={perf.id}
                onPress={() => handlePerformanceToggle(perf.id)}
                className={`p-3 border rounded-lg ${
                  selectedPerformance.includes(perf.id) 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-300 bg-white'
                }`}
              >
                <View className="flex-row items-center">
                  <View className={`w-5 h-5 border-2 rounded mr-3 ${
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
                    <Text className="text-xs text-gray-500 mt-1">
                      Pontuação: {perf.points} pts
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Confeção */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <Text className="text-lg font-semibold text-gray-900">Confeção</Text>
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
          <Text className="text-sm text-gray-600 mb-3">
            Selecione as opções desejadas (opcional)
          </Text>
          <View className="space-y-2">
            {(showAllConstruction ? allConstruction : construction).map((construct) => (
              <TouchableOpacity
                key={construct.id}
                onPress={() => handleConstructionToggle(construct.id)}
                className={`p-3 border rounded-lg ${
                  selectedConstruction.includes(construct.id) 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-300 bg-white'
                }`}
              >
                <View className="flex-row items-center">
                  <View className={`w-5 h-5 border-2 rounded mr-3 ${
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
                    <Text className="text-xs text-gray-500 mt-1">
                      Pontuação: {construct.points} pts
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Gramatura - Condicional */}
        {isGrammageEnabled && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-3">Gramatura</Text>
            <Text className="text-sm text-gray-600 mb-3">
              {grammageRules[0]?.display_name || 'Informe a gramatura do tecido (opcional)'}
            </Text>
            <TextInput
              value={grammage}
              onChangeText={handleGrammageChange}
              placeholder={`Ex: ${grammageRules[0]?.min_weight || '160'}`}
              keyboardType="numeric"
              className="border border-gray-300 rounded-lg p-3 text-gray-900"
            />
            <Text className="text-xs text-gray-500 mt-2">
              Unidade: {grammageRules[0]?.weight_unit || 'GSM'} (opcional)
            </Text>
            <Text className="text-xs text-gray-500 mt-1">
              Peso mínimo: {grammageRules[0]?.min_weight || 'N/A'} {grammageRules[0]?.weight_unit || 'GSM'}
            </Text>
          </View>
        )}

        {/* Resumo da Pontuação */}
        <View className="bg-gray-50 p-4 rounded-lg">
          <Text className="text-lg font-semibold text-gray-900 mb-2">Resumo da Qualidade</Text>
          <Text className="text-sm text-gray-600">
            Tecido: {selectedFabric ? (fabrics.find(f => f.id === selectedFabric)?.display_name || fabrics.find(f => f.id === selectedFabric)?.name) : 'Não selecionado (opcional)'}
          </Text>
          <Text className="text-sm text-gray-600">
            Acabamentos: {selectedFinishing.length} selecionado(s) (opcional)
          </Text>
          <Text className="text-sm text-gray-600">
            Performance: {selectedPerformance.length} selecionado(s) (opcional)
          </Text>
          <Text className="text-sm text-gray-600">
            Confeção: {selectedConstruction.length} selecionado(s) (opcional)
          </Text>
          {isGrammageEnabled && (
            <Text className="text-sm text-gray-600">
              Gramatura: {grammage || 'Não informada (opcional)'}
            </Text>
          )}
          <Text className="text-xs text-gray-500 mt-2">
            Todos os campos são opcionais. Você pode pular este passo se desejar.
          </Text>
        </View>

        {/* Erros */}
        {errors.length > 0 && (
          <View className="mt-4">
            {errors.map((error, index) => (
              <Text key={index} className="text-red-600 text-sm mb-1">
                {error}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
