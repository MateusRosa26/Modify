// =====================================================
// PASSO 3: SELEÇÃO DE SUBCATEGORIA
// =====================================================

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, Image, ImageSourcePropType } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps } from '../../../types/product-wizard';
import { supabase } from '../../../lib/supabase';

interface Subcategory {
  id: string;
  name: string;
  gender: string;
  description?: string;
  category_id: string;
}

export function SubcategoryStep({ data, onUpdate, onNext, errors }: StepProps) {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const prevCategoryRef = useRef<string | null>(data.categoryId);

  // Limpar subcategoria selecionada quando categoria mudar
  useEffect(() => {
    const categoryChanged = prevCategoryRef.current !== data.categoryId;
    
    if (categoryChanged && data.subcategoryId) {
      onUpdate({ subcategoryId: null, subcategoryName: null });
    }
    
    // Atualizar ref
    prevCategoryRef.current = data.categoryId;
  }, [data.categoryId, data.subcategoryId, onUpdate]);

  // Carregar subcategorias filtradas por categoria e gênero
  useEffect(() => {
    const loadSubcategories = async () => {
      if (!data.categoryId) {
        setError('Categoria não selecionada');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Lógica ajustada:
        // - FEMININO = feminino + unisex
        // - MASCULINO = masculino + unisex
        // - UNISEX = TODAS as subcategorias da categoria (não filtrar por gênero)
        let query = supabase
          .from('product_subcategories')
          .select('id, name, gender, description, category_id')
          .eq('category_id', data.categoryId)
          .eq('is_active', true)
          .order('name');

        if (data.gender === 'UNISEX') {
          // Quando UNISEX, buscar TODAS as subcategorias da categoria (sem filtro de gênero)
          // Não aplicar filtro .in('gender', ...)
        } else if (data.gender === 'FEMININO') {
          query = query.in('gender', ['FEMININO', 'UNISEX']);
        } else if (data.gender === 'MASCULINO') {
          query = query.in('gender', ['MASCULINO', 'UNISEX']);
        } else {
          query = query.in('gender', [data.gender, 'UNISEX']);
        }

        const { data: subcategoriesData, error: subcategoriesError } = await query;

        if (subcategoriesError) {
          throw subcategoriesError;
        }

        setSubcategories(subcategoriesData || []);
      } catch (err) {
        console.error('Erro ao carregar subcategorias:', err);
        setError('Erro ao carregar subcategorias');
      } finally {
        setLoading(false);
      }
    };

    loadSubcategories();
  }, [data.categoryId, data.gender]);

  const handleSubcategorySelect = (subcategory: Subcategory) => {
    onUpdate({
      subcategoryId: subcategory.id,
      subcategoryName: subcategory.name,
    });
  };

  const canGoNext = data.subcategoryId && data.subcategoryName;

  // Helper para obter a imagem da subcategoria (apenas para vestidos)
  const getSubcategoryImage = (subcategoryName: string, categoryName: string): ImageSourcePropType | null => {
    // Verificar se é categoria de vestido (por nome ou ID)
    const normalizedCategoryName = categoryName?.toLowerCase().trim() || data.categoryName?.toLowerCase().trim() || '';
    const isVestidoCategory = 
      normalizedCategoryName === 'vestido' || 
      normalizedCategoryName.includes('vestido') ||
      data.categoryId === 'vestido'; // Verificar também pelo ID

    if (!isVestidoCategory) {
      return null;
    }

    // Mapeamento de nomes para imagens WebP (case-insensitive e flexível)
    // WebP é ~30% menor que PNG com mesma qualidade
    const normalizedSubcategoryName = subcategoryName.trim();
    
    // Carregar imagens uma vez (fora do objeto para evitar múltiplos requires)
    const vestidoFesta = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido de festa.webp');
    const vestidoLongo = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido longo.webp');
    const vestidoMidi = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido mid.webp');
    const vestidoCurto = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido curto.webp');
    const vestidoTranspassado = require('../../../assets/Icons/SubCategorias/Vestidos/Vestido transpassado.webp');
    
    const imageMap: Record<string, ImageSourcePropType> = {
      // Variações possíveis de nomes
      'Vestido de Festa': vestidoFesta,
      'Vestido Festa': vestidoFesta,
      'vestido de festa': vestidoFesta,
      'vestido festa': vestidoFesta,
      'Vestido Longo': vestidoLongo,
      'vestido longo': vestidoLongo,
      'Vestido Midi': vestidoMidi,
      'Vestido Mid': vestidoMidi,
      'vestido midi': vestidoMidi,
      'vestido mid': vestidoMidi,
      'Vestido Curto': vestidoCurto,
      'vestido curto': vestidoCurto,
      'Vestido Transpassado': vestidoTranspassado,
      'vestido transpassado': vestidoTranspassado,
    };

    // Tentar encontrar correspondência exata primeiro
    if (imageMap[normalizedSubcategoryName]) {
      return imageMap[normalizedSubcategoryName];
    }

    // Tentar correspondência case-insensitive
    const lowerSubcategoryName = normalizedSubcategoryName.toLowerCase();
    for (const [key, value] of Object.entries(imageMap)) {
      if (key.toLowerCase() === lowerSubcategoryName) {
        return value;
      }
    }

    // Tentar correspondência parcial (ex: "Vestido de Festa" contém "Festa")
    if (lowerSubcategoryName.includes('festa')) {
      return vestidoFesta;
    }
    if (lowerSubcategoryName.includes('longo')) {
      return vestidoLongo;
    }
    if (lowerSubcategoryName.includes('midi') || lowerSubcategoryName.includes('mid')) {
      return vestidoMidi;
    }
    if (lowerSubcategoryName.includes('curto')) {
      return vestidoCurto;
    }
    if (lowerSubcategoryName.includes('transpassado')) {
      return vestidoTranspassado;
    }

    return null;
  };

  const renderSubcategory = ({ item }: { item: Subcategory }) => {
    const isSelected = data.subcategoryId === item.id;
    const iconColor = isSelected ? "#3B82F6" : "#6B7280";
    const subcategoryImage = getSubcategoryImage(item.name, data.categoryName || '');

    // Debug temporário - remover depois
    if (data.categoryName?.toLowerCase().includes('vestido') || data.categoryId === 'vestido') {
      console.log('🔍 Debug ícone:', {
        categoryName: data.categoryName,
        categoryId: data.categoryId,
        subcategoryName: item.name,
        hasImage: !!subcategoryImage
      });
    }

    return (
      <TouchableOpacity
        className={`p-4 rounded-xl border-2 mb-3 ${
          isSelected
            ? 'border-cta bg-cta/10'
            : 'border-neutral-200 bg-white'
        }`}
        onPress={() => handleSubcategorySelect(item)}
      >
        <View className="flex-row items-center">
          <View className="w-16 h-16 bg-neutral-100 rounded-lg items-center justify-center mr-4">
            {subcategoryImage ? (
              <Image
                source={subcategoryImage}
                style={{ width: 32, height: 32 }}
                resizeMode="contain"
              />
            ) : (
              <Ionicons 
                name="shirt-outline" 
                size={32} 
                color={iconColor} 
              />
            )}
          </View>
        
        <View className="flex-1">
          <Text className={`text-lg font-semibold ${
            data.subcategoryId === item.id ? 'text-cta' : 'text-text-primary'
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
          Carregando subcategorias...
        </Text>
        <Text className="text-text-secondary text-center mt-2">
          Buscando subcategorias para {data.categoryName}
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
          Erro ao carregar subcategorias
        </Text>
        <Text className="text-text-secondary text-center mb-4">
          {error}
        </Text>
        <TouchableOpacity
          className="bg-error-500 rounded-xl px-6 py-3"
          onPress={() => {
            setError(null);
            setLoading(true);
            // Recarregar subcategorias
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
          Escolha a Subcategoria
        </Text>
        <Text className="text-text-secondary mb-3">
          Selecione a subcategoria que melhor descreve seu produto
        </Text>
        
        {/* Contexto mais legível */}
        <View className="flex-row items-center space-x-4">
          <View className="flex-row items-center">
            <Text className="text-sm text-text-muted mr-2">Categoria:</Text>
            <View className="px-3 py-1 bg-info-100 rounded-full">
              <Text className="text-sm text-info-700 font-medium">
                {data.categoryName}
              </Text>
            </View>
          </View>
          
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
      </View>

      {/* Subcategories List */}
      <View className="flex-1 p-4">
        {subcategories.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <View className="w-16 h-16 bg-neutral-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="shirt-outline" size={32} color="#6B7280" />
            </View>
            <Text className="text-lg font-semibold text-text-primary mb-2">
              Nenhuma subcategoria encontrada
            </Text>
            <Text className="text-text-secondary text-center">
              Não há subcategorias disponíveis para a categoria selecionada
            </Text>
          </View>
        ) : (
          <FlatList
            data={subcategories}
            keyExtractor={(item) => item.id}
            renderItem={renderSubcategory}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>

      {/* Erros */}
      {errors.subcategoryId && (
        <View className="p-3 bg-cardBg-primary border-t border-neutral-100">
          <Text className="text-error-500 text-sm text-center">
            {errors.subcategoryId.join(', ')}
          </Text>
        </View>
      )}
    </View>
  );
}
