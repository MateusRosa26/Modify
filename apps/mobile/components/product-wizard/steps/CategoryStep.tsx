// =====================================================
// PASSO 2: SELEÇÃO DE CATEGORIA
// =====================================================

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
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
        setError('Gênero não selecionado');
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
          .eq('is_active', true)
          .order('name');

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

        setCategories(categoriesData || []);
      } catch (err) {
        console.error('Erro ao carregar categorias:', err);
        setError('Erro ao carregar categorias');
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, [data.gender]);

  const handleCategorySelect = (category: Category) => {
    onUpdate({
      categoryId: category.id,
      categoryName: category.name,
    });
  };

  const canGoNext = data.categoryId && data.categoryName;

  const renderCategory = ({ item }: { item: Category }) => (
    <TouchableOpacity
      className={`p-4 rounded-xl border-2 mb-3 ${
        data.categoryId === item.id
          ? 'border-cta bg-cta/10'
          : 'border-neutral-200 bg-white'
      }`}
      onPress={() => handleCategorySelect(item)}
    >
      <View className="flex-row items-center">
        <View className="w-16 h-16 bg-neutral-100 rounded-lg items-center justify-center mr-4">
          <Ionicons 
            name={item.icon as any || "shirt-outline"} 
            size={32} 
            color={data.categoryId === item.id ? "#3B82F6" : "#6B7280"} 
          />
        </View>
        
        <View className="flex-1">
          <Text className={`text-lg font-semibold ${
            data.categoryId === item.id ? 'text-cta' : 'text-text-primary'
          }`}>
            {item.name}
          </Text>
          
          {item.description && (
            <Text className="text-sm text-text-secondary mt-1">
              {item.description}
            </Text>
          )}
          
          <View className="flex-row items-center mt-2">
            <View className="px-2 py-1 bg-secondary-100 rounded-full">
              <Text className="text-xs text-secondary-700 font-medium">
                {item.gender === 'FEMININO' ? 'Feminino' : 
                 item.gender === 'MASCULINO' ? 'Masculino' : 'Unisex'}
              </Text>
            </View>
          </View>
        </View>

        {data.categoryId === item.id && (
          <View className="w-6 h-6 bg-cta rounded-full items-center justify-center">
            <Ionicons name="checkmark" size={16} color="white" />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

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
            // Recarregar categorias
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
      <View className="p-5 bg-cardBg-primary border-b border-neutral-100">
        <Text className="text-2xl font-bold text-text-primary mb-2">
          Escolha a Categoria
        </Text>
        <Text className="text-text-secondary mb-3">
          Selecione a categoria que melhor descreve seu produto
        </Text>
        
        {/* Gênero selecionado - mais legível */}
        <View className="flex-row items-center">
          <Text className="text-sm text-text-muted mr-2">Gênero:</Text>
          <View className="px-3 py-1 bg-secondary-100 rounded-full">
            <Text className="text-sm text-secondary-700 font-medium">
              {data.gender === 'FEMININO' ? 'Feminino' : 
               data.gender === 'MASCULINO' ? 'Masculino' : 'Unisex'}
            </Text>
          </View>
        </View>
      </View>

      {/* Categories List */}
      <View className="flex-1 p-4">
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
            contentContainerStyle={{ paddingBottom: 20 }}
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
