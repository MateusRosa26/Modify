// =====================================================
// PASSO 2: SELEÇÃO DE CATEGORIA
// =====================================================

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Image, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps } from '../../../types/product-wizard';
import { supabase } from '../../../lib/supabase';

interface Category {
  id: string;
  name: string;
  gender: string;
  description?: string;
  icon?: string;
}

export function CategoryStep({ data, onUpdate, onNext, errors }: StepProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const prevGenderRef = useRef<string | null>(data.gender);

  // Limpar categoria selecionada quando gênero mudar
  useEffect(() => {
    const genderChanged = prevGenderRef.current !== data.gender;
    
    if (genderChanged && data.categoryId) {
      onUpdate({ categoryId: null, categoryName: null });
    }
    
    // Atualizar ref
    prevGenderRef.current = data.gender;
  }, [data.gender, data.categoryId, onUpdate]);

  // Carregar categorias filtradas por gênero
  useEffect(() => {
    const loadCategories = async () => {
      if (!data.gender) {
        // Fallback para visualizar layout: usar mock se gênero não selecionado
        const fallbackOrder = [
          'Camisetas e Tops', 'Blusas e Camisas', 'Calças', 'Shorts e Bermudas',
          'Saias', 'Vestidos', 'Praia', 'Casacos e Jaquetas', 'Macacões', 'Calçados',
          'Bolsas e Acessórios', 'Íntima e Homewear', 'Infantil', 'Moda Pet'
        ];
        setCategories(fallbackOrder.map((name, i) => ({
          id: `mock-${i}`,
          name,
          gender: 'UNISEX',
        })));
        setError(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Lógica ajustada: 
        // - FEMININO = feminino + unisex
        // - MASCULINO = masculino + unisex  
        // - UNISEX = TODAS as categorias (não filtrar por gênero)
        let query = supabase
          .from('product_categories')
          .select('id, name, gender, description, icon')
          .eq('is_active', true);

        if (data.gender === 'UNISEX') {
          // Quando UNISEX, buscar TODAS as categorias (sem filtro de gênero)
          // Não aplicar filtro .in('gender', ...)
        } else if (data.gender === 'FEMININO') {
          query = query.in('gender', ['FEMININO', 'UNISEX']);
        } else if (data.gender === 'MASCULINO') {
          query = query.in('gender', ['MASCULINO', 'UNISEX']);
        } else {
          query = query.in('gender', [data.gender, 'UNISEX']);
        }

        const { data: categoriesData, error: categoriesError } = await query;

        if (categoriesError) {
          throw categoriesError;
        }

        // Ordem customizada das categorias
        const categoryOrder = [
          'Camisetas e Tops',
          'Blusas e Camisas',
          'Calças',
          'Shorts e Bermudas',
          'Saias',
          'Vestidos',
          'Praia',
          'Casacos e Jaquetas',
          'Macacões',
          'Calçados',
          'Bolsas e Acessórios',
          'Íntima e Homewear',
          'Infantil',
          'Moda Pet'
        ];

        // Ordenar categorias de acordo com a ordem customizada
        const sortedCategories = (categoriesData || []).sort((a, b) => {
          const nameA = a?.name ?? '';
          const nameB = b?.name ?? '';
          const indexA = categoryOrder.findIndex(name => 
            nameA.toLowerCase() === name.toLowerCase() || 
            nameA.toLowerCase().includes(name.toLowerCase()) ||
            name.toLowerCase().includes(nameA.toLowerCase())
          );
          const indexB = categoryOrder.findIndex(name => 
            nameB.toLowerCase() === name.toLowerCase() || 
            nameB.toLowerCase().includes(name.toLowerCase()) ||
            name.toLowerCase().includes(nameB.toLowerCase())
          );

          // Se ambas as categorias estão na lista de ordem, ordenar por índice
          if (indexA !== -1 && indexB !== -1) {
            return indexA - indexB;
          }
          // Se apenas A está na lista, A vem primeiro
          if (indexA !== -1) {
            return -1;
          }
          // Se apenas B está na lista, B vem primeiro
          if (indexB !== -1) {
            return 1;
          }
          // Se nenhuma está na lista, manter ordem alfabética
          return nameA.localeCompare(nameB);
        });

        setCategories(sortedCategories);
      } catch (err) {
        console.error('Erro ao carregar categorias:', err);
        // FALLBACK: usar categorias mock para visualizar layout (alteração temporária)
        const fallbackOrder = [
          'Camisetas e Tops', 'Blusas e Camisas', 'Calças', 'Shorts e Bermudas',
          'Saias', 'Vestidos', 'Praia', 'Casacos e Jaquetas', 'Macacões', 'Calçados',
          'Bolsas e Acessórios', 'Íntima e Homewear', 'Infantil', 'Moda Pet'
        ];
        const mockCategories: Category[] = fallbackOrder.map((name, i) => ({
          id: `mock-${i}`,
          name,
          gender: data.gender || 'UNISEX',
        }));
        setCategories(mockCategories);
        setError(null);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, [data.gender, retryKey]);

  const handleCategorySelect = (category: Category) => {
    onUpdate({
      categoryId: category.id,
      categoryName: category.name,
    });
  };

  const canGoNext = data.categoryId && data.categoryName;

  // Helper para obter a imagem da categoria
  const getCategoryImage = (categoryName: string): ImageSourcePropType | null => {
    try {
    const normalizedCategoryName = categoryName?.toLowerCase().trim() || '';
    
    // Mapear nomes de categorias para arquivos WEBP
    const categoryImageMap: Record<string, ImageSourcePropType> = {
      'blusas e camisas': require('../../../assets/Icons/Categorias/Blusas e Camisas.webp'),
      'bolsas e acessórios': require('../../../assets/Icons/Categorias/Bolsas e Acessorios.webp'),
      'bolsas e acessorios': require('../../../assets/Icons/Categorias/Bolsas e Acessorios.webp'),
      'calçados': require('../../../assets/Icons/Categorias/Calcados.webp'),
      'calcados': require('../../../assets/Icons/Categorias/Calcados.webp'),
      'calças': require('../../../assets/Icons/Categorias/Calcas.webp'),
      'calcas': require('../../../assets/Icons/Categorias/Calcas.webp'),
      'camisetas e tops': require('../../../assets/Icons/Categorias/Camisetas e Tops.webp'),
      'casacos e jaquetas': require('../../../assets/Icons/Categorias/Casacos e Jaquetas.webp'),
      'infantil': require('../../../assets/Icons/Categorias/infantil.webp'),
      'íntima e homewear': require('../../../assets/Icons/Categorias/Intima e Homewear.webp'),
      'intima e homewear': require('../../../assets/Icons/Categorias/Intima e Homewear.webp'),
      'macacões': require('../../../assets/Icons/Categorias/Macacoes.webp'),
      'macacoes': require('../../../assets/Icons/Categorias/Macacoes.webp'),
      'moda pet': require('../../../assets/Icons/Categorias/moda pet.webp'),
      'praia': require('../../../assets/Icons/Categorias/Praia.webp'),
      'saias': require('../../../assets/Icons/Categorias/Saias.webp'),
      'shorts e bermudas': require('../../../assets/Icons/Categorias/Shorts e Bermudas.webp'),
      'vestidos': require('../../../assets/Icons/Categorias/Vestidos.webp'),
    };

    // Tentar correspondência exata
    if (categoryImageMap[normalizedCategoryName]) {
      return categoryImageMap[normalizedCategoryName];
    }

    // Tentar correspondência parcial
    for (const [key, value] of Object.entries(categoryImageMap)) {
      if (normalizedCategoryName.includes(key) || key.includes(normalizedCategoryName)) {
        return value;
      }
    }

    return null;
    } catch {
      return null;
    }
  };

  const renderCategory = ({ item }: { item: Category }) => {
    const isSelected = data.categoryId === item.id;
    const categoryImage = getCategoryImage(item.name);

    return (
    <TouchableOpacity
      className={`p-4 rounded-xl border-2 mb-3 ${
        data.categoryId === item.id
          ? 'border-cta bg-cta/10'
          : 'border-neutral-200 bg-white'
      }`}
      onPress={() => handleCategorySelect(item)}
    >
      <View className="flex-row items-center">
        <View className="w-20 h-20 bg-neutral-100 rounded-lg items-center justify-center mr-4 overflow-hidden">
          {categoryImage ? (
            <Image
              source={categoryImage}
              style={{ 
                width: 56, 
                height: 56
              }}
              resizeMode="contain"
            />
          ) : (
            <Ionicons 
              name={item.icon as any || "shirt-outline"} 
              size={56}
              color={isSelected ? "#3B82F6" : "#6B7280"} 
            />
          )}
        </View>
        
        <View className="flex-1">
          <Text className={`text-lg font-semibold ${
            isSelected ? 'text-cta' : 'text-text-primary'
          }`}>
            {item.name}
          </Text>
        </View>

        {isSelected && (
          <View className="w-6 h-6 bg-cta rounded-full items-center justify-center">
            <Ionicons name="checkmark" size={16} color="white" />
          </View>
        )}
      </View>
    </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text className="text-lg font-semibold text-text-primary mt-4">
          Carregando categorias...
        </Text>
        <Text className="text-text-secondary text-center mt-2">
          Buscando categorias para {data.gender === 'FEMININO' ? 'Feminino + Unisex' : 
          data.gender === 'MASCULINO' ? 'Masculino + Unisex' : 'Todas as categorias'}
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center p-6">
        <View className="w-16 h-16 bg-error-100 rounded-full items-center justify-center mb-4">
          <Ionicons name="alert-circle" size={32} color="#EF4444" />
        </View>
        <Text className="text-lg font-semibold text-error-600 mb-2">
          Erro ao carregar categorias
        </Text>
        <Text className="text-text-secondary text-center mb-4">
          {error}
        </Text>
        <TouchableOpacity
          className="bg-error-500 rounded-xl px-6 py-3"
          onPress={() => {
            setError(null);
            setLoading(true);
            setRetryKey(k => k + 1);
          }}
        >
          <Text className="text-white font-medium">
            Tentar Novamente
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1">
      {/* Header Balanceado */}
      <View className="p-6 bg-cardBg-primary border-b border-neutral-100">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Escolha a Categoria
        </Text>
        <Text className="text-text-secondary mb-4">
          Baseado no gênero selecionado, estas são as opções disponíveis.
        </Text>
        
        {/* Gênero selecionado - mais legível */}
        <View className="flex-row items-center">
          <Text className="text-sm text-black mr-2 font-semibold">Gênero:</Text>
          <View className="px-3 py-1.5 bg-info-100 rounded-full border border-info-200">
            <Text className="text-sm text-info-700 font-semibold">
              {data.gender === 'FEMININO' ? 'Feminino' : 
               data.gender === 'MASCULINO' ? 'Masculino' : 'Unisex'}
            </Text>
          </View>
        </View>
      </View>

      {/* Categories List */}
      <View className="flex-1 p-5">
        {categories.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <View className="w-12 h-12 bg-neutral-100 rounded-full items-center justify-center mb-3">
              <Ionicons name="shirt-outline" size={24} color="#6B7280" />
            </View>
            <Text className="text-lg font-semibold text-text-primary mb-2">
              Nenhuma categoria encontrada
            </Text>
            <Text className="text-text-secondary text-center">
              Não há categorias disponíveis para o gênero selecionado
            </Text>
          </View>
        ) : (
          <FlatList
            data={categories}
            keyExtractor={(item) => item.id}
            renderItem={renderCategory}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}
      </View>

      {/* Erros */}
      {errors.categoryId && (
        <View className="p-3 bg-cardBg-primary border-t border-neutral-100">
          <Text className="text-error-500 text-sm text-center">
            {errors.categoryId.join(', ')}
          </Text>
        </View>
      )}
    </View>
  );
}
