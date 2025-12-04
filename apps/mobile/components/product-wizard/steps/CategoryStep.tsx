// =====================================================
// PASSO 2: SELEÇÃO DE CATEGORIA
// =====================================================

import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StepProps } from '../../../types/product-wizard';
import { supabase } from '../../../lib/supabase';
import SvgIcon from '../../SvgIcon';
import BlusasCamisasIcon from '../../../assets/Icons/Categorias/Blusas e Camisas.svg';
import BolsasAcessoriosIcon from '../../../assets/Icons/Categorias/Bolsas e Acessorios.svg';
import CalcadosIcon from '../../../assets/Icons/Categorias/Calcados.svg';
import CalcasIcon from '../../../assets/Icons/Categorias/Calcas.svg';
import CamisetasTopsIcon from '../../../assets/Icons/Categorias/Camisetas e Tops.svg';
import CasacosJaquetasIcon from '../../../assets/Icons/Categorias/Casacos e Jaquetas.svg';
import InfantilIcon from '../../../assets/Icons/Categorias/infantil.svg';
import IntimaHomewearIcon from '../../../assets/Icons/Categorias/Intima e Homewear.svg';
import MacacoesIcon from '../../../assets/Icons/Categorias/Macacoes.svg';
import ModaPetIcon from '../../../assets/Icons/Categorias/moda pet.svg';
import PraiaIcon from '../../../assets/Icons/Categorias/Praia.svg';
import SaiasIcon from '../../../assets/Icons/Categorias/Saias.svg';
import ShortsBermudasIcon from '../../../assets/Icons/Categorias/Shorts e Bermudas.svg';
import VestidosIcon from '../../../assets/Icons/Categorias/Vestidos.svg';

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
          const indexA = categoryOrder.findIndex(name => 
            a.name.toLowerCase() === name.toLowerCase() || 
            a.name.toLowerCase().includes(name.toLowerCase()) ||
            name.toLowerCase().includes(a.name.toLowerCase())
          );
          const indexB = categoryOrder.findIndex(name => 
            b.name.toLowerCase() === name.toLowerCase() || 
            b.name.toLowerCase().includes(name.toLowerCase()) ||
            name.toLowerCase().includes(b.name.toLowerCase())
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
          return a.name.localeCompare(b.name);
        });

        setCategories(sortedCategories);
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

  // Helper para obter o ícone SVG da categoria
  const getCategoryIcon = (categoryName: string): React.ComponentType<any> | null => {
    const normalizedCategoryName = categoryName?.toLowerCase().trim() || '';
    
    // Mapear nomes de categorias para componentes SVG
    const categoryIconMap: Record<string, React.ComponentType<any>> = {
      'blusas e camisas': BlusasCamisasIcon,
      'bolsas e acessórios': BolsasAcessoriosIcon,
      'bolsas e acessorios': BolsasAcessoriosIcon,
      'calçados': CalcadosIcon,
      'calcados': CalcadosIcon,
      'calças': CalcasIcon,
      'calcas': CalcasIcon,
      'camisetas e tops': CamisetasTopsIcon,
      'casacos e jaquetas': CasacosJaquetasIcon,
      'infantil': InfantilIcon,
      'íntima e homewear': IntimaHomewearIcon,
      'intima e homewear': IntimaHomewearIcon,
      'macacões': MacacoesIcon,
      'macacoes': MacacoesIcon,
      'moda pet': ModaPetIcon,
      'praia': PraiaIcon,
      'saias': SaiasIcon,
      'shorts e bermudas': ShortsBermudasIcon,
      'vestidos': VestidosIcon,
    };

    // Tentar correspondência exata
    if (categoryIconMap[normalizedCategoryName]) {
      return categoryIconMap[normalizedCategoryName];
    }

    // Tentar correspondência parcial
    for (const [key, value] of Object.entries(categoryIconMap)) {
      if (normalizedCategoryName.includes(key) || key.includes(normalizedCategoryName)) {
        return value;
      }
    }

    return null;
  };

  const renderCategory = ({ item }: { item: Category }) => {
    const isSelected = data.categoryId === item.id;
    const categoryIcon = getCategoryIcon(item.name);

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
        <View className="w-20 h-20 bg-transparent rounded-lg items-center justify-center mr-4 overflow-hidden">
          {categoryIcon ? (
            <SvgIcon
              Svg={categoryIcon}
              width={56}
              height={56}
              color={isSelected ? "#3B82F6" : "#6B7280"}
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
